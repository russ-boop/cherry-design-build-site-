"""Makes server/drawings.js (the calculator's drawing code, copied from assets/app.js) and
server/glyphs.js (letter shapes for writing on the pictures). worker/drawing.js turns them into the
PNG pictures in the estimate email.

Run it again after changing a draw... function in assets/app.js:
    pip install fonttools brotli && python3 tools/build_email_drawings.py"""
import json, os, re
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
src = open(os.path.join(ROOT, "assets/app.js"), encoding="utf8").read()

def between(a, b):
    i = src.index(a); return src[i:src.index(b, i)]

parts = [
    between("const isLoft = ", "const $ ="),
    between("const GAP = ", "const S = {").split(";")[0] + ";\n",
    re.search(r"^const m = .*$", src, re.M)[0] + "\n",
    between("const doorFace = ", "function applyRules"),
    between("function area(){", "/* ---------- loft geometry"),
    between("const PITCH = ", "const LOFT_NAME"),
    between("const WM = ", "/* ---------- garden room ----------"),
    between("const GDIST = ", "const TYPE_NAME"),
]
names = "drawPlan drawElev drawLoftElev drawLoftSection drawGardenPlan drawGardenElev"
out = ("/* MADE BY tools/build_email_drawings.py from assets/app.js. Don't edit: change app.js and run the tool again. */\n"
       "let S = {};\n" + "".join(parts) +
       "/* the two pictures the calculator shows for these choices, as SVG text */\n"
       "function draw(view, selections){\n  S = selections;\n"
       "  if (view === \"plan\") return isLoft() ? drawLoftSection() : isGarden() ? drawGardenPlan() : drawPlan();\n"
       "  return isLoft() ? drawLoftElev() : isGarden() ? drawGardenElev() : drawElev();\n}\nmodule.exports = { draw };\n")
assert all(f"function {n}(" in out for n in names.split())
assert "document" not in out and "$(" not in out
open(os.path.join(ROOT, "server/drawings.js"), "w", encoding="utf8").write(out)

CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,·&+/()²³-"
used = set("".join(re.findall(r"<text[^>]*>(.*?)</text>", out)))
def outline(path):
    f = TTFont(path); g, cmap, u = f.getGlyphSet(), f.getBestCmap(), f["head"].unitsPerEm; res = {}
    for ch in CHARS:
        if ord(ch) not in cmap: raise SystemExit(f"{path} has no {ch}")
        pen = DecomposingRecordingPen(g); g[cmap[ord(ch)]].draw(pen); cs, p = [], []
        for op, a in pen.value:
            if op == "moveTo": p = [a[0]]
            elif op == "lineTo": p.append(a[0])
            elif op == "qCurveTo":
                pts = list(a)
                for i in range(len(pts) - 1):
                    c = pts[i]; e = pts[i + 1] if i == len(pts) - 2 else ((c[0] + pts[i + 1][0]) / 2, (c[1] + pts[i + 1][1]) / 2)
                    s = p[-1]; p += [tuple((1-t)**2*s[k] + 2*t*(1-t)*c[k] + t*t*e[k] for k in (0, 1)) for t in (1/3, 2/3, 1)]
            elif op == "curveTo":
                s, (c, d, e) = p[-1], a
                p += [tuple((1-t)**3*s[k] + 3*t*(1-t)**2*c[k] + 3*t*t*(1-t)*d[k] + t**3*e[k] for k in (0, 1)) for t in (.25, .5, .75, 1)]
            elif op in ("closePath", "endPath"): cs.append([round(v * 1000 / u) for q in p for v in q])
        res[ch] = [round(g[cmap[ord(ch)]].width * 1000 / u), cs]
    return res
F = os.path.join(ROOT, "assets/fonts/")
fonts = {"sans": outline(F + "manrope-latin-700-normal.woff2"), "mono": outline(F + "ibm-plex-mono-latin-600-normal.woff2")}
open(os.path.join(ROOT, "server/glyphs.js"), "w", encoding="utf8").write(
    "/* MADE BY tools/build_email_drawings.py: letter outlines from the site's own fonts (Manrope, IBM Plex Mono). [width, outlines], 1000 units = 1em */\n"
    "module.exports = " + json.dumps(fonts, ensure_ascii=False, separators=(",", ":")) + ";\n")
print("drawings.js", len(out), "glyphs.js", os.path.getsize(os.path.join(ROOT, "server/glyphs.js")))
