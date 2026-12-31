/* MADE BY tools/build_email_drawings.py from assets/app.js. Don't edit: change app.js and run the tool again. */
let S = {};
const isLoft = () => S.project === "loft";
const isGarden = () => S.project === "garden";
const flatRoof = () => isGarden() ? S.gRoof === "flat" : S.roof === "flat";
const dbl = () => S.storeys === "2";
const rx = () => S.type === "rear" ? (S.houseW - S.extW) / 2 : 0;
const hasRear = () => S.type !== "side";
const hasSide = () => S.type !== "rear";
const lightsSel = () => flatRoof() ? S.flatLights : S.pitchLights;
const lightCount = () => { const v = lightsSel(); return v.startsWith("L") ? Number(v.slice(1)) : (isNaN(+v) ? 0 : +v); };
const T = 0.3;
const TEAL = "#00736a", CHERRY = "#6c0023", GLASS = "#2f6f9a", WALL = "#1d1d1d";

const GAP = 0.3;
const m = v => v.toFixed(1) + " m";
const doorFace = () => isGarden() ? S.gW : S.type === "rear" ? S.extW : S.type === "side" ? S.sideW : S.houseW + S.sideW;
const openWallLen = () => S.type === "side" ? S.sideD : S.extW;
const openMax = () => Math.max(1.5, openWallLen() - 0.9);

function area(){
  if (isGarden()) return S.gW * S.gD;
  let a = 0;
  if (hasRear()) a += S.extW * S.extD;
  if (hasSide()) a += S.sideW * S.sideD + (S.type === "wrap" ? S.sideW * S.extD : 0);
  return a;
}

const PITCH = 0.84;
const L = () => {
  const hd = S.houseD / 2, rise = hd * PITCH, inW = S.houseW - 0.6;
  const dW = S.loftType === "small" ? Math.min(S.dormerW, inW) : inW;
  const hipL = S.houseType === "detached" && S.loftType !== "hip" && S.loftType !== "velux";
  const hipR = S.houseType !== "terraced" && S.loftType !== "hip" && S.loftType !== "velux";
  let area = inW * S.houseD * 0.45;
  if (S.loftType === "small") area += dW * hd * 0.5;
  if (S.loftType === "dormer") area = inW * hd * 1.6;
  if (S.loftType === "hip") area = inW * hd * 1.6 * 1.15;
  let vol = S.loftType === "velux" ? 0 : dW * hd * rise / 2;
  if (S.loftType === "hip") vol += S.houseD * hd * rise / 6 * (S.houseType === "detached" ? 2 : 1);
  return { hd, rise, inW, dW, hipL, hipR, area, vol, limit: S.houseType === "terraced" ? 40 : 50 };
};
const WM = id => `<defs><pattern id="${id}" width="360" height="110" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">
  <text x="0" y="55" font-family="IBM Plex Mono,monospace" font-size="15" font-weight="600" fill="rgba(108,0,35,.12)">CONCEPT ONLY · CHERRY DESIGN &amp; BUILD</text></pattern></defs>`;
const WMRECT = id => `<rect x="0" y="0" width="100%" height="100%" fill="url(#${id})" pointer-events="none"/>`;
function dimH(x1,x2,y,label){
  return `<g stroke="${TEAL}" stroke-width="1"><line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}"/>
  <line x1="${x1}" y1="${y-6}" x2="${x1}" y2="${y+6}"/><line x1="${x2}" y1="${y-6}" x2="${x2}" y2="${y+6}"/></g>
  <text x="${(x1+x2)/2}" y="${y-6}" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="12" font-weight="600" fill="${TEAL}">${label}</text>`;
}
function dimV(x,y1,y2,label){
  return `<g stroke="${TEAL}" stroke-width="1"><line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}"/>
  <line x1="${x-6}" y1="${y1}" x2="${x+6}" y2="${y1}"/><line x1="${x-6}" y1="${y2}" x2="${x+6}" y2="${y2}"/></g>
  <text transform="translate(${x+15},${(y1+y2)/2}) rotate(-90)" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="12" font-weight="600" fill="${TEAL}">${label}</text>`;
}
/* a wall run with gaps: walls drawn as filled bars */
function wallH(x1,x2,y,t,gaps){
  let g = "", cur = x1;
  gaps.slice().sort((a,b)=>a.a-b.a).forEach(gp=>{ if (gp.a > cur) g += `<rect x="${cur}" y="${y}" width="${gp.a-cur}" height="${t}" fill="${WALL}"/>`; cur = Math.max(cur, gp.b); });
  if (cur < x2) g += `<rect x="${cur}" y="${y}" width="${x2-cur}" height="${t}" fill="${WALL}"/>`;
  return g;
}
function wallV(y1,y2,x,t,gaps){
  let g = "", cur = y1;
  gaps.slice().sort((a,b)=>a.a-b.a).forEach(gp=>{ if (gp.a > cur) g += `<rect x="${x}" y="${cur}" width="${t}" height="${gp.a-cur}" fill="${WALL}"/>`; cur = Math.max(cur, gp.b); });
  if (cur < y2) g += `<rect x="${x}" y="${cur}" width="${t}" height="${y2-cur}" fill="${WALL}"/>`;
  return g;
}
const steelH = (a,b,y) => `<line x1="${a}" y1="${y}" x2="${b}" y2="${y}" stroke="${CHERRY}" stroke-width="3" stroke-dasharray="10 4"/><rect x="${a-5}" y="${y-5}" width="9" height="10" fill="${CHERRY}"/><rect x="${b-4}" y="${y-5}" width="9" height="10" fill="${CHERRY}"/>`;
const steelV = (a,b,x) => `<line x1="${x}" y1="${a}" x2="${x}" y2="${b}" stroke="${CHERRY}" stroke-width="3" stroke-dasharray="10 4"/><rect x="${x-5}" y="${a-5}" width="10" height="9" fill="${CHERRY}"/><rect x="${x-5}" y="${b-4}" width="10" height="9" fill="${CHERRY}"/>`;

const GDIST = { near:0.6, mid:1.5, far:3 };
function drawGardenPlan(){
  const VW = 620, VH = 500, W = S.gW, D = S.gD, d = GDIST[S.gDist];
  const s = Math.min((VW - 190) / (W + d), 270 / (D + d), 60), t = Math.max(6, 0.2 * s);
  const bx = VW - 60, by = VH - 40, x2 = bx - d * s, y2 = by - d * s, x1 = x2 - W * s, y1 = y2 - D * s, cx = (x1 + x2) / 2, dw = S.doorW * s, d1 = cx - dw / 2, d2 = cx + dw / 2;
  let g = `<rect x="0" y="0" width="${VW}" height="${VH}" fill="#eef3ea"/>`;
  g += `<rect x="60" y="0" width="${bx - 60}" height="70" fill="#f3f1ec"/><rect x="60" y="62" width="${bx - 60}" height="9" fill="${WALL}"/><text x="${VW/2}" y="38" text-anchor="middle" font-size="12" fill="#62615c" font-family="Manrope,sans-serif" font-weight="700" letter-spacing="2">YOUR HOUSE</text>`;
  g += `<path d="M60,70 V${by} H${bx} V70" fill="none" stroke="#4f6b47" stroke-width="2.5" stroke-dasharray="9 5"/><text x="${VW/2}" y="${by + 24}" text-anchor="middle" font-size="11" fill="#4f6b47" font-family="Manrope,sans-serif" font-weight="700" letter-spacing="2">GARDEN BOUNDARY</text>`;
  g += `<text x="${VW/2}" y="112" text-anchor="middle" font-size="11" fill="#4f6b47" font-family="Manrope,sans-serif" font-weight="700" letter-spacing="2">GARDEN</text>`;
  g += `<rect x="${x1}" y="${y1}" width="${W*s}" height="${D*s}" fill="#fbf8f2"/>`;
  g += wallH(x1, x2, y1, t, [{a:d1, b:d2}]) + `<rect x="${x1}" y="${y2-t}" width="${W*s}" height="${t}" fill="${WALL}"/><rect x="${x1}" y="${y1}" width="${t}" height="${D*s}" fill="${WALL}"/><rect x="${x2-t}" y="${y1}" width="${t}" height="${D*s}" fill="${WALL}"/>`;
  if (S.doors === "bifold"){ const n = Math.max(2, Math.round(S.doorW/0.9)); let p = ""; for (let i=0;i<=n;i++) p += `${d1 + i*dw/n},${y1 - (i%2 ? 12 : 0)} `; g += `<polyline points="${p}" fill="none" stroke="${GLASS}" stroke-width="2"/>`; }
  else if (S.doors === "sliding") g += `<rect x="${d1}" y="${y1}" width="${dw*0.55}" height="${t*0.45}" fill="#d4e6f2" stroke="${GLASS}"/><rect x="${d2-dw*0.55}" y="${y1+t*0.5}" width="${dw*0.55}" height="${t*0.45}" fill="#d4e6f2" stroke="${GLASS}"/>`;
  else { const r = dw/2; g += `<path d="M${d1},${y1} V${y1-r} A${r},${r} 0 0 1 ${cx},${y1} M${d2},${y1} V${y1-r} A${r},${r} 0 0 0 ${cx},${y1}" fill="none" stroke="${GLASS}" stroke-width="1.4"/>`; }
  const lv = lightsSel(), glass = (w, h, x) => `<rect x="${x - w*s/2}" y="${y1 + D*s*0.38 - h*s/2}" width="${w*s}" height="${h*s}" fill="#d4e6f2" fill-opacity=".6" stroke="${GLASS}" stroke-dasharray="5 3"/>`;
  if (lv.startsWith("lantern")) g += glass(Math.min(W*(lv === "lanternL" ? .6 : .42), W-.8), Math.min(D*.4, lv === "lanternL" ? 1.8 : 1.2), cx);
  else { const n = lightCount(), big = lv.startsWith("L"); for (let i=0;i<n;i++) g += glass(big ? 1.1 : .75, Math.min(big ? 1.3 : .95, D*.42), x1 + (i+1)*W*s/(n+1)); }
  g += `<text x="${cx}" y="${y1 + D*s*0.74}" text-anchor="middle" font-size="12" font-weight="800" fill="#161616" font-family="Manrope,sans-serif">NEW GARDEN ROOM</text><text x="${cx}" y="${y1 + D*s*0.74 + 15}" text-anchor="middle" font-size="11" fill="#62615c" font-family="IBM Plex Mono">${area().toFixed(1)} m² footprint</text>`;
  g += dimH(x1, x2, y1 - Math.max(34, S.doors === "french" ? dw/2 + 14 : 0), m(W)) + dimV(x1 - 34, y1, y2, m(D));
  const lab = { near:"under 1 m", mid:"1 to 2 m", far:"over 2 m" }[S.gDist];
  g += `<g stroke="${CHERRY}" stroke-width="1.4"><line x1="${x2}" y1="${(y1+y2)/2}" x2="${bx}" y2="${(y1+y2)/2}"/><line x1="${x2}" y1="${(y1+y2)/2-5}" x2="${x2}" y2="${(y1+y2)/2+5}"/><line x1="${bx}" y1="${(y1+y2)/2-5}" x2="${bx}" y2="${(y1+y2)/2+5}"/></g><text transform="translate(${bx+18},${(y1+y2)/2}) rotate(-90)" text-anchor="middle" font-size="12" font-weight="700" fill="${CHERRY}" font-family="IBM Plex Mono,monospace">${lab}</text>`;
  return `<svg viewBox="0 0 ${VW} ${VH}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Concept plan of the garden room, ${m(W)} by ${m(D)}, ${lab} from the boundary">${WM("wmP")}${g}${WMRECT("wmP")}</svg>`;
}
function drawGardenElev(){
  const VW = 620, VH = 330, W = S.gW, H = S.gHeight, flat = S.gRoof === "flat", line = "#1d1d1d", gy = 280;
  const s = Math.min((VW - 190) / W, 215 / Math.max(H, 3), 62), x0 = (VW - W*s)/2 - 10, x1 = x0 + W*s, top = gy - H*s, eave = flat ? top : gy - Math.min(2.4, H - 0.4)*s, lim = gy - 2.5*s;
  let g = `<rect x="0" y="${gy}" width="${VW}" height="${VH-gy}" fill="#eef3ea"/>`;
  g += `<rect x="${x0}" y="${eave}" width="${W*s}" height="${gy-eave}" fill="#b98f63" stroke="${line}" stroke-width="1.4"/>`;
  for (let x = x0 + 9; x < x1 - 2; x += 9) g += `<line x1="${x}" y1="${eave}" x2="${x}" y2="${gy}" stroke="#8f6a45" stroke-width=".7"/>`;
  g += flat ? `<rect x="${x0-6}" y="${top}" width="${W*s+12}" height="${0.2*s}" fill="#2b2b2b"/>` : `<polygon points="${x0-0.2*s},${eave} ${x1+0.2*s},${eave} ${(x0+x1)/2},${top}" fill="#5f5a57" stroke="${line}"/>`;
  const dw = S.doorW*s, dh = Math.min(2.05, (gy-eave)/s - 0.25)*s, o = (x0+x1)/2 - dw/2, n = S.doors === "french" ? 2 : S.doors === "sliding" ? Math.max(2, Math.round(S.doorW/2)) : Math.max(2, Math.round(S.doorW/0.9));
  g += `<rect x="${o}" y="${gy-dh}" width="${dw}" height="${dh}" fill="#d4e6f2" stroke="${line}" stroke-width="1.6"/>`;
  for (let i=1;i<n;i++) g += `<line x1="${o+i*dw/n}" y1="${gy-dh}" x2="${o+i*dw/n}" y2="${gy}" stroke="${line}" stroke-width="1.3"/>`;
  if (S.gLed) g += `<line x1="${x0+4}" y1="${eave+0.24*s}" x2="${x1-4}" y2="${eave+0.24*s}" stroke="#ffc861" stroke-width="7" stroke-opacity=".35"/><line x1="${x0+4}" y1="${eave+0.24*s}" x2="${x1-4}" y2="${eave+0.24*s}" stroke="#ffd98a" stroke-width="2.5"/>`;
  const col = S.gDist === "far" ? "#7a786f" : CHERRY;
  g += `<line x1="24" y1="${lim}" x2="${VW-24}" y2="${lim}" stroke="${col}" stroke-width="1.2" stroke-dasharray="7 4"/><text x="24" y="${lim - 6}" font-size="11" font-weight="700" fill="${col}" font-family="IBM Plex Mono,monospace">2.5 m</text>`;
  g += `<line x1="0" y1="${gy}" x2="${VW}" y2="${gy}" stroke="${line}" stroke-width="1.6"/>` + dimV(x1 + 26, top, gy, m(H)) + dimH(o, o+dw, gy + 24, "doors " + m(S.doorW));
  return `<svg viewBox="0 0 ${VW} ${VH}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Concept front elevation of the garden room, ${m(H)} high">${WM("wmE")}${g}${WMRECT("wmE")}</svg>`;
}

function drawPlan(){
  const VW = 620, VH = 640;
  const W = S.houseW, HD = S.houseD, ed = hasRear() ? S.extD : 0, sw = hasSide() ? S.sideW : 0;
  const totW = W + sw, totD = HD + ed;
  const s = Math.min((VW - 130) / totW, (VH - 130) / totD, 44), t = T * s;
  const x0 = (VW - totW * s) / 2 - 12, y0 = 46;
  const X = v => x0 + v * s, Y = v => y0 + v * s;
  const yR = Y(HD), xR = X(W);
  let g = `<rect x="0" y="0" width="${VW}" height="${VH}" fill="#eef3ea"/>`;
  /* house */
  g += `<rect x="${X(0)}" y="${Y(0)}" width="${W*s}" height="${HD*s}" fill="#f3f1ec"/>`;
  g += `<line x1="${X(0)}" y1="${Y(HD*0.48)}" x2="${xR}" y2="${Y(HD*0.48)}" stroke="#9a9892" stroke-width="2"/>`;
  g += `<line x1="${X(W*0.36)}" y1="${Y(0)}" x2="${X(W*0.36)}" y2="${Y(HD*0.48)}" stroke="#9a9892" stroke-width="2"/>`;
  for (let i=0;i<7;i++) g += `<line x1="${X(0.15)}" y1="${Y(0.6+i*0.28)}" x2="${X(W*0.36-0.1)}" y2="${Y(0.6+i*0.28)}" stroke="#bdbab2" stroke-width="1"/>`;
  g += `<text x="${X(W*0.68)}" y="${Y(HD*0.24)}" text-anchor="middle" font-size="12" fill="#62615c" font-family="Manrope,sans-serif" font-weight="600">LIVING ROOM</text>`;
  g += `<text x="${X(W*0.18)}" y="${Y(HD*0.24)+50}" text-anchor="middle" font-size="10" fill="#62615c" font-family="Manrope,sans-serif" font-weight="600">HALL / STAIRS</text>`;
  g += `<text x="${X(W/2)}" y="${Y(HD*0.74)}" text-anchor="middle" font-size="12" fill="#62615c" font-family="Manrope,sans-serif" font-weight="600">EXISTING KITCHEN</text>`;
  g += `<text x="${X(W/2)}" y="${Y(0)-31}" text-anchor="middle" font-size="11" fill="#62615c" font-family="Manrope,sans-serif" font-weight="700" letter-spacing="2">FRONT · STREET</text>`;
  /* house walls: front, left */
  g += `<rect x="${X(0)}" y="${Y(0)}" width="${W*s}" height="${t}" fill="${WALL}"/>`;
  g += `<rect x="${X(0)}" y="${Y(0)}" width="${t}" height="${HD*s}" fill="${WALL}"/>`;
  g += `<rect x="${X(W*0.12)}" y="${Y(0)}" width="${0.9*s}" height="${t}" fill="#f3f1ec" stroke="${WALL}" stroke-width=".6"/>`;

  /* extension footprints */
  const ext = [];
  if (hasRear()) ext.push({x:rx(), y:HD, w:S.extW, h:ed});
  if (hasSide()) ext.push({x:W, y:HD - S.sideD, w:sw, h:S.sideD + ed});
  ext.forEach(e => g += `<rect x="${X(e.x)}" y="${Y(e.y)}" width="${e.w*s}" height="${e.h*s}" fill="#fbf8f2"/>`);

  /* rear wall of the house (with original door + window, or a new opening) */
  const rearGaps = [], sideGaps = [];
  const origDoor = {a:X(W*0.28-0.45), b:X(W*0.28+0.45), type:"door"}, origWin = {a:X(W*0.7-0.6), b:X(W*0.7+0.6), type:"win"};
  const opening = S.existingOpening, newOpen = opening !== "keep";
  if (S.type === "side" || !newOpen) rearGaps.push(origDoor, origWin);
  else {
    const ow = (opening === "full" ? openMax() : S.openW);
    const a = opening === "full" ? X(rx() + 0.45) : X(rx() + S.extW/2 - ow/2);
    rearGaps.push({a, b:a + ow*s, type:"new"});
    [origDoor, origWin].forEach(o => { if (o.a > a + ow*s || o.b < a) rearGaps.push(o); });
  }
  g += wallH(X(0), xR, yR - t, t, rearGaps);
  rearGaps.forEach(gp => {
    if (gp.type === "door") g += `<path d="M${gp.a},${yR-t} L${gp.a},${yR-t-(gp.b-gp.a)} A${gp.b-gp.a},${gp.b-gp.a} 0 0 1 ${gp.b},${yR-t}" fill="none" stroke="${GLASS}" stroke-width="1.2"/>`;
    else if (gp.type === "win") g += `<rect x="${gp.a}" y="${yR-t}" width="${gp.b-gp.a}" height="${t}" fill="#fff" stroke="${WALL}" stroke-width=".8"/><line x1="${gp.a}" y1="${yR-t/2}" x2="${gp.b}" y2="${yR-t/2}" stroke="${GLASS}" stroke-width="1.2"/>`;
    else g += steelH(gp.a, gp.b, yR - t/2) + `<text x="${(gp.a+gp.b)/2}" y="${yR - t - 8}" text-anchor="middle" font-size="11" font-weight="700" fill="${CHERRY}" font-family="IBM Plex Mono">STEEL · ${((gp.b-gp.a)/s).toFixed(1)} m</text>`;
  });
  /* right wall of the house (opening for side extensions) */
  if (S.type === "side" && newOpen){
    const ow = opening === "full" ? openMax() : S.openW;
    const mid = HD - S.sideD/2, a = Y(mid - ow/2);
    sideGaps.push({a, b:a + ow*s});
    g += wallV(Y(0), yR, xR - t, t, sideGaps) + steelV(a, a + ow*s, xR - t/2);
    g += `<text transform="translate(${xR - t - 10},${a + ow*s/2}) rotate(-90)" text-anchor="middle" font-size="11" font-weight="700" fill="${CHERRY}" font-family="IBM Plex Mono">STEEL · ${ow.toFixed(1)} m</text>`;
  } else g += `<rect x="${xR-t}" y="${Y(0)}" width="${t}" height="${HD*s}" fill="${WALL}"/>`;

  /* extension walls */
  const dw = S.doorW * s;
  if (hasRear()){
    const xs0 = X(rx()), xe = S.type === "wrap" ? X(W + sw) : X(rx() + S.extW), ye = Y(HD + ed);
    g += `<rect x="${xs0}" y="${yR}" width="${t}" height="${ed*s}" fill="${WALL}"/>`;
    if (S.type === "rear") g += `<rect x="${xe - t}" y="${yR}" width="${t}" height="${ed*s}" fill="${WALL}"/>`;
    const cx = (xs0 + xe)/2;
    g += wallH(xs0, xe, ye - t, t, [{a:cx - dw/2, b:cx + dw/2}]);
  }
  if (hasSide()){
    const xs = X(W + sw), ys = Y(HD - S.sideD), ye = Y(HD + ed);
    g += `<rect x="${xR}" y="${ys}" width="${sw*s}" height="${t}" fill="${WALL}"/>`;
    g += `<rect x="${xs - t}" y="${ys}" width="${t}" height="${ye - ys}" fill="${WALL}"/>`;
    if (S.type === "side"){
      const cx = xR + sw*s/2;
      g += wallH(xR, xs, yR - t, t, [{a:cx - dw/2, b:cx + dw/2}]);
    }
  }
  /* garden doors symbol */
  const dFace = S.type === "side" ? {x1:xR, x2:X(W+sw), y:yR} : {x1:X(rx()), x2:S.type === "wrap" ? X(W+sw) : X(rx() + S.extW), y:Y(HD+ed)};
  const dc = (dFace.x1 + dFace.x2)/2, d1 = dc - dw/2, d2 = dc + dw/2;
  if (S.doors === "bifold"){ const leaves = Math.max(2, Math.round(S.doorW/0.9)); let pts = ""; for (let i=0;i<=leaves;i++) pts += `${d1 + i*dw/leaves},${dFace.y + (i%2 ? 12 : 0)} `; g += `<polyline points="${pts}" fill="none" stroke="${GLASS}" stroke-width="2"/>`; }
  else if (S.doors === "sliding") g += `<rect x="${d1}" y="${dFace.y - t*0.7}" width="${dw*0.55}" height="${t*0.35}" fill="#d4e6f2" stroke="${GLASS}"/><rect x="${d2 - dw*0.55}" y="${dFace.y - t*0.35}" width="${dw*0.55}" height="${t*0.35}" fill="#d4e6f2" stroke="${GLASS}"/>`;
  else { const r = dw/2; g += `<path d="M${d1},${dFace.y} L${d1},${dFace.y+r} A${r},${r} 0 0 0 ${dc},${dFace.y}" fill="none" stroke="${GLASS}" stroke-width="1.4"/><path d="M${d2},${dFace.y} L${d2},${dFace.y+r} A${r},${r} 0 0 1 ${dc},${dFace.y}" fill="none" stroke="${GLASS}" stroke-width="1.4"/>`; }
  /* roof glazing inside the main extension */
  const main = S.type === "side" ? {x:W, y:HD - S.sideD, w:sw, h:S.sideD} : {x:rx(), y:HD, w:S.type === "wrap" ? W + sw : S.extW, h:ed};
  const lv = lightsSel();
  if (S.roof === "flat" && (lv === "lantern" || lv === "lanternL")){
    const big = lv === "lanternL", lw = Math.min(main.w*(big?0.6:0.42), main.w - 0.8), lh = Math.min(main.h*(big?0.55:0.38), big?2.6:1.6);
    const lx = X(main.x + (main.w - lw)/2), ly = Y(main.y + (main.h - lh)/2);
    g += `<rect x="${lx}" y="${ly}" width="${lw*s}" height="${lh*s}" fill="#d4e6f2" fill-opacity=".6" stroke="${GLASS}" stroke-dasharray="6 3"/><line x1="${lx}" y1="${ly}" x2="${lx+lw*s}" y2="${ly+lh*s}" stroke="${GLASS}" stroke-width=".8"/><line x1="${lx+lw*s}" y1="${ly}" x2="${lx}" y2="${ly+lh*s}" stroke="${GLASS}" stroke-width=".8"/>`;
  } else {
    const n = lightCount(), large = S.roof === "leanto" && lv.startsWith("L"), rw = (large ? 1.14 : 0.78), rh = (large ? 1.4 : 0.98);
    for (let i=0;i<n;i++){
      const along = S.type === "side";
      const rx = along ? main.x + (main.w - rw)/2 : main.x + (i+1)*main.w/(n+1) - rw/2;
      const ry = along ? main.y + (i+1)*main.h/(n+1) - rh/2 : main.y + Math.max(0.35, (main.h - rh)/2 - 0.3);
      g += `<rect x="${X(rx)}" y="${Y(ry)}" width="${rw*s}" height="${rh*s}" fill="#d4e6f2" fill-opacity=".6" stroke="${GLASS}" stroke-dasharray="5 3"/>`;
    }
  }
  /* labels */
  if (S.type === "side"){
    const lx = X(main.x + main.w/2), ly = Y(main.y + main.h/2);
    g += `<g transform="translate(${lx},${ly}) rotate(-90)"><text x="0" y="-2" text-anchor="middle" font-size="12" font-weight="800" fill="#161616" font-family="Manrope,sans-serif">NEW SIDE EXTENSION${dbl() ? " · 2 STOREYS" : ""}</text><text x="0" y="13" text-anchor="middle" font-size="11" fill="#62615c" font-family="IBM Plex Mono">${area().toFixed(1)} m²</text></g>`;
  } else {
    const lx = X(main.x + main.w/2), ly = Y(main.y + main.h*0.78);
    g += `<text x="${lx}" y="${ly}" text-anchor="middle" font-size="12" font-weight="800" fill="#161616" font-family="Manrope,sans-serif">NEW ${S.type === "wrap" ? "WRAP-AROUND" : "REAR"} EXTENSION${dbl() ? " · 2 STOREYS" : ""}</text>`;
    g += `<text x="${lx}" y="${ly + 15}" text-anchor="middle" font-size="11" fill="#62615c" font-family="IBM Plex Mono">approx. ${area().toFixed(1)} m² footprint</text>`;
  }
  g += `<text x="${VW/2}" y="${VH-14}" text-anchor="middle" font-size="11" fill="#4f6b47" font-family="Manrope,sans-serif" font-weight="700" letter-spacing="2">GARDEN</text>`;
  /* dimensions */
  g += dimH(X(0), xR, Y(0) - 8, "house " + m(W));
  if (hasSide() || S.type === "rear") g += dimV(X(0) - 26, Y(0), yR, "house " + m(HD));
  if (S.type === "rear") g += dimH(X(rx()), X(rx() + S.extW), Y(HD + ed) + 30, m(S.extW) + " (300 mm in each side)");
  if (S.type === "wrap") g += dimH(X(0), X(W + sw), Y(HD + ed) + 30, m(W + sw));
  if (hasRear()) g += dimV(X(totW) + 22, yR, Y(HD + ed), m(ed));
  if (hasSide()){
    g += dimH(xR, X(W + sw), Y(HD - S.sideD) - 10, m(sw));
    g += dimV(X(totW) + (hasRear() ? 46 : 22), Y(HD - S.sideD), yR, m(S.sideD));
  }
  return `<svg viewBox="0 0 ${VW} ${VH}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Concept plan of your house and extension">${WM("wmP")}${g}${WMRECT("wmP")}</svg>`;
}

function drawElev(){
  const VW = 620, VH = 330, W = S.houseW, sw = hasSide() ? S.sideW : 0;
  const s = Math.min(30, (VW - 90) / (W + sw)), gy = 290, x0 = (VW - (W + sw)*s)/2, xR = x0 + W*s, line = "#1d1d1d";
  const eaves = gy - 5.4*s, ridge = gy - 7.9*s;
  let g = `<rect x="0" y="${gy}" width="${VW}" height="${VH-gy}" fill="#eef3ea"/>`;
  g += `<polygon points="${x0-0.25*s},${eaves} ${xR+0.25*s},${eaves} ${xR-0.9*s},${ridge} ${x0+0.9*s},${ridge}" fill="#5f5a57" stroke="${line}"/>`;
  g += `<rect x="${x0}" y="${eaves}" width="${W*s}" height="${5.4*s}" fill="#ece6dc" stroke="${line}"/>`;
  [0.27,0.73].forEach(f=>{ const wx = x0 + W*s*f - 0.6*s; g += `<rect x="${wx}" y="${gy-4.9*s}" width="${1.2*s}" height="${1.15*s}" fill="#d4e6f2" stroke="${line}"/>`; });
  const box = (bx, bw) => {
    let h = "", topY;
    if (dbl()){
      const wy = gy - 5.2*s; topY = S.roof === "flat" ? wy : wy - 1.4*s;
      if (S.roof === "flat") h += `<rect x="${bx}" y="${wy}" width="${bw}" height="${5.2*s}" fill="#f7f1e7" stroke="${line}" stroke-width="1.4"/><rect x="${bx-3}" y="${wy}" width="${bw+6}" height="${0.28*s}" fill="#2b2b2b"/>`;
      else h += `<polygon points="${bx-0.2*s},${wy} ${bx+bw+0.2*s},${wy} ${bx+bw-0.8*s},${topY} ${bx+0.8*s},${topY}" fill="#5f5a57" stroke="${line}"/><rect x="${bx}" y="${wy}" width="${bw}" height="${5.2*s}" fill="#f7f1e7" stroke="${line}" stroke-width="1.4"/>`;
      const n = Math.max(1, Math.round(bw/s/2.4));
      for (let i=0;i<n;i++){ const ww = 1.1*s, wx = bx + (i+0.5)*bw/n - ww/2; h += `<rect x="${wx}" y="${gy-4.6*s}" width="${ww}" height="${1.1*s}" fill="#d4e6f2" stroke="${line}"/>`; }
      return { h, topY };
    }
    if (S.roof === "flat"){ topY = gy - 3.0*s; h += `<rect x="${bx}" y="${topY}" width="${bw}" height="${3.0*s}" fill="#f7f1e7" stroke="${line}" stroke-width="1.4"/><rect x="${bx-3}" y="${topY}" width="${bw+6}" height="${0.28*s}" fill="#2b2b2b"/>`; }
    else { const ey = gy - 2.5*s; topY = gy - 3.6*s; h += `<rect x="${bx}" y="${ey}" width="${bw}" height="${2.5*s}" fill="#f7f1e7" stroke="${line}" stroke-width="1.4"/><rect x="${bx-0.2*s}" y="${topY}" width="${bw+0.4*s}" height="${ey-topY}" fill="#5f5a57" stroke="${line}"/>`; }
    return { h, topY };
  };
  let topY = gy;
  if (S.type === "rear"){ const b = box(x0 + rx()*s, S.extW*s); g += b.h; topY = b.topY; }
  if (S.type === "side"){ const b = box(xR, sw*s); g += b.h; topY = b.topY; }
  if (S.type === "wrap"){ const b = box(x0, (W + sw)*s); g += b.h; topY = b.topY; }
  if (S.type === "side" && S.roof === "flat") { /* side box sits beside house */ }
  const face = S.type === "side" ? {a:xR, w:sw*s} : {a:x0 + rx()*s, w:(S.type === "wrap" ? W + sw : S.extW)*s};
  const dw = S.doorW*s, o1 = face.a + face.w/2 - dw/2, dh = 2.1*s;
  g += `<rect x="${o1}" y="${gy-dh}" width="${dw}" height="${dh}" fill="#d4e6f2" stroke="${line}" stroke-width="1.4"/>`;
  const leaves = S.doors === "french" ? 2 : S.doors === "sliding" ? Math.max(2, Math.round(S.doorW/2)) : Math.max(2, Math.round(S.doorW/0.9));
  for (let i=1;i<leaves;i++) g += `<line x1="${o1+i*dw/leaves}" y1="${gy-dh}" x2="${o1+i*dw/leaves}" y2="${gy}" stroke="${line}" stroke-width="1.2"/>`;
  g += `<line x1="0" y1="${gy}" x2="${VW}" y2="${gy}" stroke="${line}" stroke-width="1.6"/>`;
  g += dimV(x0 + (W + sw)*s + 22, topY, gy, m((gy-topY)/s));
  g += dimH(o1, o1+dw, gy + 22, "doors " + m(S.doorW));
  return `<svg viewBox="0 0 ${VW} ${VH}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Concept rear elevation">${WM("wmE")}${g}${WMRECT("wmE")}</svg>`;
}

function drawLoftElev(){
  const VW = 620, VH = 330, W = S.houseW, g0 = L();
  const gy = 300, s = Math.min(34, (VW - 100) / W, (gy - 34) / (5.4 + g0.rise)), x0 = (VW - W*s)/2, xR = x0 + W*s, line = "#1d1d1d";
  const eaves = gy - 5.4*s, ridge = eaves - g0.rise*s, inset = Math.min(g0.hd, W/2) * s;
  const tl = g0.hipL ? x0 + inset*0.9 : x0, tr = g0.hipR ? xR - inset*0.9 : xR;
  let g = `<rect x="0" y="${gy}" width="${VW}" height="${VH-gy}" fill="#eef3ea"/>`;
  if (S.loftType === "hip"){
    const oL = S.houseType === "detached" ? x0 + inset*0.9 : x0, oR = S.houseType !== "terraced" ? xR - inset*0.9 : xR;
    if (oR < xR) g += `<polygon points="${oR},${ridge} ${xR},${ridge} ${xR},${eaves}" fill="${CHERRY}" fill-opacity=".18" stroke="${CHERRY}" stroke-dasharray="5 3"/>`;
    if (oL > x0) g += `<polygon points="${x0},${ridge} ${oL},${ridge} ${x0},${eaves}" fill="${CHERRY}" fill-opacity=".18" stroke="${CHERRY}" stroke-dasharray="5 3"/>`;
  }
  g += `<polygon points="${x0-0.25*s},${eaves} ${xR+0.25*s},${eaves} ${tr},${ridge} ${tl},${ridge}" fill="#5f5a57" stroke="${line}"/>`;
  g += `<rect x="${x0}" y="${eaves}" width="${W*s}" height="${5.4*s}" fill="#ece6dc" stroke="${line}"/>`;
  [0.27,0.73].forEach(f=>{ const wx = x0 + W*s*f - 0.6*s; g += `<rect x="${wx}" y="${gy-4.9*s}" width="${1.2*s}" height="${1.15*s}" fill="#d4e6f2" stroke="${line}"/><rect x="${wx}" y="${gy-2.1*s}" width="${1.2*s}" height="${1.15*s}" fill="#d4e6f2" stroke="${line}"/>`; });
  if (S.loftType === "velux"){
    const rh = (eaves-ridge)*0.38, ry = ridge + (eaves-ridge)*0.32;
    [0.3,0.7].forEach(f=>{ const vx = x0 + W*s*f - 0.39*s; g += `<rect x="${vx}" y="${ry}" width="${0.78*s}" height="${rh}" fill="#d4e6f2" stroke="${line}" stroke-width="1.4"/><line x1="${vx}" y1="${ry+rh/2}" x2="${vx+0.78*s}" y2="${ry+rh/2}" stroke="${line}" stroke-width=".7"/>`; });
    g += `<text x="${x0 + W*s/2}" y="${ridge - 8}" text-anchor="middle" font-size="11" font-weight="700" fill="${CHERRY}" font-family="IBM Plex Mono">ROOFLIGHTS IN REAR SLOPE</text>`;
  } else {
    const dw = g0.dW*s, dx = x0 + (W*s - dw)/2, top = ridge + 0.12*s, bot = eaves - 0.35*s;
    g += `<rect x="${dx}" y="${top}" width="${dw}" height="${bot-top}" fill="#3e3b39" stroke="${line}" stroke-width="1.4"/>`;
    const n = S.loftType === "small" ? 1 : Math.max(2, Math.round(g0.dW/2));
    for (let i=0;i<n;i++){ const ww = Math.min(1.2*s, dw/n - 0.4*s), wx = dx + (i+0.5)*dw/n - ww/2; g += `<rect x="${wx}" y="${top + (bot-top)*0.22}" width="${ww}" height="${(bot-top)*0.6}" fill="#d4e6f2" stroke="${line}"/>`; }
    g += dimH(dx, dx + dw, top - 10, "dormer " + m(g0.dW));
  }
  g += `<line x1="0" y1="${gy}" x2="${VW}" y2="${gy}" stroke="${line}" stroke-width="1.6"/>`;
  return `<svg viewBox="0 0 ${VW} ${VH}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Concept rear elevation of your loft conversion">${WM("wmE")}${g}${WMRECT("wmE")}</svg>`;
}
function drawLoftSection(){
  const VW = 620, VH = 640, g0 = L(), D = S.houseD;
  const s = Math.min(46, (VW - 140) / D), gy = VH - 60, x0 = (VW - D*s)/2, xB = x0 + D*s, line = "#1d1d1d";
  const eaves = gy - 5.4*s, ridge = eaves - g0.rise*s, xm = x0 + D*s/2, t = 0.3*s;
  let g = `<rect x="0" y="${gy}" width="${VW}" height="${VH-gy}" fill="#eef3ea"/>`;
  g += `<rect x="${x0}" y="${eaves}" width="${D*s}" height="${5.4*s}" fill="#f3f1ec"/>`;
  g += `<rect x="${x0}" y="${eaves}" width="${t}" height="${5.4*s}" fill="${WALL}"/><rect x="${xB-t}" y="${eaves}" width="${t}" height="${5.4*s}" fill="${WALL}"/>`;
  g += `<line x1="${x0}" y1="${gy-2.7*s}" x2="${xB}" y2="${gy-2.7*s}" stroke="${WALL}" stroke-width="3"/>`;
  g += `<text x="${xm}" y="${gy-1.2*s}" text-anchor="middle" font-size="12" fill="#62615c" font-family="Manrope,sans-serif" font-weight="600">GROUND FLOOR</text>`;
  g += `<text x="${xm}" y="${gy-3.9*s}" text-anchor="middle" font-size="12" fill="#62615c" font-family="Manrope,sans-serif" font-weight="600">FIRST FLOOR</text>`;
  const dormer = S.loftType !== "velux";
  const faceX = xB - 0.2*s - t, roofY = ridge + 0.12*s;
  let roomPts = `${x0+t},${eaves} ${xm},${ridge} `;
  roomPts += dormer ? `${xm},${roofY} ${faceX},${roofY} ${faceX},${eaves}` : `${xB-t},${eaves}`;
  g += `<polygon points="${roomPts}" fill="#fbf8f2"/>`;
  g += `<polyline points="${x0-0.3*s},${eaves+0.2*s} ${xm},${ridge-0.1*s} ${dormer ? `${xm},${roofY-0.15*s}` : `${xB+0.3*s},${eaves+0.2*s}`}" fill="none" stroke="#5f5a57" stroke-width="${0.22*s}" stroke-linejoin="round"/>`;
  if (dormer){
    g += `<line x1="${xm}" y1="${ridge}" x2="${xB+0.3*s}" y2="${eaves+0.2*s}" stroke="#9a9892" stroke-width="1.2" stroke-dasharray="6 4"/>`;
    g += `<rect x="${xm}" y="${roofY-0.25*s}" width="${faceX-xm+0.25*s}" height="${0.25*s}" fill="#5f5a57"/>`;
    g += `<rect x="${faceX}" y="${roofY-0.25*s}" width="${0.25*s}" height="${eaves-roofY+0.25*s}" fill="#5f5a57"/>`;
    g += `<rect x="${faceX}" y="${roofY + (eaves-roofY)*0.25}" width="${0.25*s}" height="${(eaves-roofY)*0.55}" fill="#d4e6f2" stroke="${GLASS}"/>`;
    g += `<text x="${faceX-8}" y="${roofY-0.25*s-6}" text-anchor="end" font-size="11" font-weight="700" fill="${CHERRY}" font-family="IBM Plex Mono">NEW DORMER</text>`;
    g += `<text x="${(xm+xB)/2}" y="${ridge+(eaves-ridge)*0.38}" text-anchor="middle" font-size="10" fill="#9a9892" font-family="IBM Plex Mono">existing roof line</text>`;
  }
  g += `<line x1="${x0+t}" y1="${eaves}" x2="${xB-t}" y2="${eaves}" stroke="${CHERRY}" stroke-width="4"/>`;
  const hh = eaves - 2.2*s, hx1 = dormer ? xm - 1.2*s : xm - 0.9*s, hx2 = dormer ? faceX - 0.1*s : xm + 0.9*s;
  if (hh > ridge + 0.1*s) g += `<line x1="${hx1}" y1="${hh}" x2="${hx2}" y2="${hh}" stroke="${TEAL}" stroke-dasharray="4 3"/><text x="${hx1+4}" y="${hh-5}" font-size="10" fill="${TEAL}" font-family="IBM Plex Mono" font-weight="600">2.2 m headroom</text>`;
  g += `<text x="${dormer ? (xm+faceX)/2 : xm}" y="${eaves-0.7*s}" text-anchor="middle" font-size="12" font-weight="800" fill="#161616" font-family="Manrope,sans-serif">NEW BEDROOM${S.ensuite ? " + EN-SUITE" : ""}</text>`;
  g += `<text x="${dormer ? (xm+faceX)/2 : xm}" y="${eaves-0.7*s+15}" text-anchor="middle" font-size="11" fill="#62615c" font-family="IBM Plex Mono">approx. ${g0.area.toFixed(0)} m² usable</text>`;
  if (!dormer) for (let i=0;i<2;i++){ const f = 0.35 + i*0.2; const px = xB - (xB-xm)*f, py = eaves - (eaves-ridge)*f; g += `<line x1="${px}" y1="${py}" x2="${px-0.55*s}" y2="${py-0.55*s*PITCH}" stroke="${GLASS}" stroke-width="5"/>`; }
  if (!dormer) g += `<text x="${(xm+xB)/2+14}" y="${ridge+(eaves-ridge)*0.34}" font-size="10" font-weight="700" fill="${CHERRY}" font-family="IBM Plex Mono">ROOFLIGHTS</text>`;
  [0.3,0.62].forEach(f=>{ const bx = x0 + D*s*f; g += `<rect x="${bx-5}" y="${eaves-3}" width="10" height="${0.3*s}" fill="${CHERRY}"/><rect x="${bx-9}" y="${eaves-3}" width="18" height="3" fill="${CHERRY}"/><rect x="${bx-9}" y="${eaves+0.3*s-5}" width="18" height="3" fill="${CHERRY}"/>`; });
  g += `<text x="${x0 + D*s*0.46}" y="${eaves+0.3*s+14}" text-anchor="middle" font-size="10" font-weight="700" fill="${CHERRY}" font-family="IBM Plex Mono">STEEL BEAMS · NEW FLOOR</text>`;
  for (let i=0;i<Number(S.frontLights);i++){ const f = 0.35 + i*0.18; const px = x0 + (xm-x0)*f, py = eaves - (eaves-ridge)*f; g += `<line x1="${px}" y1="${py}" x2="${px+0.55*s}" y2="${py-0.55*s*PITCH}" stroke="${GLASS}" stroke-width="5"/>`; }
  g += `<text x="${x0}" y="${ridge-32}" font-size="11" fill="#62615c" font-family="Manrope,sans-serif" font-weight="700" letter-spacing="2">FRONT</text><text x="${xB}" y="${ridge-32}" text-anchor="end" font-size="11" fill="#62615c" font-family="Manrope,sans-serif" font-weight="700" letter-spacing="2">REAR</text>`;
  g += dimH(x0, xB, gy + 28, "house depth " + m(D));
  g += `<line x1="0" y1="${gy}" x2="${VW}" y2="${gy}" stroke="${line}" stroke-width="1.6"/>`;
  return `<svg viewBox="0 0 ${VW} ${VH}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Concept section through your loft conversion">${WM("wmP")}${g}${WMRECT("wmP")}</svg>`;
}

/* the two pictures the calculator shows for these choices, as SVG text */
function draw(view, selections){
  S = selections;
  if (view === "plan") return isLoft() ? drawLoftSection() : isGarden() ? drawGardenPlan() : drawPlan();
  return isLoft() ? drawLoftElev() : isGarden() ? drawGardenElev() : drawElev();
}
module.exports = { draw };
