import sys, re; sys.path.insert(0, "tools")
from lib import *
import glob
# 1 homepage project strip: alt text, new case study URLs, Metford badge
h = rd("index.html")
h = re.sub(r'<section class="band tight pstrip" aria-label="Case studies">.*?</div></section>\n', pcards(list(PROJECTS)).replace('aria-label="Our work"', 'aria-label="Case studies"'), h, count=1, flags=re.S)
wr("index.html", h)
# 2 recent-work strips on service pages, before the reviews band
for page, ids in {"extensions/index.html": ["falcondale-road", "brislington", "metford-place", "beverley-gardens"],
                  "refurbishments/index.html": ["beverley-gardens", "metford-place", "falcondale-road"],
                  "planning-design/index.html": ["falcondale-road", "brislington", "metford-place", "beverley-gardens"]}.items():
    s = rd(page)
    if 'class="band tight pstrip"' in s: continue
    anchor = re.search(r'<section class="band (alt )?reviews"|<section class="band alt"><div class="in faq">|<section class="cta">', s)
    s = s[:anchor.start()] + pcards(ids, "Recent work") + "\n" + s[anchor.start():]
    wr(page, s)
# 3 link type headings to the new pages
links = {"extensions/index.html": [("<h3>Rear extensions</h3>", '<h3><a href="/extensions/rear/">Rear extensions</a></h3>'), ("<h3>Side extensions</h3>", '<h3>Side extensions</h3>'),
          ("<h3>Wrap-around extensions</h3>", '<h3><a href="/extensions/wraparound/">Wrap-around extensions</a></h3>'), ("<h3>Two-storey extensions</h3>", '<h3><a href="/extensions/double-storey/">Two-storey extensions</a></h3>')],
         "loft-conversions/index.html": [("<h3>Rear dormer</h3>", '<h3><a href="/loft-conversions/dormer/">Rear dormer</a></h3>'), ("<h3>Hip-to-gable</h3>", '<h3><a href="/loft-conversions/hip-to-gable/">Hip-to-gable</a></h3>'), ("<h3>Rooflight loft</h3>", '<h3><a href="/loft-conversions/rooflight/">Rooflight loft</a></h3>')]}
for page, reps in links.items():
    s = rd(page)
    for a, b in reps: s = s.replace(a, b, 1)
    wr(page, s)
e = rd("extensions/index.html")
if "/extensions/side-return/" not in e:
    e = e.replace("Single-storey side extensions can often be built under permitted development if they are no wider than half the original house.</p>",
                  'Single-storey side extensions can often be built under permitted development if they are no wider than half the original house. On Victorian terraces the same idea is a <a href="/extensions/side-return/">side return extension</a>.</p>', 1)
    wr("extensions/index.html", e)
l = rd("loft-conversions/index.html")
if "/loft-conversions/mansard/" not in l:
    l = l.replace('<h2>What every loft conversion includes</h2>', '<p>On terraces where a dormer will not get planning, a <a href="/loft-conversions/mansard/">mansard loft conversion</a> can give even more space.</p>\n  <h2>What every loft conversion includes</h2>', 1)
    wr("loft-conversions/index.html", l)
# 4 footer: garage conversions link on every page
for f in glob.glob(f"{ROOT}/**/index.html", recursive=True) + [f"{ROOT}/404.html"]:
    s = open(f, encoding="utf8").read()
    if '<a href="/building-methods/">Building methods</a>' in s and 'flinks' in s and '/garage-conversions/">Garage' not in s:
        s = s.replace('<a href="/refurbishments/">Refurbs</a><a href="/developers/">Developers</a><a href="/projects/">Projects</a><a href="/contact/">Contact</a><a href="/about/">About</a>',
                      '<a href="/refurbishments/">Refurbs</a><a href="/garage-conversions/">Garage conversions</a><a href="/developers/">Developers</a><a href="/projects/">Projects</a><a href="/contact/">Contact</a><a href="/about/">About</a>', 1)
        open(f, "w", encoding="utf8").write(s)
# 5 sitemap with every page and lastmod
import os, subprocess
pages = sorted(p[len(ROOT)+1:] for p in glob.glob(f"{ROOT}/**/index.html", recursive=True) if "/owner" not in p)
urls = []
for p in pages:
    loc = "/" + p[:-len("index.html")]
    if loc.startswith("/tools"): continue
    urls.append(f"  <url><loc>{SITE}{loc}</loc><lastmod>2026-12-15</lastmod></url>")
wr("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "\n".join(urls) + "\n</urlset>\n")
print("\n".join(urls))
