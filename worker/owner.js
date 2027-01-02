/* Private lead tracker for Russ: /owner
   Locked with OWNER_PASSWORD (a Cloudflare secret). Reads and updates the same Supabase tables the
   website fills, so nothing is copied anywhere. Also builds the Monday chase email. */

import { visitStats, VISITORS_PAGE } from "./visits.js";
import { CHATS_PAGE } from "./chats-page.js";
import { checksFor } from "../server/pricing.js";

export const STATUSES = ["New enquiry", "Called", "Call booked", "Visit booked", "Quoted", "Won", "Lost", "Not for us"];
const OPEN = new Set(["New enquiry", "Called", "Call booked", "Visit booked", "Quoted"]);
const COOKIE = "cdb_owner";
const DAY = 864e5;

const enc = new TextEncoder();
const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
async function hmac(secret, text) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(await crypto.subtle.sign("HMAC", key, enc.encode(text)));
}
function same(a, b) { // constant-time string compare
  if (a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0;
}
const secretOf = env => (env.OWNER_PASSWORD || "") + "|" + (env.IP_SALT || "cdb");

async function signedIn(request, env) {
  if (!env.OWNER_PASSWORD) return false;
  const m = (request.headers.get("Cookie") || "").match(new RegExp(`${COOKIE}=([^;]+)`));
  if (!m) return false;
  const [exp, sig] = m[1].split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return same(sig, await hmac(secretOf(env), exp));
}

const page = (body, status = 200, extra = {}) => new Response(body, {
  status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "X-Frame-Options": "DENY", ...extra }
});
const jsonR = (status, body) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

const LOGIN = msg => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Lead tracker</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0b0b;color:#eee;font:16px system-ui,sans-serif}form{width:min(340px,90vw);padding:28px;border:1px solid #2a2a2a;border-radius:18px;background:#141414}h1{font-size:20px;margin:0 0 16px}input,button{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:12px;font:inherit}input{background:#0b0b0b;border:1px solid #333;color:#eee;margin-bottom:12px}button{background:#2bb3a3;border:0;color:#041;font-weight:700;cursor:pointer}p{color:#f99;font-size:14px;margin:0 0 12px}</style></head>
<body><form method="post" action="/owner/login"><h1>Cherry lead tracker</h1>${msg ? `<p>${msg}</p>` : ""}<input type="password" name="password" placeholder="Password" autocomplete="current-password" autofocus required><button>Sign in</button></form></body></html>`;

/* ---------- data ---------- */
async function loadLeads(store) {
  const [proj, enq] = await Promise.all([
    store.call("projects?select=id,ref,created_at,description,estimate_low,estimate_high,status,notes,next_contact,last_contacted_at,page,planning,selections,customers(name,phone,email,postcode)&order=created_at.desc&limit=500"),
    store.call("enquiries?form=in.(contact,chat)&select=id,created_at,form,name,phone,email,postcode,project,message,status,notes,next_contact,last_contacted_at&order=created_at.desc&limit=500")
  ]);
  const a = (proj || []).map(p => ({
    kind: "projects", id: p.id, ref: p.ref, created_at: p.created_at, source: "Calculator",
    name: p.customers?.name || "", phone: p.customers?.phone || "", email: p.customers?.email || "", postcode: p.customers?.postcode || "",
    what: p.description, price: p.estimate_low ? `£${Number(p.estimate_low).toLocaleString("en-GB")}–£${Number(p.estimate_high).toLocaleString("en-GB")}` : "",
    message: p.planning || "", checks: checksFor(p.selections), status: p.status, notes: p.notes || "", next_contact: p.next_contact, last_contacted_at: p.last_contacted_at
  }));
  const b = (enq || []).map(e => ({
    kind: "enquiries", id: e.id, ref: "", created_at: e.created_at, source: e.form === "chat" ? "Website chat" : "Contact form",
    name: e.name, phone: e.phone || "", email: e.email || "", postcode: e.postcode || "",
    what: e.project || "", price: "", message: e.message || "", status: e.status, notes: e.notes || "",
    next_contact: e.next_contact, last_contacted_at: e.last_contacted_at
  }));
  return [...a, ...b].sort((x, y) => (y.created_at || "").localeCompare(x.created_at || ""));
}

/* the calculator writes this at the start of the notes when an address looks made up (worker/index.js) */
const FAKE_NOTE = /^May be fake/;

/* which leads need chasing */
export function flags(l, now = Date.now()) {
  const open = OPEN.has(l.status);
  const age = now - Date.parse(l.created_at || 0);
  const today = new Date(now).toISOString().slice(0, 10);
  return {
    untouched: l.status === "New enquiry" && age > 2 * DAY,
    overdue: open && !!l.next_contact && l.next_contact <= today,
    quoteCold: l.status === "Quoted" && now - Date.parse(l.last_contacted_at || l.created_at || 0) > 14 * DAY
  };
}

async function updateLead(store, b) {
  const kind = b.kind === "enquiries" ? "enquiries" : b.kind === "projects" ? "projects" : null;
  const id = Number(b.id);
  if (!kind || !Number.isInteger(id) || id < 1) return { error: "Bad lead" };
  const patch = { updated_at: new Date().toISOString() };
  if (b.status != null) {
    if (!STATUSES.includes(b.status)) return { error: "Bad status" };
    patch.status = b.status;
    if (b.status !== "New enquiry") patch.last_contacted_at = new Date().toISOString();
  }
  if (b.notes != null) patch.notes = String(b.notes).slice(0, 4000);
  if (b.next_contact !== undefined) {
    if (b.next_contact && !/^\d{4}-\d{2}-\d{2}$/.test(b.next_contact)) return { error: "Bad date" };
    patch.next_contact = b.next_contact || null;
  }
  if (b.contacted === true) patch.last_contacted_at = new Date().toISOString();
  await store.call(`${kind}?id=eq.${id}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify(patch) });
  return { ok: true };
}

/* ---------- routes: /owner, /owner/login, /owner/logout, /owner/api/* ---------- */
export async function handleOwner(request, env, db) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/owner";

  if (path === "/owner/login" && request.method === "POST") {
    if (!env.OWNER_PASSWORD) return page(LOGIN("The tracker password hasn't been set up yet (OWNER_PASSWORD)."), 503);
    let pw = "";
    try { pw = String((await request.formData()).get("password") || ""); } catch (e) {}
    const ok = same(await hmac(secretOf(env), "pw:" + pw), await hmac(secretOf(env), "pw:" + env.OWNER_PASSWORD));
    if (!ok) { await new Promise(r => setTimeout(r, 1200)); return page(LOGIN("That password didn't match."), 401); }
    const exp = String(Date.now() + 30 * DAY);
    const cookie = `${COOKIE}=${exp}.${await hmac(secretOf(env), exp)}; Path=/owner; HttpOnly; Secure; SameSite=Strict; Max-Age=${30 * 86400}`;
    // second cookie, site-wide, so the visitor counter leaves Russ's own browsing out
    const me = `cdb_me=1; Path=/; Secure; SameSite=Lax; Max-Age=${365 * 86400}`;
    const h = new Headers({ Location: "/owner", "Cache-Control": "no-store" });
    h.append("Set-Cookie", cookie); h.append("Set-Cookie", me);
    return new Response(null, { status: 303, headers: h });
  }
  if (path === "/owner/logout") {
    return new Response(null, { status: 303, headers: { Location: "/owner", "Set-Cookie": `${COOKIE}=; Path=/owner; HttpOnly; Secure; SameSite=Strict; Max-Age=0` } });
  }

  const authed = await signedIn(request, env);
  if (path.startsWith("/owner/api/")) {
    if (!authed) return jsonR(401, { error: "Please sign in again." });
    const store = db(env);
    if (!store) return jsonR(503, { error: "The database isn't connected yet (SUPABASE_URL / SUPABASE_SERVICE_KEY)." });
    try {
      if (path === "/owner/api/leads" && request.method === "GET") {
        const leads = await loadLeads(store);
        return jsonR(200, { leads: leads.map(l => ({ ...l, flags: flags(l) })), statuses: STATUSES });
      }
      if (path === "/owner/api/visits" && request.method === "GET") {
        try { return jsonR(200, await visitStats(store)); }
        catch (e) {
          if (/visits|PGRST205|42P01|404/.test(e.message)) return jsonR(503, { error: "The visitor counter's table isn't set up yet. Run the 'Website visitors' block from supabase/schema.sql in the Supabase SQL editor (see the 9am action list)." });
          throw e;
        }
      }
      if (path === "/owner/api/chats" && request.method === "GET") {
        try { return jsonR(200, { chats: await store.call("chats?select=id,created_at,updated_at,page,turns,messages&order=updated_at.desc&limit=300") }); }
        catch (e) {
          if (/chats|PGRST205|42P01|404/.test(e.message)) return jsonR(503, { error: "The chats table isn't set up yet. Run the 'Website chats' block from supabase/schema.sql in the Supabase SQL editor." });
          throw e;
        }
      }
      if (path === "/owner/api/update" && request.method === "POST") {
        if (request.headers.get("X-Requested-With") !== "cdb") return jsonR(403, { error: "Forbidden" });
        const r = await updateLead(store, await request.json());
        return jsonR(r.error ? 400 : 200, r);
      }
    } catch (e) { console.error("Owner API:", e.message); return jsonR(502, { error: "Couldn't reach the database. Try again in a minute." }); }
    return jsonR(404, { error: "Not found" });
  }
  if (path === "/owner/chats") return authed ? page(CHATS_PAGE) : new Response(null, { status: 303, headers: { Location: "/owner" } });
  if (path === "/owner/visitors") return authed ? page(VISITORS_PAGE) : new Response(null, { status: 303, headers: { Location: "/owner" } });
  if (path !== "/owner") return page("Not found", 404);
  if (!authed) return page(LOGIN(""));
  return page(TRACKER);
}

/* ---------- Monday chase email ---------- */
export async function weeklyDigest(env, db, notify) {
  const store = db(env);
  if (!store) return;
  let leads;
  try { leads = await loadLeads(store); }
  catch (e) { await notify(env, "Website warning: weekly lead check couldn't reach the database", [["Error", e.message]]); return; }
  const now = Date.now();
  const weekAgo = now - 7 * DAY;
  const fresh = leads.filter(l => Date.parse(l.created_at) >= weekAgo);
  const doubtful = l => l.status === "New enquiry" && FAKE_NOTE.test(l.notes);
  const fakes = leads.filter(doubtful).length;
  const chase = leads.filter(l => !doubtful(l)).map(l => ({ l, f: flags(l, now) })).filter(x => x.f.untouched || x.f.overdue || x.f.quoteCold);
  const openCount = leads.filter(l => OPEN.has(l.status)).length;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const row = (l, why) => `<tr><td style="padding:6px 10px 6px 0"><b>${esc(l.name || l.email)}</b><br><span style="color:#666">${esc(l.what || l.source)}${l.price ? " · " + esc(l.price) : ""}</span></td><td style="padding:6px 10px 6px 0">${l.phone ? `<a href="tel:${esc(l.phone)}">${esc(l.phone)}</a>` : `<a href="mailto:${esc(l.email)}">${esc(l.email)}</a>`}<br><span style="color:#666">${esc(l.postcode)}</span></td><td style="padding:6px 0;color:#b00">${esc(why)}</td></tr>`;
  const why = f => [f.untouched && "Not contacted yet", f.overdue && "Follow-up date passed", f.quoteCold && "Quote, no reply in 2 weeks"].filter(Boolean).join(", ");
  const html = `<p><b>${chase.length}</b> lead${chase.length === 1 ? "" : "s"} to chase · <b>${fresh.length}</b> new this week · <b>${openCount}</b> open in total.</p>`
    + (chase.length ? `<h3>Chase these</h3><table>${chase.slice(0, 40).map(x => row(x.l, why(x.f))).join("")}</table>` : "<p>Nothing overdue. Nice.</p>")
    + (fakes ? `<p style="color:#666">${fakes} more look${fakes === 1 ? "s" : ""} fake and ${fakes === 1 ? "isn't" : "aren't"} listed. Search "fake" in the tracker to go through them.</p>` : "")
    + `<p style="margin-top:18px"><a href="${esc((env.SITE_URL || "https://cherrydesignandbuild.co.uk").replace(/\/$/, ""))}/owner" style="background:#2bb3a3;color:#041;padding:10px 16px;border-radius:10px;text-decoration:none;font-weight:700">Open the lead tracker</a></p>`;
  const chats = await chatSummary(store, weekAgo, esc, env);
  await notify(env, `Monday leads: ${chase.length} to chase, ${fresh.length} new this week`, [], html + chats);
}

/* weekly overview of website chats for the Monday email */
async function chatSummary(store, since, esc, env) {
  let list = [];
  try { list = await store.call(`chats?updated_at=gte.${new Date(since).toISOString()}&select=page,turns,messages&order=updated_at.desc&limit=300`) || []; }
  catch (e) { return `<p style="color:#666">Website chats: couldn't load this week (${esc(e.message.slice(0, 80))}).</p>`; }
  const real = list.filter(c => !/^TEST:/i.test(((c.messages || []).find(m => m.role === "user") || {}).content || ""));
  const site = esc((env.SITE_URL || "https://cherrydesignandbuild.co.uk").replace(/\/$/, ""));
  if (!real.length) return `<h3 style="margin-top:22px">Website chats</h3><p>No chats this week.</p>`;
  const msgs = real.reduce((n, c) => n + (c.turns || 0), 0);
  const pages = {};
  real.forEach(c => { const k = c.page || "/"; pages[k] = (pages[k] || 0) + 1; });
  const top = Object.entries(pages).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => `${esc(k)} (${n})`).join(", ");
  const firsts = real.slice(0, 10).map(c => ((c.messages || []).find(m => m.role === "user") || {}).content || "").filter(Boolean)
    .map(q => `<li>${esc(q.length > 140 ? q.slice(0, 140) + "…" : q)}</li>`).join("");
  return `<h3 style="margin-top:22px">Website chats</h3><p><b>${real.length}</b> chat${real.length === 1 ? "" : "s"} this week · <b>${msgs}</b> customer messages · busiest pages: ${top}</p>`
    + `<p style="margin-bottom:4px">What people asked first:</p><ul style="margin-top:0">${firsts}</ul>`
    + `<p><a href="${site}/owner/chats">Read the full chats</a></p>`;
}

/* ---------- the tracker page (one self-contained HTML file) ---------- */
const TRACKER = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Leads · Cherry Design & Build</title>
<style>
:root{--bg:#0b0b0b;--card:#141414;--line:#262626;--tx:#eee;--mut:#9a9a9a;--teal:#2bb3a3;--red:#e5484d;--amber:#e0a33a}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--tx);font:15px/1.45 system-ui,-apple-system,Segoe UI,sans-serif}
header{position:sticky;top:0;z-index:5;display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:14px 18px;background:rgba(11,11,11,.92);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
h1{font-size:17px;margin:0 12px 0 0}.sp{flex:1}
.stats{display:flex;gap:8px;flex-wrap:wrap}.stat{padding:6px 12px;border:1px solid var(--line);border-radius:999px;font-size:13px;color:var(--mut);cursor:pointer;background:none;color:inherit}.stat b{color:var(--tx)}.stat.on{border-color:var(--teal);color:var(--teal)}.stat.red b{color:var(--red)}
input,select,textarea{background:#0e0e0e;border:1px solid #333;color:var(--tx);border-radius:10px;padding:8px 10px;font:inherit}
a{color:var(--teal)}main{padding:16px 18px 60px;max-width:1200px;margin:0 auto}
.lead{border:1px solid var(--line);background:var(--card);border-radius:16px;padding:14px 16px;margin-bottom:12px;display:grid;grid-template-columns:1.3fr 1fr 1.4fr;gap:14px}
.lead.hot{border-color:rgba(229,72,77,.6);box-shadow:inset 3px 0 0 var(--red)}.lead.closed{opacity:.55}
.nm{font-weight:700;font-size:16px}.mut{color:var(--mut);font-size:13px}.tag{display:inline-block;font-size:11px;letter-spacing:.06em;text-transform:uppercase;padding:2px 8px;border-radius:999px;border:1px solid #333;color:var(--mut);margin-right:6px}
.flag{display:inline-block;font-size:12px;color:var(--red);margin-top:4px}.msg{white-space:pre-wrap;font-size:13px;color:#ccc;margin-top:6px;max-height:7em;overflow:auto}
.chk{margin-top:8px;font-size:13px}.chk summary{cursor:pointer;color:var(--amber)}.chk p{margin:8px 0 0;color:#ccc}.chk b{color:var(--tx)}
.ctl{display:grid;gap:8px}.row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.ctl textarea{min-height:58px;resize:vertical;width:100%}
.btn{border:1px solid #333;background:#1b1b1b;color:var(--tx);border-radius:10px;padding:8px 12px;cursor:pointer;font:inherit;text-decoration:none;display:inline-block}.btn.t{background:var(--teal);color:#041;border-color:var(--teal);font-weight:700}
.saved{font-size:12px;color:var(--teal);opacity:0;transition:opacity .3s}.saved.on{opacity:1}
.empty{color:var(--mut);text-align:center;padding:40px}
@media(max-width:860px){.lead{grid-template-columns:1fr}}
</style></head><body>
<header><h1>Leads</h1><div class="stats" id="stats"></div><span class="sp"></span><input id="q" placeholder="Search name, phone, postcode" aria-label="Search"><a class="btn" href="/owner/visitors">Visitors</a> <a class="btn" href="/owner/chats">Chats</a><a class="btn" href="/owner/logout">Sign out</a></header>
<main id="list"><p class="empty">Loading…</p></main>
<script>
const $=s=>document.querySelector(s);let ALL=[],ST=[],view="open";
const OPEN=new Set(["New enquiry","Called","Call booked","Visit booked","Quoted"]);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const when=d=>{if(!d)return"";const t=new Date(d),days=Math.floor((Date.now()-t)/864e5);return t.toLocaleDateString("en-GB",{day:"numeric",month:"short"})+(days<1?" · today":days<2?" · yesterday":" · "+days+" days ago")};
const hot=l=>l.flags.untouched||l.flags.overdue||l.flags.quoteCold;
function why(f){return[f.untouched&&"Not contacted yet",f.overdue&&"Follow-up date passed",f.quoteCold&&"Quote, no reply in 2 weeks"].filter(Boolean).join(" · ")}
function stats(){const c={open:ALL.filter(l=>OPEN.has(l.status)).length,chase:ALL.filter(hot).length,won:ALL.filter(l=>l.status==="Won").length,all:ALL.length};
$("#stats").innerHTML=[["chase","To chase",c.chase,c.chase?" red":""],["open","Open",c.open,""],["won","Won",c.won,""],["all","All",c.all,""]].map(([k,t,n,x])=>'<button class="stat'+x+(view===k?" on":"")+'" data-v="'+k+'">'+t+' <b>'+n+'</b></button>').join("");
document.querySelectorAll(".stat").forEach(b=>b.onclick=()=>{view=b.dataset.v;draw()})}
function draw(){stats();const q=$("#q").value.trim().toLowerCase();
let L=ALL.filter(l=>view==="all"||(view==="open"&&OPEN.has(l.status))||(view==="won"&&l.status==="Won")||(view==="chase"&&hot(l)));
if(q)L=L.filter(l=>[l.name,l.phone,l.email,l.postcode,l.ref,l.what,l.notes].join(" ").toLowerCase().includes(q));
if(!L.length){$("#list").innerHTML='<p class="empty">Nothing here.</p>';return}
$("#list").innerHTML=L.map((l,i)=>'<article class="lead'+(hot(l)?" hot":"")+(OPEN.has(l.status)?"":" closed")+'" data-i="'+ALL.indexOf(l)+'">'
+'<div><div class="nm">'+esc(l.name||l.email)+(/^May be fake/.test(l.notes)?' <span class="tag">May be fake</span>':'')+'</div><div class="mut"><span class="tag">'+esc(l.source)+'</span>'+esc(l.ref||"")+' '+when(l.created_at)+'</div>'
+(hot(l)?'<div class="flag">● '+why(l.flags)+'</div>':"")+'<div class="msg">'+esc([l.what,l.price].filter(Boolean).join(" · "))+(l.message?"\\n"+esc(l.message):"")+'</div>'
+(l.checks&&l.checks.length?'<details class="chk"><summary>Checks: '+esc(l.checks.map(c=>c.name).join(" · "))+'</summary>'+l.checks.map(c=>'<p><b>'+esc(c.title)+'</b><br>'+esc(c.why)+'</p>').join("")+'</details>':"")+'</div>'
+'<div>'+(l.phone?'<div><a href="tel:'+esc(l.phone)+'">'+esc(l.phone)+'</a></div>':'')+'<div><a href="mailto:'+esc(l.email)+'">'+esc(l.email)+'</a></div><div class="mut">'+esc(l.postcode)+'</div>'
+(l.last_contacted_at?'<div class="mut">Last contact: '+when(l.last_contacted_at)+'</div>':"")+'</div>'
+'<div class="ctl"><div class="row"><select data-k="status">'+ST.map(s=>'<option'+(s===l.status?" selected":"")+'>'+s+'</option>').join("")+'</select>'
+'<label class="mut">Next contact <input type="date" data-k="next_contact" value="'+esc(l.next_contact||"")+'"></label></div>'
+'<textarea data-k="notes" placeholder="Notes: what was said, what they want, budget…">'+esc(l.notes)+'</textarea>'
+'<div class="row"><button class="btn" data-a="contacted">Contacted today</button><span class="saved">Saved</span></div></div></article>').join("");
document.querySelectorAll(".lead").forEach(card=>{const l=ALL[+card.dataset.i];
const save=(patch)=>fetch("/owner/api/update",{method:"POST",headers:{"Content-Type":"application/json","X-Requested-With":"cdb"},body:JSON.stringify({kind:l.kind,id:l.id,...patch})}).then(r=>r.json().then(d=>({ok:r.ok,d}))).then(({ok,d})=>{if(!ok){alertBox(d.error||"Couldn't save");return}Object.assign(l,patch);if(patch.status&&patch.status!=="New enquiry"||patch.contacted)l.last_contacted_at=new Date().toISOString();l.flags=localFlags(l);const s=card.querySelector(".saved");s.classList.add("on");setTimeout(()=>s.classList.remove("on"),1500)});
card.querySelector('[data-k=status]').onchange=e=>save({status:e.target.value}).then(()=>setTimeout(draw,600));
card.querySelector('[data-k=next_contact]').onchange=e=>save({next_contact:e.target.value||""});
let t;card.querySelector('[data-k=notes]').oninput=e=>{clearTimeout(t);t=setTimeout(()=>save({notes:e.target.value}),700)};
card.querySelector('[data-a=contacted]').onclick=()=>save({contacted:true}).then(()=>setTimeout(draw,600));})}
function localFlags(l){const now=Date.now(),today=new Date().toISOString().slice(0,10),open=OPEN.has(l.status);return{untouched:l.status==="New enquiry"&&now-Date.parse(l.created_at)>2*864e5,overdue:open&&!!l.next_contact&&l.next_contact<=today,quoteCold:l.status==="Quoted"&&now-Date.parse(l.last_contacted_at||l.created_at)>14*864e5}}
function alertBox(m){$("#list").insertAdjacentHTML("afterbegin",'<p class="empty" style="color:#f99">'+esc(m)+'</p>')}
$("#q").oninput=draw;
fetch("/owner/api/leads").then(r=>r.json().then(d=>({ok:r.ok,d}))).then(({ok,d})=>{if(!ok){if(d.error&&/sign in/i.test(d.error))location.reload();$("#list").innerHTML='<p class="empty">'+esc(d.error||"Couldn't load")+'</p>';return}ALL=d.leads;ST=d.statuses;view=ALL.some(hot)?"chase":"open";draw()}).catch(()=>{$("#list").innerHTML='<p class="empty">Couldn\\'t load leads.</p>'});
</script></body></html>`;
