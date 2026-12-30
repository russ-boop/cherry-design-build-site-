"""30 Dec 2026: helps Google find and understand every page. Safe to run twice. Run from the repo root.
  1. /areas/ index page, and "Areas" in each area page's breadcrumb
  2. "other types" links between the extension pages and between the loft pages
  3. "All areas" link in every footer
  4. homepage title says "builders", the word people search for
  5. sitemap: /areas/ added, dates moved on for pages changed here"""
import glob, re, sys
sys.path.insert(0, "tools")
from page_shell import page, BASE
TODAY = "2026-12-30"

body = '''  <p>We are based in north Bristol and work across the city and South Gloucestershire. Streets a mile apart can have different house types and planning rules, so these pages cover what we look at first in each area.</p>
  <h2><a href="/areas/westbury-on-trym/">Westbury-on-Trym</a></h2>
  <p>Home to two of our finished jobs, Falcondale Road and Beverley Gardens. The old village centre is a conservation area.</p>
  <h2><a href="/areas/henleaze/">Henleaze</a></h2>
  <p>Mostly 1920s and 1930s semis with hipped roofs and space at the side, which leaves three ways to extend.</p>
  <h2><a href="/areas/redland/">Redland</a></h2>
  <p>Deep Victorian houses in Pennant stone, and our 7 m rear extension at Metford Place.</p>
  <h2><a href="/areas/bishopston/">Bishopston</a></h2>
  <p>Terraces with a narrow strip beside the kitchen, party walls on both sides and tight access.</p>
  <h2><a href="/areas/horfield/">Horfield</a></h2>
  <p>Older terraces, 1930s semis and former council houses, and what to check on each.</p>
  <h2><a href="/areas/staple-hill/">Staple Hill</a></h2>
  <p>South Gloucestershire Council, not Bristol, and old coal workings to look up before you dig.</p>
  <h2>Somewhere else in Bristol?</h2>
  <p>We also take on work in Stoke Bishop, Southmead, Brentry, Henbury, Lockleaze, Filton, Fishponds, Brislington, Bedminster, Knowle and Keynsham. See <a href="/projects/">our projects</a>, or <a href="/contact/">tell us your postcode</a> and what you want to build.</p>'''
page("/areas/", "Builders Across Bristol: Areas We Cover | Cherry Design & Build",
     "Extensions and loft conversions across Bristol and South Gloucestershire: house types, planning rules and our own jobs in each area we cover.",
     [("Areas", "/areas/")], "Areas", "Where we build in Bristol", "House types, planning rules and our own jobs, area by area.",
     body, [], "/assets/projects/falcondale-road/after-dusk.jpg?v=20261202")

def save(f, n):
    if n != open(f).read(): open(f, "w").write(n); print("ok", f)

for f in glob.glob("areas/*/index.html"):
    s = open(f).read()
    s = s.replace('<a href="/">Home</a> <span>/</span> <span aria-current', '<a href="/">Home</a> <span>/</span> <a href="/areas/">Areas</a> <span>/</span> <span aria-current', 1)
    s = re.sub(r'\{"@type": "ListItem", "position": 2, "name": "(?!Areas)([^"]+)"', '{"@type": "ListItem", "position": 2, "name": "Areas", "item": "' + BASE + r'/areas/"}, {"@type": "ListItem", "position": 3, "name": "\1"', s, count=1)
    save(f, s)

SETS = {
 "extensions": ("Other types of extension", [("rear", "Rear extensions", "the simplest way to a bigger kitchen"), ("side-return", "Side return extensions", "for terraces with a strip beside the kitchen"),
   ("wraparound", "Wrap-around extensions", "side and rear joined in one room"), ("double-storey", "Two-storey extensions", "a bedroom above as well as space below")]),
 "loft-conversions": ("Other types of loft conversion", [("dormer", "Dormer loft conversions", "full standing height at the back"), ("hip-to-gable", "Hip-to-gable loft conversions", "for semis with a sloping side roof"),
   ("mansard", "Mansard loft conversions", "the most space, and needs planning"), ("rooflight", "Rooflight loft conversions", "no change to the roof shape")])}
for top, (h, items) in SETS.items():
    for slug, *_ in items:
        f = f"{top}/{slug}/index.html"; s = open(f).read()
        if "<!-- other types -->" in s: continue
        block = f"<!-- other types -->\n<h2>{h}</h2>\n<ul>" + "".join(f'<li><a href="/{top}/{u}/">{n}</a>: {d}</li>' for u, n, d in items if u != slug) + "</ul>\n"
        i = s.index("</div></section>", s.index('class="in prose"'))
        save(f, s[:i] + block + s[i:])

for f in glob.glob("**/*.html", recursive=True):
    if f.startswith("node_modules"): continue
    s = open(f).read()
    if '<a href="/areas/">All areas</a>' not in s:
        save(f, s.replace('<a href="/areas/staple-hill/">Staple Hill</a></nav>', '<a href="/areas/staple-hill/">Staple Hill</a><a href="/areas/">All areas</a></nav>', 1))

s = open("index.html").read()
save("index.html", s.replace("Extensions, Lofts &amp; Planning in Bristol | Cherry Design &amp; Build", "Extension &amp; Loft Builders in Bristol | Cherry Design &amp; Build"))

s = open("sitemap.xml").read()
if "/areas/</loc>" not in s: s = s.replace("</urlset>", f"  <url><loc>{BASE}/areas/</loc><lastmod>{TODAY}</lastmod></url>\n</urlset>")
for u in ["/"] + [f"/{t}/{i[0]}/" for t, (_, it) in SETS.items() for i in it] + ["/" + f[:-10] for f in glob.glob("areas/*/index.html")]:
    s = re.sub(rf"({re.escape(BASE + u)}</loc><lastmod>)[^<]*", rf"\g<1>{TODAY}", s)
save("sitemap.xml", s)
