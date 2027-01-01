"""The calculator's 3D pictures as JPGs for the estimate email (Outlook can't show WebP or joined pictures).
Run again after changing assets/scenes or JOIN in assets/app.js:  python tools/build_mail_scenes.py"""
import glob, json, os, re
from PIL import Image, ImageDraw
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = R + "/assets/scenes"; O = D + "/mail"; os.makedirs(O, exist_ok=True)
J = json.loads(re.search(r"/\*JOIN\*/(.*?)/\*JOIN\*/", open(R + "/assets/app.js").read(), re.S)[1])
op = lambda n: Image.open(f"{D}/{n}.webp").convert("RGB")
def save(im, n): im.resize((1032, 580), Image.LANCZOS).save(f"{O}/{n}.jpg", quality=76, optimize=True, progressive=True)
names = [os.path.basename(f)[:-5] for f in glob.glob(D + "/*.webp")]
for n in names:
    if not n.startswith("pan-") and "old" not in n: save(op(n), n)
for n, lines in J.items():
    tops = [t for t in names if t.startswith(n + "_b") and t != n + "_b0"]
    for d in "sf":
        for t in tops:
            b, a = op(f"{n}_{d}0"), op(t); w, h = b.size; L = lines[1 if "_bp" in t else 0]
            m = Image.new("L", (w * 2, h * 2)); q = [(0, 0), (100, 0), (100, L[-1][1]), *L[::-1], (0, L[0][1])]
            ImageDraw.Draw(m).polygon([(x * w / 50, y * h / 50) for x, y in q], fill=255)
            save(Image.composite(a, b, m.resize((w, h), Image.LANCZOS)), f"{n}_{d}0-{t}")
f = glob.glob(O + "/*.jpg"); print(len(f), "pictures", sum(map(os.path.getsize, f)) // 1024, "KB")
