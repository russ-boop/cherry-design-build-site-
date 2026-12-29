/* Cherry Design & Build: Cloudflare Worker.
   Serves the website files (free, unlimited) and handles the few things that need a server:

     POST /api/estimate   calculator: works out the price, saves the lead, emails Russ
     POST /api/enquiry    contact form and calculator backup copy: saves it, emails Russ
     POST /api/count      calculator used / details sent: anonymous count (worker/visits.js)
     every page view      counted in our own visits table (worker/visits.js), stats at /owner/visitors
     daily at 06:17 UTC   keeps the Supabase database awake (free projects pause after a quiet week)

   Secrets (Cloudflare dashboard -> Workers & Pages -> this project -> Settings -> Variables and secrets).
   Never put them in this file or in a message:
     SUPABASE_URL          https://xxxx.supabase.co
     SUPABASE_SERVICE_KEY  the secret service_role key
     IP_SALT               any long random text, used to hash IP addresses
     RESEND_API_KEY        from resend.com, for the "new lead" email to Russ
     NOTIFY_TO             where lead emails go (e.g. russ@cherrycps.com)
     NOTIFY_FROM           optional; defaults to Resend's test sender until the domain is verified
     OWNER_PASSWORD        password for the private lead tracker at /owner
     CUSTOMER_EMAILS       set to "on" once the domain is verified in Resend: customers get a confirmation email
     CUSTOMER_FROM         e.g. Cherry Design & Build <hello@cherrydesignandbuild.co.uk> (must be on the verified domain)
     BOOKING_URL           Google Calendar booking page for the 15-minute call
     SITE_URL              https://cherrydesignandbuild.co.uk (used for links in emails)

   Belt and braces: every lead is emailed AND saved. If the database is down the email still
   carries every detail; if email is down the database still has it. A lead is only lost if both fail,
   and then the customer is told to ring. */

import { estimate } from "../server/pricing.js";
import PRICES from "../server/prices.js";
import { handleOwner, weeklyDigest } from "./owner.js";
import { countVisit, countCalc } from "./visits.js";
import { handleChat } from "./chat.js";

const MAX_PER_HOUR = 5;   // new calculator leads per connection per hour
const MAX_UPDATES = 40;   // re-prices per lead after the reveal
const PHONE = "07488 557750";

const json = (status, body) => new Response(JSON.stringify(body), {
  status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
});
const clean = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
const cleanText = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, " ").trim().slice(0, max);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Sales pitches sent through the contact form (SEO, VAs, web design, video editing...).
// They are still saved and emailed, only labelled, so a real lead is never lost.
const SPAM_WORDS = /\b(seo|search engine|backlinks?|first page of google|rank(ing)? higher|virtual assistants?|VAs ?4 ?Hire|VAs\b|outsourc\w*|web ?design|site design|website (re)?design|web development|video edit\w*|marketing (agency|services|team)|lead generation|guest post|appointment setting|our software)\b/i;
const UK_PHONE = /^(0[1237]\d{8,9}|44[1237]\d{8,9})$/;
const UK_POSTCODE = /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/;
function looksLikeSpam(e) {
  if (SPAM_WORDS.test(`${e.message} ${e.email}`)) return true;
  const digits = (e.phone || "").replace(/\D/g, "");
  const foreignPhone = digits.length > 0 && !UK_PHONE.test(digits);
  return foreignPhone && !UK_POSTCODE.test(e.postcode || "");
}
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

/* Confirmation email to the customer. Only runs when CUSTOMER_EMAILS is "on" (needs a verified domain in Resend).
   Never throws: returns true if sent. */
async function emailCustomer(env, to, subject, inner) {
  if (env.CUSTOMER_EMAILS !== "on" || !env.RESEND_API_KEY || !(env.CUSTOMER_FROM || env.NOTIFY_FROM) || !EMAIL.test(to || "")) return false;
  const site = (env.SITE_URL || "https://cherrydesignandbuild.co.uk").replace(/\/$/, "");
  const button = (href, text, bg) => `<a href="${esc(href)}" style="display:block;background:${bg};color:#ffffff;padding:14px 20px;border-radius:999px;text-decoration:none;font-weight:700;text-align:center;margin:0 0 10px">${text}</a>`;
  const book = env.BOOKING_URL
    ? `<div style="margin:22px 0 0">${button(env.BOOKING_URL, "Book a free 15-minute call", "#00736A")}</div>`
    : `<div style="margin:22px 0 0">${button("tel:+447488557750", `Call Russ on ${PHONE}`, "#00736A")}</div>`;
  const html = `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#f3f2ee">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f2ee"><tr><td align="center" style="padding:20px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px"><tr><td style="padding:26px 22px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#161616">
<p style="margin:0 0 20px;padding:0 0 14px;border-bottom:3px solid #00736A;font-size:18px;font-weight:700">Cherry Design &amp; Build</p>
${inner}${book}
<p style="margin:22px 0 0">Russ<br>Cherry Design &amp; Build<br><a href="tel:+447488557750" style="color:#00736A">${PHONE}</a> · <a href="https://wa.me/447488557750" style="color:#00736A">WhatsApp</a> · <a href="${site}" style="color:#00736A">${site.replace(/^https?:\/\//, "")}</a></p>
<p style="margin:22px 0 0;padding:14px 0 0;border-top:1px solid #e4e2db;color:#6b6963;font-size:13px">You're getting this because you asked for a price or got in touch on our website. We only use your details to reply to your enquiry. <a href="${site}/privacy/" style="color:#6b6963">Privacy policy</a></p>
</td></tr></table></td></tr></table></body></html>`;
  try {
    const res = await fetch(env.RESEND_URL || "https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: env.CUSTOMER_FROM || env.NOTIFY_FROM, to: [to], ...(env.NOTIFY_TO ? { reply_to: String(env.NOTIFY_TO).split(",")[0].trim() } : {}), subject, html })
    });
    if (!res.ok) { console.error("Customer email", res.status, (await res.text()).slice(0, 300)); return false; }
    return true;
  } catch (e) { console.error("Customer email failed:", e.message); return false; }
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
    const first = contact.name.split(/\s+/)[0];
    const row = (k, v) => `<tr><td style="padding:7px 12px 7px 0;color:#6b6963;border-top:1px solid #e4e2db;vertical-align:top">${k}</td><td style="padding:7px 0;border-top:1px solid #e4e2db;text-align:right">${v}</td></tr>`;
    ctx.waitUntil(emailCustomer(env, contact.email, `Your ${est.description} estimate (${proj[0].ref})`,
      `<p style="margin:0 0 14px">Hi ${esc(first)},</p><p style="margin:0 0 16px">Here's the estimate for the ${esc(est.description)} you designed on our website.</p>
<p style="margin:0;color:#6b6963;font-size:14px">Estimated total</p>
<p style="margin:0 0 16px;font-size:24px;line-height:1.25;font-weight:700">${gbp(est.low)} to ${gbp(est.high)} <span style="font-size:15px;white-space:nowrap">+ VAT</span></p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:15px">${row("Reference", esc(proj[0].ref))}${est.area ? row("Size", `about ${Number(est.area).toFixed(1)} m²`) : ""}${est.planning ? row("Planning", esc(est.planning)) : ""}</table>
<h3 style="margin:22px 0 6px;font-size:16px">What's in it</h3>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:15px">${est.lines.filter(l => l.amount > 0).map(l => row(esc(l.label), gbp(l.amount))).join("")}</table>
<p style="margin:16px 0 0;padding:12px 14px;background:#f3f2ee;border-radius:10px;font-size:14px"><b>This is an estimate, not a quote.</b> Kitchen, flooring and decoration aren't included. Russ gives you a written quote once he's seen the house and the design is agreed.</p>
<p style="margin:16px 0 0">Russ will call you within one working day to talk it through. If you'd rather not wait, use the button below or reply to this email.</p>`)
      .then(sent => sent ? store.call(`projects?ref=eq.${encodeURIComponent(proj[0].ref)}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ customer_emailed_at: new Date().toISOString() }) }).catch(() => {}) : null));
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
const PROJECT_TEXT = { "Extension": "your extension", "Loft conversion": "your loft conversion", "Garage conversion": "your garage conversion", "Garden room": "your garden room",
  "Refurbishment": "your refurbishment", "New build": "your new build", "Repairs or small job": "your repairs", "Planning drawings / Principal Designer": "planning drawings", "HMO or development": "your development" };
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
  // one "Phone or email" box: work out which it is
  const either = clean(b.contact, 200);
  if (either) {
    if (either.includes("@")) b.email = b.email || either;
    else {
      const n = either.replace(/\D/g, "").length;
      if (n < 10 || n > 13) return done(false, "Please give a phone number or an email address.");
      b.phone = b.phone || either;
    }
  }
  const timing = clean(b.timing, 40);   // no column of its own in the database: kept as the first line of the message
  const e = {
    form,
    name: clean(b.name, 100), phone: clean(b.phone, 30), email: clean(b.email, 200).toLowerCase(),
    postcode: clean(b.postcode, 10).toUpperCase(), project: clean(b.project, 100),
    message: cleanText((timing ? `Wants to start: ${timing}\n` : "") + (b.message == null ? "" : b.message), 4000), estimate: cleanText(b.estimate, 4000), page: clean(b.page, 100),
    consent: b.consent === true || b.consent === "on" || b.consent === "true"
  };
  if (!e.name || (!e.phone && !e.email)) return done(false, "Please give your name and a phone number or email.");
  if (e.email && !EMAIL.test(e.email)) return done(false, "Please check your email address.");

  const rows = [["Form", form === "estimate" ? "Calculator (backup copy)" : form === "chat" ? "Website chat" : e.page === "/#price-other" ? "Home page, Something else" : "Contact page"]];
  // the three things Russ needs to judge a job come first
  rows.unshift(["Project", e.project], ["Postcode", e.postcode], ["Wants to start", timing]);
  rows.push(["Name", e.name], ["Phone", e.phone], ["Email", e.email], ["Message", cleanText(b.message, 4000)], ["Estimate", e.estimate], ["Page", e.page]);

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
  const spam = !isBackup && form !== "chat" && looksLikeSpam(e);
  if (!isBackup && e.email && !spam) {
    const first = e.name.split(/\s+/)[0];
    ctx.waitUntil(emailCustomer(env, e.email, "Thanks for getting in touch with Cherry Design & Build",
      `<p style="margin:0 0 14px">Hi ${esc(first)},</p><p style="margin:0 0 14px">Thanks for getting in touch${e.project && !/^(Something else|Not sure yet|Speak to a previous client)$/.test(e.project) ? ` about ${esc(PROJECT_TEXT[e.project] || "your project")}` : ""}. We've got your details and Russ will get back to you within one working day.</p>
${/^(Extension|Loft conversion)$/.test(e.project) ? `<p style="margin:0">Want a rough price in the meantime? Our <a href="${esc((env.SITE_URL || "https://cherrydesignandbuild.co.uk").replace(/\/$/, ""))}/#price-${e.project === "Extension" ? "ext" : "loft"}" style="color:#00736A">online calculator</a> draws and prices your ${e.project.toLowerCase()} on screen.</p>` : ""}`));
  }
  if (!isBackup || priceFailed || !saved) {
    const subject = isBackup ? `Calculator lead (price failed, call them): ${e.name}` : `${spam ? "[Likely spam] " : ""}${form === "chat" ? "New chat lead" : "New enquiry"}: ${e.name}${e.project ? `, ${e.project}` : ""}${e.postcode ? `, ${e.postcode}` : ""}`;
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
    // one address for Google: www. and plain http go permanently to https on the main domain
    if (url.hostname === "www.cherrydesignandbuild.co.uk" || (url.hostname === "cherrydesignandbuild.co.uk" && url.protocol === "http:")) {
      url.hostname = "cherrydesignandbuild.co.uk";
      url.protocol = "https:";
      return Response.redirect(url.toString(), 301);
    }
    const path = url.pathname.replace(/\/+$/, "");
    if (path === "/api/estimate" || path === "/.netlify/functions/submit-estimate") {
      if (request.method !== "POST") return json(405, { error: "Method not allowed" });
      return handleEstimate(request, env, ctx);
    }
    if (path === "/api/enquiry") {
      if (request.method !== "POST") return json(405, { error: "Method not allowed" });
      return handleEnquiry(request, env, ctx);
    }
    if (path === "/api/count") {
      if (request.method !== "POST") return json(405, { error: "Method not allowed" });
      return countCalc(request, env, ctx, db);   // anonymous calculator counts (worker/visits.js)
    }
    if (path === "/api/chat") return handleChat(request, env, ctx, db);   // website chat assistant (worker/chat.js)
    if (path === "/owner" || path.startsWith("/owner/")) return handleOwner(request, env, db);
    if (path.startsWith("/api/")) return json(404, { error: "Not found" });
    // everything else is a website file
    const res = await env.ASSETS.fetch(request);
    if (url.hostname.endsWith(".workers.dev")) {      // the test address stays out of Google
      const r = new Response(res.body, res);
      r.headers.set("X-Robots-Tag", "noindex, nofollow");
      return r;
    }
    countVisit(request, res, env, ctx, db);   // our own visitor counter (see worker/visits.js)
    return res;
  },
  async scheduled(event, env, ctx) {
    // daily at 06:17 UTC: keep the database awake. Mondays at 07:03 UTC: the weekly "leads to chase" email.
    if (String(event.cron).startsWith("3 7 ")) ctx.waitUntil(weeklyDigest(env, db, notify));
    else ctx.waitUntil(keepAlive(env));
  }
};
