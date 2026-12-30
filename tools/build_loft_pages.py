"""Builds the loft cost guide and the Wades Road loft case study, and links them from the rest of the site.
Run from the repo root (needs node: the example prices come from server/pricing.js, so re-run this whenever server/prices.js changes),
then: python3 tools/add_media_band.py guides/loft-conversion-cost-bristol
Case study facts come from the job file (building control reports, steel order, change register), checked 30 Dec 2026."""
import json, re, subprocess
from page_shell import page, BASE
TODAY = "2026-12-30"

# ---------- example prices, straight from the calculator ----------
JS = """const {estimate}=require('./server/pricing.js'),P=require('./server/prices.js');
const e=(loftType,houseType,houseW,ensuite)=>estimate({project:'loft',loftType,houseType,houseW,houseD:8,dormerW:2.5,ensuite,frontLights:'2',access:'normal'},P);
const o={};for(const [k,h,w] of [['velux','semi',6],['small','semi',6],['dormer','terraced',5],['hip','semi',6]])o[k]=[e(k,h,w,false),e(k,h,w,true)].map(r=>({low:r.low,high:r.high,area:Math.round(r.area)}));
o.fees=P.feeDesign+P.feeEngineer+P.feeBC;console.log(JSON.stringify(o))"""
X = json.loads(subprocess.check_output(["node", "-e", JS]))
rng = lambda r: f'£{r["low"]:,} to £{r["high"]:,}'
ens = lambda k: rng(X[k][1])
row = lambda k, name, house: f'<tr><td>{name}<br><small>{house}, about {X[k][0]["area"]} m² of new floor</small></td><td>{rng(X[k][0])}</td><td>{ens(k)}</td></tr>'

def org(t, d, p, im): return {"@type": "Article", "headline": t, "description": d, "image": BASE + im, "datePublished": TODAY, "dateModified": TODAY, "author": {"@id": BASE + "/#business"}, "publisher": {"@id": BASE + "/#business"}, "mainEntityOfPage": BASE + p}

# ---------- 1. cost guide ----------
p = "/guides/loft-conversion-cost-bristol/"
d = f'What a loft conversion costs in Bristol by type: guide prices for the basic build from our own calculator, what is left out, and what pushes the price up.'
im = "/assets/projects/wades-road/illustration.jpg?v=20261230"
CTA = '<a class="btn" href="/#price-loft">Price my loft</a><a class="btn ghost" href="/contact/">Book a free call</a>'
page(p, "Loft Conversion Cost in Bristol | Cherry Design & Build", d, [("Guides", "/guides/"), ("Loft conversion cost in Bristol", p)], "Guide · Costs", "How much does a loft conversion cost in Bristol?",
 f'As a guide, the basic build is {rng(X["dormer"][0])} for a full rear dormer on a terrace, and {rng(X["hip"][0])} for a hip-to-gable with a dormer on a semi. Kitchens, tiles, flooring and decoration are extra.',
 f'''  <h2>Guide prices by type of loft</h2>
  <div class="tablewrap"><table class="utable" style="max-width:none"><thead><tr><th>Type of loft and example house</th><th>Basic build</th><th>With an en-suite</th></tr></thead><tbody>
  {row("velux", '<a href="/loft-conversions/rooflight/">Rooflights only</a>', "Semi, 6 m wide")}
  {row("small", "Small dormer", "Semi, 6 m wide")}
  {row("dormer", '<a href="/loft-conversions/dormer/">Full rear dormer</a>', "Terrace, 5 m wide")}
  {row("hip", '<a href="/loft-conversions/hip-to-gable/">Hip-to-gable and rear dormer</a>', "Semi, 6 m wide")}
  </tbody></table></div>
  <p>Guide price for the basic build, + VAT if applicable. Full quote after a site survey.</p>
  <p>These come from the same calculator as the one on our homepage. Each example is a house 8 m from front to back, with two rooflights on the front slope and normal access. Yours will differ, so put your own measurements in.</p>
  <p class="center"><a class="btn" href="/#price-loft">Price my loft</a></p>

  <h2>What the basic build covers</h2>
  <ul>
    <li>The new roof structure, floor joists and steel beams</li>
    <li>The staircase, insulation and fire protection to the escape route</li>
    <li>Drawings, structural engineer and building control, which come to about £{X["fees"]:,} of the price</li>
    <li>Managing the site</li>
  </ul>

  <h2>What it leaves out</h2>
  <p>Tiles, flooring, underfloor heating and decoration, plus extra work for difficult access. A finished loft costs more than the figures above, and the finish you choose decides how much more. Allow for it from the start, because it is the part people forget.</p>

  <h2>What pushes the price up</h2>
  <ul>
    <li><b>The shape of the roof.</b> A roof that slopes in at the side has to be squared off before there is room for a proper bedroom. That is why a hip-to-gable costs the most in the table.</li>
    <li><b>A bathroom.</b> An en-suite adds roughly £5,000 to £6,000 before tiles. It costs less when it sits above the bathroom you already have, because the pipes are close.</li>
    <li><b>Old alterations.</b> If someone took out a chimney breast downstairs, the stack above may need its own steel. We found that on our <a href="/projects/wades-road/">Wades Road loft in Filton</a>.</li>
    <li><b>Access.</b> Steel lifted in by crane takes a morning. Steel carried through a terrace takes longer and needs more people.</li>
    <li><b>Planning.</b> Most rear dormers don't need an application. Conservation areas do, and so does anything over 40 m³ of new roof space on a terrace or 50 m³ on a semi or detached house. A big hip-to-gable with a full dormer can pass 50 m³, so check before you fall in love with a drawing.</li>
  </ul>

  <h2>Ways to keep it down</h2>
  <ul>
    <li><b>Settle the layout early.</b> Moving a wall on a drawing is cheap. Moving it once the pipes are in isn't.</li>
    <li><b>Check your head height first.</b> You want about 2.2 m from the top of the ceiling joists to the underside of the ridge. If it is there already, rooflights alone might do.</li>
    <li><b>Keep the bathroom simple,</b> and put it over the existing one if you can.</li>
    <li><b>Compare like with like.</b> Ask every builder whether the stairs, scaffolding, steel, building control and VAT are in the quote. The lowest figure is often the one with the most missing.</li>
  </ul>

  <h2>Next step</h2>
  <p>Put your measurements in and you will see a price and a planning check on screen. If you aren't sure a loft is right for the house, read <a href="/guides/loft-conversion-or-extension/">loft conversion or extension</a>, or see <a href="/real-cost-of-building/">what really affects the cost of building work</a>.</p>
  <p class="center"><a class="btn" href="/#price-loft">Price my loft</a></p>''',
 [("How much is a loft conversion on a 1930s semi in Bristol?", f'Most have a hipped roof, so the usual choice is a hip-to-gable with a rear dormer. On a house 6 m wide and 8 m deep, our guide price for the basic build is {rng(X["hip"][0])}, or {ens("hip")} with an en-suite. Add VAT if applicable.'),
  ("What is the cheapest type of loft conversion?", f'Rooflights only, because the roof keeps its shape. Our guide price for the basic build is {rng(X["velux"][0])} on a 6 m wide semi. It only works if the loft is already high enough to stand in.'),
  ("Is the staircase included?", "Yes. The stairs, steel beams, new floor, insulation, fire protection and building control are part of the basic build."),
  ("Is this a quote?", "No, it is a guide. We give you a written quote after a site survey, once we have seen the roof, the stairs and the access.")],
 im, ctas=CTA, nodes=[org("How much does a loft conversion cost in Bristol?", d, p, im)])

# ---------- 2. Wades Road case study ----------
p = "/projects/wades-road/"
d = "A hip-to-gable loft conversion with a rear dormer on Wades Road, Filton: a new bedroom and en-suite, the steelwork, and a chimney that needed its own support."
body = '''  <article class="project" id="wades-road">
    <div class="pj-head">
      <p class="sub">The side of the roof sloped in, so there was no room up there for a proper bedroom. We squared it off into a gable, built a dormer across the back and turned the loft into a bedroom with an en-suite.</p>
      <ul class="pj-facts">
        <li><b>Project</b><span>Hip-to-gable loft with rear dormer</span></li>
        <li><b>Where</b><span>Filton, BS34</span></li>
        <li><b>Inside</b><span>Bedroom and en-suite</span></li>
        <li><b>Roof space added</b><span>About 31 m³</span></li>
        <li><b>Signed off</b><span>Final certificate, October 2026</span></li>
      </ul>
    </div>
    <figure class="pj-fig pj-wide"><img src="/assets/projects/wades-road/illustration.jpg?v=20261230" alt="3D illustration of a semi-detached house with a rear dormer loft conversion" width="1280" height="720"><figcaption>3D illustration of this type of loft, not the house itself. Photos of the finished job are on their way.</figcaption></figure>
    <!-- PHOTOS: when Russ sends them (no house numbers showing), save each as NAME.jpg (1600 wide) and NAME-sm.jpg (800x600) in
         assets/projects/wades-road/, swap them in here using the pj-ba and pj-gal blocks from projects/brislington/index.html, and drop the
         illustration. Wanted: before-rear, after-rear (same spot), during-steel, during-dormer, after-bedroom, after-ensuite.
         Then change the card on /projects/ and its "3D illustration" badge. -->
    <div class="prose" style="margin:32px auto 0">
      <h2>A chimney with nothing under it</h2>
      <p>The chimney breast had been taken out downstairs years before, and the stack above had been left without proper support. You can't rebuild a roof around that. The new steelwork carries the stack as well as the loft, with a steel plate under the masonry.</p>
      <h2>Measured before it was cut</h2>
      <p>The loft hangs off two 5.5 m floor beams and a 5.2 m ridge beam on steel posts. We measured the lengths and bolt positions on site before the steel was made, because a beam that turns up 20 mm too long is no use to anyone. It arrived in March 2026 with a crane to lift it off the lorry.</p>
      <h2>The layout changed, and that was fine</h2>
      <p>The first drawings had a bedroom, a bathroom and a study. Before work started that became two rooms and no bathroom. Then the roof was up, the rooms could be measured for real, and one bigger bedroom with an en-suite made more sense. So that is what we built.</p>
      <h2>Next door and building control</h2>
      <p>The steels sit partly in the shared wall, so the party wall notice was served and agreed before they went in. Building control inspected the structure, the insulation and the finished loft, and issued the final certificate in October 2026. Keep that certificate safe if you ever do this yourself, because a buyer's solicitor will ask for it.</p>
      <h2>Thinking about the same thing?</h2>
      <p>This roof shape is all over Filton, <a href="/areas/horfield/">Horfield</a> and <a href="/areas/henleaze/">Henleaze</a>. Read how a <a href="/loft-conversions/hip-to-gable/">hip-to-gable loft</a> works, or see <a href="/guides/loft-conversion-cost-bristol/">what a loft conversion costs in Bristol</a>.</p>
      <p class="center"><a class="btn" href="/#price-loft">Price my loft</a></p>
    </div>
  </article>'''
page(p, "Hip-to-Gable Loft Conversion, Filton | Cherry Design & Build", d, [("Projects", "/projects/"), ("Wades Road", p)], "Filton · BS34", "Wades Road: hip-to-gable loft with a rear dormer",
 "A new bedroom and en-suite in the roof, signed off by building control in October 2026.", body, [], im,
 ctas='<a class="btn" href="/contact/">Book a free call</a><a class="btn ghost" href="/loft-conversions/hip-to-gable/">How this loft works</a>')
f = p.strip("/") + "/index.html"; s = open(f).read()
open(f, "w").write(s.replace('<section class="band"><div class="in prose">\n  <article', '<section class="band"><div class="in">\n  <article', 1))

# ---------- 3. links from other pages (safe to run twice) ----------
def edit(f, pairs):
    s = open(f).read()
    for old, new in pairs:
        if new in s: continue
        assert old in s, (f, old[:60])
        s = s.replace(old, new, 1)
    open(f, "w").write(s)
OCT = ("with a completion certificate in November 2026", "with a final certificate in October 2026")
HIP = ("Our most recent loft was a hip-to-gable with a rear dormer at Wades Road, signed", 'Our most recent loft was a hip-to-gable with a rear dormer at <a href="/projects/wades-road/">Wades Road in Filton</a>, signed')
HOR = ("with a rear dormer at Wades Road in Filton, a few", 'with a rear dormer at <a href="/projects/wades-road/">Wades Road in Filton</a>, a few')
edit("loft-conversions/hip-to-gable/index.html", [OCT, HIP]); edit("tools/build_services.py", [OCT, HIP])
edit("areas/horfield/index.html", [OCT, HOR]); edit("tools/build_local_pages.py", [OCT, HOR])
COST = '<h2>What does a loft conversion cost?</h2>\n  <p>It depends mostly on the shape of your roof. See our <a href="/guides/loft-conversion-cost-bristol/">guide prices for each type of loft in Bristol</a>, or how we did <a href="/projects/wades-road/">a hip-to-gable loft in Filton</a>.</p>\n  '
edit("loft-conversions/index.html", [("<h2>Do you need planning permission for a loft conversion?</h2>", COST + "<h2>Do you need planning permission for a loft conversion?</h2>")])
for t in ("dormer", "rooflight", "mansard", "hip-to-gable"):
    edit(f"loft-conversions/{t}/index.html", [("<!-- other types -->", '<p>See <a href="/guides/loft-conversion-cost-bristol/">what a loft conversion costs in Bristol</a>, type by type.</p>\n<!-- other types -->')])
GL = '<h2><a href="/guides/loft-conversion-cost-bristol/">What does a loft conversion cost?</a></h2>\n  <p>Guide prices for each type of loft in Bristol, and what they leave out.</p>\n  '
edit("guides/index.html", [('<h2><a href="/guides/loft-conversion-or-extension/">', GL + '<h2><a href="/guides/loft-conversion-or-extension/">')])
edit("guides/loft-conversion-or-extension/index.html", [("so you can try each one with your own measurements and compare.</p>", 'so you can try each one with your own measurements and compare. We also have <a href="/guides/loft-conversion-cost-bristol/">guide prices for lofts</a>.</p>')])
CARD = '    <a class="pcard" href="/projects/wades-road/"><img src="/assets/projects/wades-road/illustration-sm.jpg?v=20261230" alt="3D illustration of a semi-detached house with a rear dormer loft conversion" width="800" height="600" loading="lazy"><i>3D illustration</i><span><b>Wades Road</b>Hip-to-gable loft · Filton</span></a>\n'
edit("projects/index.html", [("  </div>\n</div></section>\n\n<section class=\"band\"><div class=\"in prose\">\n  <h2>Case studies</h2>", CARD + "  </div>\n</div></section>\n\n<section class=\"band\"><div class=\"in prose\">\n  <h2>Case studies</h2>"),
  ("  <p>Every job is designed", '  <p><a href="/projects/wades-road/"><b>Wades Road</b></a>: hip-to-gable loft with a rear dormer, Filton.</p>\n  <p>Every job is designed')])
s = open("sitemap.xml").read()
for u in ("/projects/wades-road/", "/guides/loft-conversion-cost-bristol/"):
    if u + "</loc>" not in s: s = s.replace("</urlset>", f"  <url><loc>{BASE}{u}</loc><lastmod>{TODAY}</lastmod></url>\n</urlset>")
for u in ("/projects/", "/guides/", "/loft-conversions/", "/loft-conversions/hip-to-gable/", "/loft-conversions/dormer/", "/loft-conversions/rooflight/", "/loft-conversions/mansard/", "/areas/horfield/", "/guides/loft-conversion-or-extension/"):
    s = re.sub(rf"({re.escape(BASE + u)}</loc><lastmod>)[^<]*", rf"\g<1>{TODAY}", s)
open("sitemap.xml", "w").write(s)
