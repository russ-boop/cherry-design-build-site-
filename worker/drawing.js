/* Pictures of the customer's own drawings for the estimate email.
   Mail apps don't show SVG, so this draws the calculator's own SVG (server/drawings.js) as a PNG:

     GET /api/drawing/plan.png?project=ext&type=rear&houseW=6...   plan (lofts: section)
     GET /api/drawing/elev.png?...                                 rear elevation (garden rooms: front)

   The address only holds sizes and options, never who asked. Every option is checked against the
   calculator's own limits, so nobody can use it to show anything else from our domain.
   It only understands the few SVG shapes the drawings use. */
import { cleanSelections } from "../server/pricing.js";
import { draw } from "../server/drawings.js";
import GLYPHS from "../server/glyphs.js";

const SCALE = 1.6;   // 620 wide drawing -> 992 pixels, sharp on phones
const VERSION = "1"; // pictures are kept for a year: raise this when the drawings change
const COMMON = ["project", "houseType", "houseW", "houseD"];
const KEYS = {
  ext: [...COMMON, "type", "extW", "extD", "sideW", "sideD", "existingOpening", "openW", "roof", "doors", "doorW", "flatLights", "pitchLights", "storeys"],
  loft: [...COMMON, "loftType", "dormerW", "ensuite", "frontLights"],
  garden: ["project", "gW", "gD", "gRoof", "gHeight", "gDist", "gLed", "doors", "doorW", "flatLights", "pitchLights"]
};
const keysFor = p => KEYS[p] || KEYS.ext;

/* the address of one picture, from selections that estimate() has already checked */
export const drawingUrl = (site, view, S) => {
  const q = new URLSearchParams({ v: VERSION });
  for (const k of keysFor(S.project)) if (S[k] !== undefined) q.set(k, typeof S[k] === "number" ? String(Math.round(S[k] * 100) / 100) : String(S[k]));
  return `${site}/api/drawing/${view}.png?${q}`;
};
export const drawingNames = S => S.project === "loft" ? ["Section", "Rear elevation"] : S.project === "garden" ? ["Plan", "Front elevation"] : ["Plan", "Rear elevation"];

/* ---------- a small painter: 256 colours, smooth edges ---------- */
function painter(W, H, bg) {
  const px = new Uint8Array(W * H), pal = [], byColour = new Map(), tables = new Map();
  const colour = (r, g, b) => {
    const k = r << 16 | g << 8 | b; let i = byColour.get(k);
    if (i !== undefined) return i;
    if (pal.length < 256) { i = pal.length; pal.push([r, g, b]); }
    else { let best = 1e9; i = 0; pal.forEach((p, j) => { const d = (p[0] - r) ** 2 + (p[1] - g) ** 2 + (p[2] - b) ** 2; if (d < best) { best = d; i = j; } }); }
    byColour.set(k, i); return i;
  };
  /* a colour with its opacity, and a table of what it makes on top of each of the 256 */
  const parse = (s, o = "1") => {
    let c = tables.get(s + o);
    if (!c) { c = read(s); c[3] *= +o; c.table = new Int16Array(256 * 9).fill(-1); tables.set(s + o, c); }
    return c;
  };
  const read = s => {
    let m = /^#(..)(..)(..)$/.exec(s); if (m) return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16), 1];
    m = /^#(.)(.)(.)$/.exec(s); if (m) return [1, 2, 3].map(i => parseInt(m[i] + m[i], 16)).concat(1);
    m = /^rgba\((\d+),(\d+),(\d+),([\d.]+)\)$/.exec(s); if (m) return [+m[1], +m[2], +m[3], +m[4]];
    throw new Error("colour " + s);
  };
  const mix = (under, c, a) => {   // a: 0 to 8 eighths of coverage
    let i = c.table[under * 9 + a];
    if (i < 0) { const t = c[3] * a / 8, u = pal[under]; i = colour(...[0, 1, 2].map(j => Math.round(u[j] + (c[j] - u[j]) * t))); c.table[under * 9 + a] = i; }
    return i;
  };
  const dot = (at, c, a) => { if (a > 0) px[at] = mix(px[at], c, a); };
  px.fill(colour(...parse(bg).slice(0, 3)));
  const SUB = 4;
  /* fill outlines (flat x,y lists), nonzero rule; put(at, eighths) paints one pixel */
  const cover = (paths, w, h, put) => {
    const edges = []; let top = 1e9, bot = -1e9;
    for (const p of paths) for (let i = 0; i < p.length; i += 2) {
      const j = (i + 2) % p.length, x1 = p[i], y1 = p[i + 1], x2 = p[j], y2 = p[j + 1];
      if (y1 === y2) continue;
      edges.push(y1 < y2 ? [y1, y2, x1, (x2 - x1) / (y2 - y1), 1] : [y2, y1, x2, (x1 - x2) / (y1 - y2), -1]);
      top = Math.min(top, y1, y2); bot = Math.max(bot, y1, y2);
    }
    const row = new Float32Array(w + 2);
    for (let y = Math.max(0, Math.floor(top)); y < Math.min(h, Math.ceil(bot)); y++) {
      let lo = w, hi = -1; const near = edges.filter(e => e[0] < y + 1 && e[1] > y);
      for (let s = 0; s < SUB; s++) {
        const sy = y + (s + .5) / SUB, xs = [];
        for (const e of near) if (sy >= e[0] && sy < e[1]) xs.push([e[2] + (sy - e[0]) * e[3], e[4]]);
        xs.sort((a, b) => a[0] - b[0]);
        let n = 0;
        for (let i = 0; i < xs.length - 1; i++) {
          n += xs[i][1]; if (!n) continue;
          const a = Math.max(0, xs[i][0]), b = Math.min(w, xs[i + 1][0]); if (b <= a) continue;
          const i0 = Math.floor(a), i1 = Math.min(w - 1, Math.floor(b));
          if (i0 === i1) row[i0] += b - a; else { row[i0] += i0 + 1 - a; for (let x = i0 + 1; x < i1; x++) row[x] += 1; row[i1] += b - i1; }
          if (i0 < lo) lo = i0; if (i1 > hi) hi = i1;
        }
      }
      for (let x = lo; x <= hi; x++) { const v = Math.round(row[x] * 8 / SUB); if (v) put(y * w + x, v > 8 ? 8 : v); row[x] = 0; }
    }
  };
  const fill = (paths, c) => cover(paths, W, H, (at, a) => dot(at, c, a));
  const box = (x1, y1, x2, y2, c) => {   // upright boxes sit on whole pixels
    const a = Math.max(0, Math.round(x1)), b = Math.min(W, Math.round(x2)), t = Math.max(0, Math.round(y1)), e = Math.min(H, Math.round(y2));
    if (b <= a) return;
    if (c[3] === 1) { const i = mix(0, c, 8); for (let y = t; y < e; y++) px.fill(i, y * W + a, y * W + b); }
    else for (let y = t; y < e; y++) for (let x = a; x < b; x++) dot(y * W + x, c, 8);
  };
  const seg = (x1, y1, x2, y2, w, c) => {
    const d = Math.hypot(x2 - x1, y2 - y1); if (!d) return;
    const nx = -(y2 - y1) / d * w / 2, ny = (x2 - x1) / d * w / 2;
    fill([[x1 + nx, y1 + ny, x2 + nx, y2 + ny, x2 - nx, y2 - ny, x1 - nx, y1 - ny]], c);
  };
  const stroke = (p, closed, w, c, dash) => {
    let left = dash ? dash[0] : 0, k = 0;
    for (let i = 0; i + 3 < p.length || (closed && i < p.length); i += 2) {
      const j = (i + 2) % p.length; let x = p[i], y = p[i + 1]; const x2 = p[j], y2 = p[j + 1];
      if (!dash) {
        seg(x, y, x2, y2, w, c);
        if (w > 2.5 && c[3] === 1 && (closed || i)) { const o = []; for (let a = 0; a < 12; a++) o.push(x + Math.cos(a * Math.PI / 6) * w / 2, y + Math.sin(a * Math.PI / 6) * w / 2); fill([o], c); }
        continue;
      }
      let d = Math.hypot(x2 - x, y2 - y); const ux = (x2 - x) / (d || 1), uy = (y2 - y) / (d || 1);
      while (d > 1e-6) { const s = Math.min(d, left); if (!(k % 2)) seg(x, y, x + ux * s, y + uy * s, w, c); x += ux * s; y += uy * s; d -= s; left -= s; if (left < 1e-6) left = dash[++k % dash.length]; }
    }
  };
  /* letters: each shape is worked out once, then stamped */
  const stamps = new Map();
  const letter = (font, ch, size, ang, x, y, c) => {
    const key = font + ch + size + "/" + ang; let s = stamps.get(key);
    if (!s) {
      const k = size / 1000, co = Math.cos(ang), si = Math.sin(ang), r = Math.ceil(size * 1.3), n = 2 * r, dots = [];
      cover(GLYPHS[font][ch][1].map(p => { const o = []; for (let i = 0; i < p.length; i += 2) { const a = p[i] * k, b = -p[i + 1] * k; o.push(r + a * co - b * si, r + a * si + b * co); } return o; }), n, n,
        (at, a) => dots.push(at % n - r, Math.floor(at / n) - r, a));
      stamps.set(key, s = dots);
    }
    const X = Math.round(x), Y = Math.round(y);
    for (let i = 0; i < s.length; i += 3) { const u = X + s[i], v = Y + s[i + 1]; if (u >= 0 && v >= 0 && u < W && v < H) dot(v * W + u, c, s[i + 2]); }
  };
  const text = (str, x, y, size, font, anchor, gap, ang, c) => {
    const G = GLYPHS[font], adv = ch => G[ch][0] * size / 1000 + gap; let w = 0;
    for (const ch of str) w += adv(ch);
    let off = anchor === "middle" ? -w / 2 : anchor === "end" ? -w : 0;
    for (const ch of str) { letter(font, ch, size, ang, x + off * Math.cos(ang), y + off * Math.sin(ang), c); off += adv(ch); }
  };
  return { px, pal, parse, fill, box, stroke, text };
}

const unescape = s => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
function arc(x1, y1, r, sweep, x2, y2) {   // a round arc shorter than half a turn
  const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy), h = Math.sqrt(Math.max(0, r * r - d * d / 4)) * (sweep ? 1 : -1);
  const cx = (x1 + x2) / 2 - dy / d * h, cy = (y1 + y2) / 2 + dx / d * h, a = Math.atan2(y1 - cy, x1 - cx); let b = Math.atan2(y2 - cy, x2 - cx) - a;
  if (sweep && b < 0) b += 2 * Math.PI; if (!sweep && b > 0) b -= 2 * Math.PI;
  const o = []; for (let i = 1; i <= 14; i++) o.push(cx + r * Math.cos(a + b * i / 14), cy + r * Math.sin(a + b * i / 14)); return o;
}

/* SVG text -> { width, height, px, pal } */
export function paint(svg) {
  const [, vw, vh] = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg), Z = SCALE, W = Math.round(vw * Z), H = Math.round(vh * Z);
  const P = painter(W, H, "#f6f4ee");
  const body = svg.replace(/^<svg[^>]*>/, "").replace(/<defs>[\s\S]*?<\/defs>/, "");
  let ctx = { x: 0, y: 0, a: 0, at: {} }; const stack = [];
  const place = (c, t) => {
    if (!t) return c;
    const m = /translate\(([-\d.e]+),([-\d.e]+)\)(?: rotate\(([-\d.]+)\))?/.exec(t); if (!m) throw new Error("transform " + t);
    return { ...c, x: c.x + +m[1], y: c.y + +m[2], a: c.a + (+m[3] || 0) * Math.PI / 180 };
  };
  const re = /<(\/?)(\w+)([^>]*?)(\/?)>([^<]*)/g; let m;
  while ((m = re.exec(body))) {
    const [, close, tag, raw, , inner] = m;
    if (close) { if (tag === "g") ctx = stack.pop(); continue; }
    const at = { ...ctx.at }; for (const q of raw.matchAll(/([\w-]+)="([^"]*)"/g)) at[q[1]] = q[2];
    if (tag === "g") { stack.push(ctx); const { transform, ...rest } = at; ctx = { ...place(ctx, transform), at: rest }; continue; }
    const n = k => (+at[k] || 0) * Z, col = P.parse;
    const sw = Math.max(1, (at["stroke-width"] === undefined ? 1 : +at["stroke-width"]) * Z), dash = at["stroke-dasharray"] && at["stroke-dasharray"].split(/[ ,]+/).map(v => v * Z);
    const line = (p, closed) => { if (at.stroke && at.stroke !== "none") P.stroke(p, closed, sw, col(at.stroke, at["stroke-opacity"]), dash); };
    const filled = at.fill !== "none" && (at.fill || tag === "rect" || tag === "polygon");
    if (tag === "rect") {
      if (/^url/.test(at.fill)) { watermark(P, Z, vw, vh); continue; }
      const x = n("x"), y = n("y"), w = n("width"), h = n("height");
      if (filled) P.box(x, y, x + w, y + h, col(at.fill || "#000000", at["fill-opacity"]));
      line([x, y, x + w, y, x + w, y + h, x, y + h], true);
    } else if (tag === "line") line([n("x1"), n("y1"), n("x2"), n("y2")], false);
    else if (tag === "polygon" || tag === "polyline") {
      const p = at.points.trim().split(/[ ,]+/).map(v => v * Z);
      if (filled) P.fill([p], col(at.fill, at["fill-opacity"]));
      line(p, tag === "polygon");
    } else if (tag === "path") {
      let p = [];
      for (const s of at.d.matchAll(/([MLHVA])([^MLHVA]*)/g)) {
        const v = s[2].trim().split(/[ ,]+/).map(Number), e = p.length;
        if (s[1] === "M") { if (e) line(p, false); p = [v[0] * Z, v[1] * Z]; }
        else if (s[1] === "L") p.push(v[0] * Z, v[1] * Z);
        else if (s[1] === "H") p.push(v[0] * Z, p[e - 1]);
        else if (s[1] === "V") p.push(p[e - 2], v[0] * Z);
        else p.push(...arc(p[e - 2], p[e - 1], v[0] * Z, v[4], v[5] * Z, v[6] * Z));
      }
      line(p, false);
    } else if (tag === "text") {
      const c = place(ctx, at.transform), x = +at.x || 0, y = +at.y || 0, co = Math.cos(c.a), si = Math.sin(c.a);
      P.text(unescape(inner), (c.x + x * co - y * si) * Z, (c.y + x * si + y * co) * Z, at["font-size"] * Z, /Mono/.test(at["font-family"]) ? "mono" : "sans", at["text-anchor"], (+at["letter-spacing"] || 0) * Z, c.a, col(at.fill));
    } else throw new Error("shape " + tag);
  }
  return { width: W, height: H, px: P.px, pal: P.pal };
}
/* the same repeated words as the website's drawings (WM in assets/app.js) */
function watermark(P, Z, vw, vh) {
  const a = -24 * Math.PI / 180, co = Math.cos(a), si = Math.sin(a), c = P.parse("rgba(108,0,35,.12)");
  for (let i = -3; i < 4; i++) for (let j = -1; j < 10; j++) {
    const x = i * 360, y = j * 110 + 55, X = x * co - y * si, Y = x * si + y * co;
    if (X > -400 && X < +vw && Y > -20 && Y < +vh + 180) P.text("CONCEPT ONLY · CHERRY DESIGN & BUILD", X * Z, Y * Z, 15 * Z, "mono", "start", 0, a, c);
  }
}

/* ---------- PNG file ---------- */
let CRC; const crc = (...bufs) => {
  if (!CRC) CRC = Int32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
  let c = -1; for (const b of bufs) for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0;
};
export async function png({ width, height, px, pal }) {
  const raw = new Uint8Array((width + 1) * height);
  for (let y = 0; y < height; y++) raw.set(px.subarray(y * width, (y + 1) * width), y * (width + 1) + 1);
  const data = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer());
  const u32 = n => new Uint8Array([n >>> 24, n >>> 16, n >>> 8, n]);
  const part = (name, d) => { const t = new TextEncoder().encode(name); return [u32(d.length), t, d, u32(crc(t, d))]; };
  return new Blob([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
    ...part("IHDR", new Uint8Array([...u32(width), ...u32(height), 8, 3, 0, 0, 0])), ...part("PLTE", new Uint8Array(pal.flat())), ...part("IDAT", data), ...part("IEND", new Uint8Array(0))], { type: "image/png" });
}

export async function handleDrawing(request, url, ctx) {
  const m = /^\/api\/drawing\/(plan|elev)\.png$/.exec(url.pathname);
  if (!m || !/^(GET|HEAD)$/.test(request.method)) return new Response("Not found", { status: 404 });
  const { S, errors } = cleanSelections(Object.fromEntries(url.searchParams));
  if (errors.length) return new Response("Not found", { status: 404 });
  const cache = caches.default, key = new Request(drawingUrl(url.origin, m[1], S));
  const hit = await cache.match(key); if (hit) return hit;
  const res = new Response(await png(paint(draw(m[1], S))), { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=31536000, immutable", "X-Robots-Tag": "noindex" } });
  ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}
