/* Which finished 3D picture matches the customer's choices, for the estimate email.
   The same rules as sceneNow() in assets/app.js: change both. The pictures are made by tools/build_mail_scenes.py. */
const near = v => [3, 4.5, 6].reduce((a, c) => Math.abs(c - v) < Math.abs(a - v) ? c : a);
export function sceneOf(S) {
  if (S.project === "garden") {
    const a = S.gW * S.gD, z = a < 15.5 ? "s" : a < 25 ? "m" : "l";
    return { file: `G_${z}_${S.gRoof}${S.gLed ? "_led" : ""}`, name: "garden room" };
  }
  if (S.project === "loft") return { file: { small: "L_small", dormer: "L_dormer", hip: "L_dormer", velux: "L_velux" }[S.loftType], name: "loft conversion" };
  const d = { bifold: "b", sliding: "s", french: "f" }[S.doors], two = String(S.storeys) === "2";
  if (two && S.type === "rear") return { file: `T${S.extD < 3.75 ? 3 : 4.5}_${d}`, name: "two-storey rear extension" };
  const n = { rear: "", side: "S", wrap: "W" }[S.type] + (S.type === "side" ? 4.5 : near(S.extD));
  const r = S.roof === "leanto" ? "p" + S.pitchLights.replace("L", "") : S.flatLights.startsWith("lantern") ? "L" : S.flatLights;
  return { file: d === "b" || r === "0" ? `${n}_${d}${r}` : `${n}_${d}0-${n}_b${r}`, name: { rear: "rear extension", side: "side extension", wrap: "wrap-around extension" }[S.type] + (two ? " (one storey shown)" : "") };
}
