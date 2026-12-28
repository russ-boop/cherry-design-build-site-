/* Our own visitor counter: no Google, no cookies on customers, no tracking script.
   The Worker already sees every page request, so it notes one row per real page view in Supabase
   (table "visits", see supabase/schema.sql) and the stats are shown at /owner/visitors.

   What is stored per page view: time, page path, where they came from (the site that linked them,
   or a utm_source / Google Ads gclid / Facebook fbclid tag), country and city (from Cloudflare),
   phone / tablet / computer, and a visitor id that is a one-way hash of IP + browser + the day,
   so we can count unique visitors per day without ever storing an IP address or setting a cookie.

   Calculator use is counted the same way (table "calc_events"): one row the first time a visitor changes
   an option ("used") and one when they send their details ("sent"), at most one of each per visitor per day.
   Only the platform, page, device and that same one-way visitor id are stored, never what they designed or typed.

   Not counted: bots and crawlers, the /owner pages, files (images, CSS, JS), the workers.dev test
   address, and Russ's own visits (browsers that have signed in to /owner get a "cdb_me" cookie). */

const BOT = /bot|crawl|spider|slurp|bing|facebookexternalhit|preview|headless|lighthouse|pagespeed|monitor|uptime|curl|wget|python|go-http|java\/|httpclient|axios|node-fetch|semrush|ahrefs|mj12|dotbot|petal|yandex|bytespider|gptbot|claude|anthropic|chatgpt|perplexity|ccbot|whatsapp|telegram|discord|slack|skype|vercel|cloudflare/i;
const FILE = /\.[a-z0-9]{2,5}$/i;

async function sha(text) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(b)].slice(0, 12).map(x => x.toString(16).padStart(2, "0")).join("");
}

function device(ua) {
  if (/ipad|tablet|kindle|silk|playbook|(android(?!.*mobile))/i.test(ua)) return "tablet";
  if (/mobi|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) return "phone";
  return "computer";
}

const SHORT = { ig: "instagram", fb: "facebook", yt: "youtube" };

function source(url, referer, host) {
  const q = url.searchParams;
  const utm = (q.get("utm_source") || "").trim().toLowerCase().slice(0, 60);
  if (utm) return SHORT[utm] || utm;
  if (q.get("gclid")) return "google ads";
  if (q.get("fbclid")) return /instagram/i.test(referer) ? "instagram" : "facebook";   // Instagram adds fbclid too
  if (!referer) return "direct";
  try {
    const h = new URL(referer).hostname.replace(/^www\./, "").toLowerCase();
    if (!h || h === host || h.endsWith("." + host)) return null;   // moving between our own pages
    if (/youtube|youtu\.be/.test(h)) return "youtube";   // before google: the Android app is com.google.android.youtube
    if (/(^|\.)google\./.test(h)) return "google";
    if (/(^|\.)bing\.com$/.test(h)) return "bing";
    if (/duckduckgo|yahoo|ecosia|brave/.test(h)) return "other search";
    if (/facebook|(^|\.)fb\.com/.test(h)) return "facebook";
    if (/instagram/.test(h)) return "instagram";
    if (/bark\.com/.test(h)) return "bark";
    if (/cherrycps\.com/.test(h)) return "cherrycps.com";
    if (/t\.co$|twitter\.com|x\.com/.test(h)) return "x / twitter";
    if (/linkedin/.test(h)) return "linkedin";
    if (/tiktok/.test(h)) return "tiktok";
    return h.slice(0, 60);
  } catch (e) { return "direct"; }
}

/* Bots and Russ's own browsers (signed in to /owner) are never counted. */
function skip(request) {
  const ua = request.headers.get("User-Agent") || "";
  return !ua || BOT.test(ua) || /(?:^|;\s*)cdb_me=1/.test(request.headers.get("Cookie") || "");
}

/* One-way visitor id: changes every day, can't be turned back into an IP address. */
function visitorId(request, env) {
  const ip = request.headers.get("CF-Connecting-IP") || "", ua = request.headers.get("User-Agent") || "";
  return sha(ip + "|" + ua + "|" + new Date().toISOString().slice(0, 10) + "|" + (env.IP_SALT || "cdb"));
}

/* Call from the Worker's fetch handler after the page has been served. Never throws, never slows the page. */
export function countVisit(request, response, env, ctx, db) {
  try {
    if (request.method !== "GET") return;
    const url = new URL(request.url);
    const host = url.hostname.replace(/^www\./, "");
    if (host.endsWith(".workers.dev") || host === "localhost" || host === "127.0.0.1") return;
    const path = url.pathname;
    if (path.startsWith("/owner") || path.startsWith("/api/") || FILE.test(path) && !path.endsWith(".html")) return;
    if (response.status !== 200) return;
    if (!(response.headers.get("Content-Type") || "").includes("text/html")) return;
    if (skip(request)) return;
    if (request.headers.get("Purpose") === "prefetch" || request.headers.get("Sec-Purpose")) return;
    const store = db(env);
    if (!store) return;
    const cf = request.cf || {};
    ctx.waitUntil((async () => {
      const row = {
        path: (path.replace(/\/index\.html$/, "/") || "/").slice(0, 200),
        source: source(url, request.headers.get("Referer") || "", host),
        country: String(cf.country || "").slice(0, 2),
        city: String(cf.city || "").slice(0, 60),
        device: device(request.headers.get("User-Agent") || ""),
        visitor: await visitorId(request, env)
      };
      await store.call("visits", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(row) });
    })().catch(e => console.warn("Visit not counted:", e.message)));
  } catch (e) { console.warn("Visit counter:", e.message); }
}

/* POST /api/count: the calculator says "used" or "sent" (assets/app.js). Always answers 204, so counting
   can never get in a customer's way. */
export async function countCalc(request, env, ctx, db) {
  const done = new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  try {
    const url = new URL(request.url);
    const host = url.hostname.replace(/^www\./, "");
    if (host.endsWith(".workers.dev") || skip(request)) return done;
    if (request.headers.get("Origin") !== url.origin) return done;   // only from our own pages
    const text = await request.text();
    if (text.length > 4000) return done;
    const b = JSON.parse(text);
    if (b.event !== "used" && b.event !== "sent") return done;
    const store = db(env);
    if (!store) return done;
    const page = new URL(String(b.page || "/"), url.origin);
    ctx.waitUntil((async () => {
      const visitor = await visitorId(request, env);
      let from = source(page, String(b.referrer || ""), host);
      if (from === null) {   // came from another of our pages: use how they first arrived today
        const first = await store.call(`visits?visitor=eq.${visitor}&source=not.is.null&select=source&order=created_at.asc&limit=1`).catch(() => null);
        from = first && first.length ? first[0].source : null;
      }
      await store.call("calc_events?on_conflict=visitor,event", {
        method: "POST", headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
        body: JSON.stringify({ event: b.event, page: page.pathname.slice(0, 200), source: from, device: device(request.headers.get("User-Agent") || ""), visitor })
      });
    })().catch(e => console.warn("Calculator use not counted:", e.message)));
  } catch (e) { console.warn("Calculator counter:", e.message); }
  return done;
}

/* Stats for /owner/visitors: last 30 days, worked out here so the page stays simple. */
export async function visitStats(store) {
  const since = new Date(Date.now() - 30 * 864e5).toISOString();
  const all = async query => {
    let list = [];
    for (let from = 0; from < 20000; from += 1000) {   // up to 20,000 rows a month
      const part = await store.call(query, { headers: { Range: `${from}-${from + 999}` } });
      list = list.concat(part || []);
      if (!part || part.length < 1000) break;
    }
    return list;
  };
  const rows = await all(`visits?created_at=gte.${since}&select=created_at,path,source,country,city,device,visitor&order=created_at.desc`);
  // null = the calc_events table isn't there yet; the rest of the page still works
  const calc = await all(`calc_events?created_at=gte.${since}&select=created_at,event,source,visitor&order=created_at.desc`).catch(() => null);
  const leads = await store.call(`projects?created_at=gte.${since}&select=created_at`).catch(() => []);
  const enq = await store.call(`enquiries?form=in.(contact,chat)&created_at=gte.${since}&select=created_at`).catch(() => []);

  const london = d => new Date(d).toLocaleDateString("en-CA", { timeZone: "Europe/London" });
  const now = Date.now(), today = london(now);
  const within = (r, days) => now - Date.parse(r.created_at) < days * 864e5;
  const uniq = list => new Set(list.map(r => london(r.created_at) + r.visitor)).size;
  const sum = list => ({ views: list.length, visitors: uniq(list) });
  const top = (list, key, n = 10) => {
    const m = new Map();
    for (const r of list) { const k = r[key] || "unknown"; const e = m.get(k) || { name: k, views: 0, v: new Set() }; e.views++; e.v.add(london(r.created_at) + r.visitor); m.set(k, e); }
    return [...m.values()].map(e => ({ name: e.name, views: e.views, visitors: e.v.size })).sort((a, b) => b.visitors - a.visitors || b.views - a.views).slice(0, n);
  };
  const days = [];
  for (let i = 29; i >= 0; i--) {
    const d = london(now - i * 864e5);
    const list = rows.filter(r => london(r.created_at) === d);
    days.push({ day: d, ...sum(list) });
  }
  // the first page of each visit tells us where people come in
  const entries = rows.filter(r => r.source !== null);
  // calculator use next to visitors, one line per platform
  const calcBySource = () => {
    const m = new Map();
    const line = name => { if (!m.has(name)) m.set(name, { name, visitors: 0, used: 0, sent: 0 }); return m.get(name); };
    for (const s of top(entries, "source", Infinity)) line(s.name).visitors = s.visitors;
    for (const r of calc) line(r.source || "unknown")[r.event]++;   // already one row per visitor per day
    return [...m.values()].sort((a, b) => b.sent - a.sent || b.used - a.used || b.visitors - a.visitors).slice(0, 12);
  };
  const enquiries30 = (leads || []).length + (enq || []).length;
  const visitors30 = uniq(rows);
  return {
    today: sum(rows.filter(r => london(r.created_at) === today)),
    week: sum(rows.filter(r => within(r, 7))),
    month: { ...sum(rows), enquiries: enquiries30, conversion: visitors30 ? Math.round(enquiries30 / visitors30 * 1000) / 10 : 0 },
    days,
    pages: top(rows, "path"),
    sources: top(entries, "source"),
    calculator: calc && { used: calc.filter(r => r.event === "used").length, sent: calc.filter(r => r.event === "sent").length, sources: calcBySource() },
    devices: top(rows, "device", 3),
    places: top(rows.map(r => ({ ...r, place: r.city ? `${r.city}${r.country && r.country !== "GB" ? ", " + r.country : ""}` : r.country })), "place", 8),
    recent: rows.slice(0, 25).map(r => ({ at: r.created_at, path: r.path, source: r.source, device: r.device, city: r.city, country: r.country }))
  };
}

export const VISITORS_PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Visitors · Cherry Design & Build</title>
<style>
:root{--bg:#0b0b0b;--card:#141414;--line:#262626;--tx:#eee;--mut:#9a9a9a;--teal:#2bb3a3}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--tx);font:15px/1.45 system-ui,-apple-system,Segoe UI,sans-serif}
header{position:sticky;top:0;z-index:5;display:flex;gap:10px;align-items:center;padding:14px 18px;background:rgba(11,11,11,.92);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
h1{font-size:17px;margin:0}.sp{flex:1}a{color:var(--teal)}.btn{border:1px solid #333;background:#1b1b1b;color:var(--tx);border-radius:10px;padding:8px 12px;text-decoration:none;font-size:14px}
main{padding:16px 18px 60px;max-width:1100px;margin:0 auto}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:14px}
.k{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 16px}.k small{color:var(--mut);font-size:12px;text-transform:uppercase;letter-spacing:.06em}.k b{display:block;font-size:30px;font-weight:700;margin:2px 0}.k span{color:var(--mut);font-size:13px}
.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 16px;margin-bottom:12px}.card h2{font-size:14px;margin:0 0 10px;color:var(--mut);font-weight:600;text-transform:uppercase;letter-spacing:.06em}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.chart{display:flex;align-items:flex-end;gap:3px;height:140px;padding-top:6px}.bar{flex:1;background:var(--teal);border-radius:3px 3px 0 0;min-height:2px;position:relative}.bar:hover{opacity:.75}
.axis{display:flex;justify-content:space-between;color:var(--mut);font-size:12px;margin-top:6px}
table{width:100%;border-collapse:collapse;font-size:14px}td{padding:6px 0;border-top:1px solid var(--line)}td.n{text-align:right;color:var(--mut);width:70px}tr:first-child td{border-top:0}
th{font-weight:500;font-size:13px;color:var(--mut);text-align:right;padding:0 0 6px;width:88px}th:first-child{text-align:left;width:auto}.calc td.n{width:88px}.calc td.n b{color:var(--tx)}
.meter{height:4px;background:#222;border-radius:2px;margin-top:3px}.meter i{display:block;height:4px;background:var(--teal);border-radius:2px}
.empty{color:var(--mut);text-align:center;padding:30px}.note{color:var(--mut);font-size:13px}
@media(max-width:760px){.kpis{grid-template-columns:1fr 1fr}.grid{grid-template-columns:1fr}.k b{font-size:24px}}
</style></head><body>
<header><h1>Website visitors</h1><span class="sp"></span><a class="btn" href="/owner">Leads</a><a class="btn" href="/owner/logout">Sign out</a></header>
<main id="m"><p class="empty">Loading…</p></main>
<script>
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const list=(rows,label)=>{if(!rows.length)return'<p class="note">Nothing yet.</p>';const max=Math.max(...rows.map(r=>r.visitors));return'<table>'+rows.map(r=>'<tr><td>'+esc(r.name)+'<div class="meter"><i style="width:'+(r.visitors/max*100)+'%"></i></div></td><td class="n">'+r.visitors+'</td></tr>').join("")+'</table>'};
const calcCard=c=>{if(!c)return'<p class="note">Calculator counting isn\\'t set up yet: run the "Calculator use" block from supabase/schema.sql.</p>';
return'<p style="margin:0 0 12px"><b>'+c.used+'</b> tried it, <b>'+c.sent+'</b> sent their details</p>'+(c.sources.length?'<table class="calc"><tr><th>Platform</th><th>Visitors</th><th>Tried it</th><th>Sent details</th></tr>'+c.sources.map(r=>'<tr><td>'+esc(r.name)+'</td><td class="n">'+r.visitors+'</td><td class="n"><b>'+r.used+'</b></td><td class="n"><b>'+r.sent+'</b></td></tr>').join("")+'</table>':'<p class="note">Nothing yet.</p>')};
fetch("/owner/api/visits").then(r=>r.json().then(d=>({ok:r.ok,d}))).then(({ok,d})=>{
if(!ok){if(/sign in/i.test(d.error||""))location.href="/owner";document.getElementById("m").innerHTML='<p class="empty">'+esc(d.error||"Couldn't load")+'</p>';return}
const max=Math.max(1,...d.days.map(x=>x.visitors));
document.getElementById("m").innerHTML=
'<div class="kpis"><div class="k"><small>Today</small><b>'+d.today.visitors+'</b><span>'+d.today.views+' page views</span></div>'
+'<div class="k"><small>Last 7 days</small><b>'+d.week.visitors+'</b><span>'+d.week.views+' page views</span></div>'
+'<div class="k"><small>Last 30 days</small><b>'+d.month.visitors+'</b><span>'+d.month.views+' page views</span></div>'
+'<div class="k"><small>Enquiries (30 days)</small><b>'+d.month.enquiries+'</b><span>'+d.month.conversion+'% of visitors</span></div></div>'
+'<div class="card"><h2>Visitors per day</h2><div class="chart">'+d.days.map(x=>'<div class="bar" style="height:'+(x.visitors/max*100)+'%" title="'+x.day+': '+x.visitors+' visitors, '+x.views+' views"></div>').join("")+'</div><div class="axis"><span>'+d.days[0].day+'</span><span>today</span></div></div>'
+'<div class="card"><h2>Calculator, last 30 days</h2>'+calcCard(d.calculator)+'</div>'
+'<div class="grid"><div class="card"><h2>Where they came from</h2>'+list(d.sources)+'</div><div class="card"><h2>Pages looked at</h2>'+list(d.pages)+'</div></div>'
+'<div class="grid"><div class="card"><h2>Device</h2>'+list(d.devices)+'</div><div class="card"><h2>Where they are</h2>'+list(d.places)+'</div></div>'
+'<div class="card"><h2>Latest page views</h2>'+(d.recent.length?'<table>'+d.recent.map(r=>'<tr><td>'+new Date(r.at).toLocaleString("en-GB",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})+'</td><td>'+esc(r.path)+'</td><td class="note">'+esc([r.source,r.device,r.city].filter(Boolean).join(" · "))+'</td></tr>').join("")+'</table>':'<p class="note">Nothing yet.</p>')+'</div>'
+'<p class="note">Counted by our own website, not Google. Bots, your own visits (any browser signed in here) and the test address are left out. Visitors are counted once per day per device; no cookies are put on customers.</p>';
}).catch(()=>{document.getElementById("m").innerHTML='<p class="empty">Couldn\\'t load.</p>'});
</script></body></html>`;
