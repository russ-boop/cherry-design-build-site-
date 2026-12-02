/* Cherry Design & Build: Cloudflare Worker.
   Serves the website files (free, unlimited) and handles the few things that need a server:

     POST /api/estimate   calculator: works out the price, saves the lead, emails Russ
     POST /api/enquiry    contact form and calculator backup copy: saves it, emails Russ
     daily at 06:17 UTC   keeps the Supabase database awake (free projects pause after a quiet week)

   Secrets (Cloudflare dashboard -> Workers & Pages -> this project -> Settings -> Variables and secrets).
   Never put them in this file or in a message:
     SUPABASE_URL          https://xxxx.supabase.co
     SUPABASE_SERVICE_KEY  the secret service_role key
     IP_SALT               any long random text, used to hash IP addresses
     RESEND_API_KEY        from resend.com, for the "new lead" email to Russ
     NOTIFY_TO             where lead emails go (e.g. russ@cherrycps.com)
     NOTIFY_FROM           optional; defaults to Resend's test sender until the domain is verified

   Belt and braces: every lead is emailed AND saved. If the database is down the email still
   carries every detail; if email is down the database still has it. A lead is only lost if both fail,
   and then the customer is told to ring. */

import { estimate } from "../server/pricing.js";
import PRICES from "../server/prices.js";

const MAX_PER_HOUR = 5;   // new calculator leads per connection per hour
const MAX_UPDATES = 40;   // re-prices per lead after the reveal
const PHONE = "07488 557750";

const json = (status, body) => new Response(JSON.stringify(body), {
  status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
});
const clean = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
const cleanText = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, " ").trim().slice(0, max);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const POSTCODE = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const gbp = n => "£" + Number(n || 0).toLocaleString("en-GB");

async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

function checkContact(b) {
  const c = {
    name: clean(b.name, 100),
    phone: clean(b.phone, 30),
    email: clean(b.email, 200).toLowerCase(),
    postcode: clean(b.postcode, 10).toUpperCase(),
    consent: b.consent === true || b.consent === "on" || b.consent === "true"
  };
  const digits = c.phone.replace(/[^\d]/g, "");
  if (!c.name) return { error: "Please fill in your name." };
  if (digits.length < 10 || digits.length > 13) return { error: "Please check your phone number." };
  if (!EMAIL.test(c.email)) return { error: "Please check your email address." };
  if (!POSTCODE.test(c.postcode)) return { error: "Please check your postcode." };
  if (!c.consent) return { error: "Please tick the box so we can contact you." };
  c.postcode = c.postcode.replace(/\s*(\d[A-Z]{2})$/, " $1");
  return { contact: c };
}

/* minimal Supabase REST client: no extra packages */
function db(env) {
  const url = env.SUPABASE_URL, key = env.SUPABASE_SERVICE_KEY;
  if (!url || !key) return null;
  const call = async (path, opts = {}) => {
    const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/${path}`, {
      ...opts,
      headers: { apikey: key, ...(key.startsWith("eyJ") ? { Authorization: `Bearer ${key}` } : {}), "Content-Type": "application/json", ...(opts.headers || {}) }
    });
    const text = await res.text();
    if (!res.ok) throw new Error(`Supabase ${res.status}: ${text.slice(0, 300)}`);
    return text ? JSON.parse(text) : null;
  };
  return { call };
}

/* "New lead" email to Russ through Resend. Never throws: returns true if sent. */
async function notify(env, subject, rows, extraHtml = "") {
  if (!env.RESEND_API_KEY || !env.NOTIFY_TO) { console.warn("Email not configured: lead not emailed:", subject); return false; }
  const table = rows.filter(r => r[1] !== "" && r[1] != null)
    .map(([k, v]) => `<tr><td style="padding:6px 12px 6px 0;color:#666;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:6px 0;white-space:pre-wrap">${esc(v)}</td></tr>`).join("");
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#111"><h2 style="margin:0 0 12px">${esc(subject)}</h2><table>${table}</table>${extraHtml}<p style="color:#888;font-size:12px;margin-top:20px">Sent automatically by cherrydesignandbuild.co.uk</p></div>`;
  const replyTo = (rows.find(r => r[0] === "Email") || [])[1];
  try {
    const res = await fetch(env.RESEND_URL || "https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: env.NOTIFY_FROM || "Cherry website <onboarding@resend.dev>",
        to: String(env.NOTIFY_TO).split(",").map(s => s.trim()).filter(Boolean),
        ...(replyTo && EMAIL.test(replyTo) ? { reply_to: replyTo } : {}),
        subject, html
      })
    });
    if (!res.ok) { console.error("Resend", res.status, (await res.text()).slice(0, 300)); return false; }
    return true;
  } catch (e) { console.error("Resend failed:", e.message); return false; }
}

const linesHtml = lines => !Array.isArray(lines) || !lines.length ? "" :
  `<h3 style="margin:18px 0 6px">Breakdown</h3><table>${lines.map(l => `<tr><td style="padding:3px 12px 3px 0">${esc(l.label || l.name || l[0] || "")}</td><td style="padding:3px 0;text-align:right">${esc(l.amount != null ? gbp(l.amount) : l.value != null ? gbp(l.value) : l[1] != null ? gbp(l[1]) : "")}</td></tr>`).join("")}</table>`;

/* ---------- POST /api/estimate ---------- */
async function handleEstimate(request, env, ctx) {
  const raw = await request.text();
  if (raw.length > 20000) return json(413, { error: "Too large" });
  let b;
  try { b = JSON.parse(raw || "{}"); } catch (e) { return json(400, { error: "Bad request" }); }

  // honeypot: bots fill the hidden "company" field. Pretend it worked, save nothing.
  if (clean(b.company, 200)) return json(200, { ok: true, ref: null, lines: [], low: 0, high: 0 });

  if (!UUID.test(String(b.submissionId || ""))) return json(400, { error: "Please refresh the page and try again." });
  const { contact, error } = checkContact(b.contact || {});
  if (error) return json(400, { error });

  const est = estimate(b.selections, PRICES);
  if (est.errors.length) return json(400, { error: "Something in your design didn't look right. Please refresh the page and try again." });

  const reply = {
    ok: true, ref: null, saved: false,
    description: est.description, planning: est.planning, area: est.area,
    lines: est.lines, low: est.low, high: est.high
  };
  const page = clean(b.page, 100);
  const leadRows = ref => [
    ["Reference", ref || "(not saved to database)"], ["Name", contact.name], ["Phone", contact.phone],
    ["Email", contact.email], ["Postcode", contact.postcode], ["Project", est.description],
    ["Estimate", `${gbp(est.low)} to ${gbp(est.high)}`], ["Area", est.area ? `${Number(est.area).toFixed(1)} m²` : ""],
    ["Planning", est.planning], ["Page", page]
  ];
  const emailNew = ref => ctx.waitUntil(notify(env, `New calculator lead: ${contact.name}, ${contact.postcode} (${gbp(est.low)}–${gbp(est.high)})`, leadRows(ref), linesHtml(est.lines)));

  const store = db(env);
  if (!store) {
    console.warn("Supabase not configured: lead NOT saved", contact.email);
    if (b.update !== true) emailNew(null);
    return json(200, reply);
  }

  try {
    const ip = request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "";
    const ipHash = await sha256(ip + (env.IP_SALT || "cdb"));

    const existing = await store.call(`projects?submission_id=eq.${b.submissionId}&select=ref,update_count`);
    if (existing && existing.length) {
      // customer changed their design after the reveal: re-price the same lead, don't make a new one
      if (b.update === true) {
        if (existing[0].update_count >= MAX_UPDATES) return json(429, { error: `Please call us on ${PHONE} to talk through more options.` });
        await store.call(`projects?submission_id=eq.${b.submissionId}`, {
          method: "PATCH",
          body: JSON.stringify({
            selections: est.selections, lines: est.lines, area_m2: est.area, description: est.description,
            project_type: est.selections.project, house_type: est.selections.houseType,
            estimate_low: est.low, estimate_high: est.high, estimate_total: est.total, planning: est.planning,
            update_count: existing[0].update_count + 1, updated_at: new Date().toISOString()
          })
        });
      }
      // otherwise it's a double tap or retry: return the first one
      return json(200, { ...reply, ref: existing[0].ref, saved: true });
    }
    if (b.update === true) return json(400, { error: "Please enter your details again." });

    // spam limit per connection
    const since = new Date(Date.now() - 3600e3).toISOString();
    const recent = await store.call(`projects?ip_hash=eq.${ipHash}&created_at=gte.${since}&select=id`);
    if (recent && recent.length >= MAX_PER_HOUR) return json(429, { error: `Too many estimates from this connection. Please call us on ${PHONE}.` });

    const cust = await store.call("customers?on_conflict=email", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify(contact)
    });
    const proj = await store.call("projects", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        submission_id: b.submissionId, customer_id: cust[0].id,
        project_type: est.selections.project, description: est.description, house_type: est.selections.houseType,
        selections: est.selections, lines: est.lines, area_m2: est.area,
        estimate_low: est.low, estimate_high: est.high, estimate_total: est.total,
        planning: est.planning, page, ip_hash: ipHash
      })
    });
    emailNew(proj[0].ref);
    return json(200, { ...reply, ref: proj[0].ref, saved: true });
  } catch (e) {
    // two taps arriving at the same moment: the database's unique rule rejects the second, so return the first
    if (/Supabase 409/.test(e.message)) {
      try {
        const again = await store.call(`projects?submission_id=eq.${b.submissionId}&select=ref`);
        if (again && again.length) return json(200, { ...reply, ref: again[0].ref, saved: true });
      } catch (e2) { /* fall through */ }
    }
    // never lose the lead because the database hiccuped: the email carries everything
    console.error("Save failed:", e.message);
    if (b.update !== true) emailNew(null);
    return json(200, reply);
  }
}

/* ---------- POST /api/enquiry ----------
   Accepts JSON (from our scripts) or a normal form post (contact page works even without JavaScript). */
async function handleEnquiry(request, env, ctx) {
  const type = request.headers.get("Content-Type") || "";
  const isForm = !type.includes("application/json");
  let b = {};
  try {
    if (isForm) { const fd = await request.formData(); for (const [k, v] of fd.entries()) if (typeof v === "string") b[k] = v; }
    else b = JSON.parse((await request.text()).slice(0, 20000) || "{}");
  } catch (e) { return json(400, { error: "Bad request" }); }

  const done = (ok, msg) => isForm
    ? Response.redirect(new URL(ok ? "/contact/?sent=1" : "/contact/?error=1", request.url).toString(), 303)
    : json(ok ? 200 : 400, ok ? { ok: true } : { error: msg });

  if (clean(b.company, 200)) return done(true);   // honeypot

  const form = clean(b["form-name"] || b.form || "contact", 40);
  const e = {
    form,
    name: clean(b.name, 100), phone: clean(b.phone, 30), email: clean(b.email, 200).toLowerCase(),
    postcode: clean(b.postcode, 10).toUpperCase(), project: clean(b.project, 100),
    message: cleanText(b.message, 4000), estimate: cleanText(b.estimate, 4000), page: clean(b.page, 100),
    consent: b.consent === true || b.consent === "on" || b.consent === "true"
  };
  if (!e.name || (!e.phone && !e.email)) return done(false, "Please give your name and a phone number or email.");
  if (e.email && !EMAIL.test(e.email)) return done(false, "Please check your email address.");

  const rows = [["Form", form === "estimate" ? "Calculator (backup copy)" : "Contact page"], ["Name", e.name], ["Phone", e.phone],
    ["Email", e.email], ["Postcode", e.postcode], ["Project", e.project], ["Message", e.message], ["Estimate", e.estimate], ["Page", e.page]];

  // the calculator's backup copy: the estimate itself is already saved and emailed by /api/estimate,
  // so only email this one when it carries a server error (price not sent)
  const isBackup = form === "estimate";
  const priceFailed = /PRICE NOT SENT/.test(e.estimate);

  const store = db(env);
  let saved = false;
  if (store) {
    try {
      const ip = request.headers.get("CF-Connecting-IP") || "";
      await store.call("enquiries", { method: "POST", headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ ...e, ip_hash: await sha256(ip + (env.IP_SALT || "cdb")) }) });
      saved = true;
    } catch (err) { console.error("Enquiry save failed:", err.message); }
  }
  if (!isBackup || priceFailed || !saved) {
    const subject = isBackup ? `Calculator lead (price failed, call them): ${e.name}` : `New enquiry: ${e.name}${e.project ? `, ${e.project}` : ""}`;
    const sent = notify(env, subject, rows);
    ctx.waitUntil(sent);
    // nothing saved and nothing configured to email: tell the customer to ring rather than pretend
    if (!saved && !(env.RESEND_API_KEY && env.NOTIFY_TO) && !isBackup)
      return done(false, `Sorry, our form isn't working right now. Please call ${PHONE}.`);
  }
  return done(true);
}

/* ---------- daily keep-alive: a tiny read so Supabase sees activity ---------- */
async function keepAlive(env) {
  const store = db(env);
  if (!store) return;
  try { await store.call("projects?select=id&limit=1"); console.log("Supabase keep-alive ok"); }
  catch (e) {
    console.error("Supabase keep-alive failed:", e.message);
    await notify(env, "Website warning: lead database not answering", [["What", "The daily check could not reach Supabase. Leads are still being emailed. Open supabase.com and check the project is not paused."], ["Error", e.message]]);
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "");
    if (path === "/api/estimate" || path === "/.netlify/functions/submit-estimate") {
      if (request.method !== "POST") return json(405, { error: "Method not allowed" });
      return handleEstimate(request, env, ctx);
    }
    if (path === "/api/enquiry") {
      if (request.method !== "POST") return json(405, { error: "Method not allowed" });
      return handleEnquiry(request, env, ctx);
    }
    if (path.startsWith("/api/")) return json(404, { error: "Not found" });
    // everything else is a website file
    return env.ASSETS.fetch(request);
  },
  async scheduled(event, env, ctx) { ctx.waitUntil(keepAlive(env)); }
};
