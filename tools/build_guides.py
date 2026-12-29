"""Builds the guides index and three homeowner guides. Run from the repo root, then tools/add_media_band.py <page>.
Facts checked 28 Dec 2026 (GOV.UK, Planning Portal, bristol.gov.uk). Weeks on site match the service pages: change both together."""
from page_shell import page, PRICE_FIRST, BASE
IMG = "/assets/projects"
G = ("Guides", "/guides/")
def article(title, desc, path, img): return {"@type": "Article", "headline": title, "description": desc, "image": BASE + img, "datePublished": "2026-12-28", "dateModified": "2026-12-28", "author": {"@id": BASE + "/#business"}, "publisher": {"@id": BASE + "/#business"}, "mainEntityOfPage": BASE + path}
def tbl(head, rows, wide=True):
    st = ' style="max-width:none"' if wide else ""
    return f'<div class="tablewrap"><table class="utable"{st}><thead><tr>' + "".join(f"<th>{h}</th>" for h in head) + "</tr></thead><tbody>" + "".join("<tr>" + "".join(f"<td>{c}</td>" for c in r) + "</tr>" for r in rows) + "</tbody></table></div>"
def card(href, img, alt, b, line): return f'<a class="pcard" href="{href}"><img src="{IMG}/{img}-sm.jpg?v=20261204" alt="{alt}" width="800" height="600" loading="lazy"><span><b>{b}</b>{line}</span></a>'
end = lambda txt: f'<p>{txt}</p>\n  <p class="center"><a class="btn" href="/#price">Get an instant price</a></p>'
src = lambda items: '<h2>Where we checked</h2>\n  <p>Rules checked on 28 December 2026: ' + ", ".join(f'<a href="{u}" target="_blank" rel="noopener">{n}</a>' for n, u in items) + ". Weeks on site are our own usual ranges, not a promise for your job.</p>"
PW = ("party wall notices (GOV.UK)", "https://www.gov.uk/party-walls-building-works/when-how-tell-them")
TG = ("permitted development technical guidance (GOV.UK)", "https://www.gov.uk/government/publications/permitted-development-rights-for-householders-technical-guidance/permitted-development-rights-for-householders-technical-guidance")
LOFT = ("loft conversions (Planning Portal)", "https://www.planningportal.co.uk/permission/common-projects/loft-conversion/planning-permission")

# ---------- 1. How long ----------
p, t, d, im = "/guides/how-long-does-an-extension-take/", "How Long Does an Extension Take? | Cherry Design & Build", "How long an extension takes in Bristol, from first drawing to finished room: planning, party wall notices, building control and the weeks on site.", f"{IMG}/metford-place/during-roof.jpg?v=20261204"
page(p, t, d, [G, ("How long does an extension take?", p)], "Guide · Timings", "How long does an extension take in Bristol?",
 "About 3 to 5 months from first drawing to finished room for a single-storey extension that doesn't need planning permission, and about 6 to 8 months if it does. Two storeys is nearer 7 to 10.",
 f'''  <h2>The short version</h2>
  <p>Most people ask how long the building work takes. For a single-storey rear extension that is usually 10 to 14 weeks. The part that surprises them is everything before it: drawings, approvals and neighbours can take as long as the build.</p>
  {tbl(["Type of extension", "Before we start", "On site"], [
   ['<a href="/extensions/side-return/">Side return</a>', "6 to 12 weeks", "8 to 12 weeks"],
   ['<a href="/extensions/rear/">Single-storey rear</a>', "4 to 8 weeks without planning, about 3 months or more with it", "10 to 14 weeks"],
   ['<a href="/extensions/wraparound/">Wrap-around</a>', "3 to 5 months (nearly always needs planning)", "12 to 16 weeks"],
   ['<a href="/extensions/double-storey/">Two-storey</a>', "3 to 5 months", "16 to 24 weeks"]])}

  <h2>Before the build: what sets the pace</h2>
  <p>Some of these run at the same time, which is where a good programme saves you weeks.</p>
  {tbl(["Step", "Allow", "Can it overlap?"], [
   ["Survey and design drawings", "2 to 4 weeks, depending on how quickly you decide", "No, everything else needs these"],
   ["Planning application, if you need one", "8 weeks from the day the council accepts it as complete", "Building regulations drawings can start, at some risk"],
   ["Larger rear extension (over 3 m, or 4 m detached)", "Up to 42 days for the neighbour consultation", "Yes"],
   ["Building regulations plans", "Up to 5 weeks for Bristol City Council's decision", "Yes"],
   ["Party wall notices", "2 months for work on the shared wall, 1 month for foundations near next door", "Yes, once the design is fixed"]])}
  <p>The party wall notice is the one people forget. If you serve it after planning comes through, you have added up to two months for no reason. Your neighbour has 14 days to answer. If they say nothing on shared wall or foundation work, the law treats that as a disagreement and surveyors get involved, so talk to them early.</p>
  <p>One recent change helps. Since 31 October 2026, a normal householder application in England has to be decided by a planning officer. It can't be sent to a councillors' committee because a neighbour objected, which used to add weeks to some cases.</p>

  <h2>On site: what happens when</h2>
  <p>Our Metford Place job in Redland shows the stages. The order hardly changes from job to job.</p>
  <div class="pcards">
    {card("/projects/metford-place/", "metford-place/during-blockwork", "Blockwork walls going up on the new floor at Metford Place", "1. Out of the ground", "Foundations, drains, floor, walls")}
    {card("/projects/metford-place/", "metford-place/during-roof", "Timber roof on a steel ridge beam at Metford Place", "2. Roof on", "Steel, timbers, covering")}
    {card("/projects/brislington/", "brislington/during-ceiling", "Ceiling boarded around rooflights at Brislington", "3. Closed in", "Windows, wiring, pipes, boards")}
    {card("/projects/metford-place/", "metford-place/after-living-kitchen", "New kitchen and living space at Metford Place", "4. Finished", "Plaster, kitchen, floors, paint")}
  </div>
  <p>For a 12-week job, think of it as roughly four weeks to get out of the ground, three to get the roof on and the windows in, and five for everything inside. The knock-through into your house comes late, once the new part is dry and secure. That keeps your old kitchen working for as long as possible.</p>

  <h2>What makes a job run over</h2>
  <ul>
    <li><b>Kitchens and glass ordered late.</b> Large sliding doors and fitted kitchens are made to order. If they are chosen after the walls go up, the room sits and waits.</li>
    <li><b>Something in the ground.</b> An uncharted drain or soft ground stops the foundations until the engineer and building control agree a fix.</li>
    <li><b>Access through the house.</b> On a terrace with no back gate, digging out takes longer because it all goes through the hall in barrows.</li>
    <li><b>Changing your mind.</b> Moving a door on a drawing takes minutes. Moving it once there is a steel above it can take a fortnight.</li>
    <li><b>Weather.</b> Mostly a problem before the roof is on.</li>
  </ul>

  <h2>If you want it done by a certain date</h2>
  <p>Count backwards. For a new kitchen by Christmas, a single-storey extension with a planning application needs its first drawings around March or April. Without planning, May or June is safer than July. Whatever the answer is, add a couple of spare weeks before you book a party in the new room.</p>
  <p>Three decisions save the most time: fix the layout before the drawings go in, talk to the neighbours before the notices go out, and choose the doors and kitchen while the council is still deciding.</p>

  <h2>Start with the size</h2>
  {end('The timing depends on what you are building. Our calculator draws your extension as you change the size and tells you whether it looks like it needs a planning application.')}

  {src([("planning decisions", "https://www.gov.uk/guidance/determining-a-planning-application"), ("who decides householder applications", "https://www.legislation.gov.uk/uksi/2026/854/made"), ("Bristol full plans applications", "https://bristol.gov.uk/residents/planning-and-building-regulations/building-regulations/make-a-building-regulations-application/make-a-full-plans-application"), PW, TG])}''',
 [("How long does a single-storey extension take to build?", "Usually 10 to 14 weeks on site. Allow 4 to 8 weeks before that for drawings, approvals and notices, or about 3 months or more if you need a planning application."),
  ("Can building work start while I wait for planning permission?", "No. Starting early risks having to undo it. You can use the time for building regulations drawings, party wall notices and choosing the kitchen."),
  ("Is it quicker to extend in summer?", "A little, because the ground is drier and the days are longer. The approvals take the same time all year, so starting your drawings in winter is what gets you a summer build."),
  ("How long will I be without a kitchen?", "Usually a few weeks, near the end, when we open the old back wall. We help you set up a temporary kitchen before that.")],
 im, ctas=PRICE_FIRST, nodes=[article("How long does an extension take in Bristol?", d, p, im)])

# ---------- 2. Side return ----------
def plan(kind, cap):
    old = '<rect x="20" y="20" width="160" height="90" class="h"/><rect x="20" y="110" width="98" height="90" class="h"/>'
    side = '<rect x="118" y="110" width="62" height="90" class="n"/>'
    back = '<path d="M118 110H180V245H20V200H118Z" class="n"/>'
    new = {"now": '<rect x="118" y="110" width="62" height="90" class="g"/>', "side": side, "wrap": back}[kind]
    return f'<figure style="margin:0"><svg viewBox="0 0 200 270" role="img" aria-label="{cap}" style="width:100%;height:auto;display:block"><style>.h{{fill:#23282a;stroke:#8d9a98;stroke-width:2}}.n{{fill:#1a9a8e;fill-opacity:.55;stroke:#1a9a8e;stroke-width:2}}.g{{fill:none;stroke:#8d9a98;stroke-width:1.5;stroke-dasharray:5 5}}.b{{stroke:#c9c7c1;stroke-width:1;stroke-dasharray:2 4}}</style><path class="b" d="M20 10V262M180 10V262"/>{new}{old}<text x="100" y="70" text-anchor="middle" fill="#edece7" font-size="13">Main house</text><text x="69" y="158" text-anchor="middle" fill="#edece7" font-size="13">Kitchen</text></svg><figcaption>{cap}</figcaption></figure>'
p, t, d, im = "/guides/side-return-extensions-bristol-terraces/", "Side Returns for Bristol Terraces | Cherry Design & Build", "What you can build in the side return of a Bristol terrace: the half-width rule, how deep you can go, light, drains and the boundary wall.", f"{IMG}/beverley-gardens/after-kitchen-rooflights.jpg?v=20261202"
page(p, t, d, [G, ("Side returns for Bristol terraces", p)], "Guide · Victorian and Edwardian terraces", "Side return extensions for Bristol terraces: what's possible",
 "On most Bristol terraces you can roof over the passage beside the kitchen and gain a room wide enough to eat in. Two measurements decide whether it needs a planning application.",
 f'''  <h2>Three ways to use the space</h2>
  <p>These are plans, looking down on the back of a terraced house. The dashed box is the open passage you have now. Teal is new.</p>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:20px;margin:20px 0">
    {plan("now", "1. As it is: open passage beside the kitchen")}
    {plan("side", "2. Side return: the passage becomes part of the kitchen")}
    {plan("wrap", "3. Wrap-around: past the end of the kitchen too")}
  </div>
  <p>There is a fourth option that people miss. Leave the first metre or two next to the dining room open as a small courtyard, and build over the rest. You lose a little floor area, but the dining room keeps its window and its daylight.</p>

  <h2>Measure these two things first</h2>
  <h3>1. The width of the passage against the width of the house</h3>
  <p>Without a planning application, a side extension can be no wider than half the original house. Say your terrace is 5 m wide and the passage is 1.8 m. Half of 5 m is 2.5 m, so the passage passes. Now add a wrap-around that runs the full width at the back. The whole new shape counts, it is 5 m wide, and it fails. That is why option 3 needs an application on nearly every terrace.</p>
  <h3>2. How far the kitchen wing sticks out</h3>
  <p>This is the one that catches Bristol houses. The passage sits behind the main back wall of the house, so an extension there also has to meet the rear extension limit: 3 m from that wall, or up to 6 m if the council agrees after consulting your neighbours. Many kitchen wings here are longer than 3 m. If you want to fill the whole passage beside a 5 m wing, you need the neighbour consultation at least, even though the extension doesn't go past your kitchen.</p>
  {tbl(["Limit without a planning application", "Side return on a terrace"], [
   ["Width", "No more than half the width of the original house"],
   ["Depth from the main back wall", "3 m, or up to 6 m with the neighbour consultation"],
   ["Height at the eaves", "3 m, because you are within 2 m of the boundary"],
   ["Overall height", "4 m"],
   ["Conservation area", "Needs a planning application"]])}
  <p>That last row matters in Redland, Cotham, Montpelier, Clifton and parts of Bishopston. Our <a href="/guides/extending-in-redland/">Redland guide</a> explains why.</p>

  <h2>The wall between you and next door</h2>
  <p>You have two choices. Build the new wall just inside your boundary, or agree with your neighbour to build on the line between you. Building on the line gains you a few centimetres, but it needs their written consent. Without it, the wall has to go wholly on your side.</p>
  <p>Think about their side too. If they have the same passage, your new wall will be the view from their kitchen. Keeping the eaves low and sloping the roof up towards your house makes it easier to live with, and makes an objection less likely.</p>

  <h2>Where the light comes from</h2>
  <p>You can't rely on a window in the new side wall, so the light has to come from the roof and the garden end. A sloping roof with two or three rooflights over the join works well, because it lights the middle of the plan where the old outside wall used to be. The kitchen at <a href="/projects/beverley-gardens/">Beverley Gardens</a> uses the same idea on a bigger house, with three rooflights in a line.</p>
  <p>All-glass roofs look good in photos. They also let out more heat and get hot in July. Solid roof with good-sized rooflights is what we usually suggest.</p>

  <h2>What's hiding in the passage</h2>
  <p>Side returns are short on space and full of services. Before the drawings are finished, find out about:</p>
  <ul>
    <li><b>Drains.</b> The shared sewer on a terrace often runs along the backs, with an inspection chamber in the passage. Building over or close to a public sewer needs Wessex Water's agreement.</li>
    <li><b>The boiler flue and soil pipe.</b> They often come out on this wall and will need moving.</li>
    <li><b>The gas and electric meters,</b> if they are down the side.</li>
    <li><b>The floor level.</b> The passage is usually lower than the kitchen floor, and lower again than the hall.</li>
  </ul>

  <h2>The steel that makes it work</h2>
  <p>The old kitchen side wall holds up whatever is above it, often a bedroom or bathroom. To join the two spaces, a steel goes in its place, resting on new supports at each end. If you leave the old wall in with just a doorway, you save money and end up with a corridor. We'd rather you spent the budget here and less on the finishes.</p>

  <h2>Is it worth it if the passage is only a metre wide?</h2>
  <p>It can be. You gain the passage and most of the thickness of the old wall, and the kitchen goes from a galley to a room. If the passage is under a metre, look at going out at the back or <a href="/guides/loft-conversion-or-extension/">up into the loft</a> as well before you decide.</p>

  <h2>Try it with your own sizes</h2>
  {end('Put your measurements into the calculator. Choose "Side", enter the width of the passage and it will draw it for you. For how the job is run, see our <a href="/extensions/side-return/">side return service page</a>, or read about building in <a href="/areas/bishopston/">Bishopston</a>.')}

  {src([TG, ("extensions (Planning Portal)", "https://www.planningportal.co.uk/permission/common-projects/extensions/planning-permission/"), ("the Party Wall Act booklet", "https://www.gov.uk/guidance/party-wall-etc-act-1996-guidance")])}''',
 [("Can I fill in my side return without planning permission?", "Often, outside a conservation area. It has to be single-storey, no wider than half the original house, no more than 3 m high at the eaves and within the depth limit from the main back wall."),
  ("Can my neighbour stop a side return extension?", "They can object to a planning application or a neighbour consultation, and the council weighs it up. Under the Party Wall Act they can ask for a surveyor, which protects their wall but doesn't stop the job."),
  ("Do both neighbours on a terrace need a party wall notice?", "The neighbour beside the passage nearly always does. The one on the kitchen side may too, if a steel rests on that shared wall or you dig near it.")],
 im, ctas=PRICE_FIRST, nodes=[article("Side return extensions for Bristol terraces: what's possible", d, p, im)])

# ---------- 3. Loft or extension ----------
p, t, d, im = "/guides/loft-conversion-or-extension/", "Loft Conversion or Extension? | Cherry Design & Build", "Loft conversion or extension: a side-by-side comparison for Bristol terraces, semis and bungalows, with the checks to make before you choose.", f"{IMG}/brislington/after-rear.jpg?v=20261202"
page(p, t, d, [G, ("Loft conversion or extension?", p)], "Guide · Choosing", "Loft conversion or extension: which suits your house?",
 "If you need a bedroom and have the head height, go up. If the problem is the kitchen, go out. The rest of this guide is for everyone in between.",
 f'''  <h2>Side by side</h2>
  {tbl(["", "Loft conversion", "Extension"], [
   ["Best for", "A bedroom, an en-suite, a quiet office", "A bigger kitchen, family space, a downstairs toilet"],
   ["You lose", "Loft storage, and some landing or bedroom space for the stairs", "Some garden, and the kitchen for a few weeks"],
   ["Time on site", "4 to 6 weeks (rooflights), 6 to 10 (dormer), 8 to 12 (hip-to-gable)", "10 to 14 weeks for a single-storey rear"],
   ["Where the mess is", "Mostly on the scaffolding until the stairs go in", "In the garden, then the back of the house"],
   ["Limit without planning", "40 m³ on a terrace, 50 m³ on a semi or detached house", "3 m deep on a terrace or semi, 4 m detached, more with neighbour consultation"],
   ["What can rule it out", "Not enough height, or nowhere for the stairs", "A small garden, or a sewer in the way"]])}

  <h2>Three checks for a loft</h2>
  <h3>Height</h3>
  <p>Open the hatch and measure from the top of the ceiling joists to the underside of the ridge. You want about 2.2 m or more. The new floor and the insulation both take some of it, so less than that means lowering ceilings or raising the roof, and raising the roof needs planning permission.</p>
  <h3>Stairs</h3>
  <p>The new stairs normally go above the existing ones. If your landing is tight, they may have to come out of a bedroom. It is worth asking what you would really gain if a double becomes a box room.</p>
  <h3>Roof shape</h3>
  <p>A straight gable roof is simple. If the roof slopes in at the side, as it does on many 1930s semis in <a href="/areas/henleaze/">Henleaze</a> and <a href="/areas/horfield/">Horfield</a>, it normally needs a <a href="/loft-conversions/hip-to-gable/">hip-to-gable</a> first. Roofs made of factory-built W-shaped trusses, common from the 1960s on, can be converted but need more steel.</p>

  <h2>Three checks for an extension</h2>
  <h3>What's left of the garden</h3>
  <p>Mark the new wall on the grass with string and live with it for a weekend. Four metres looks different on the ground from how it looks on paper.</p>
  <h3>What happens to the room behind</h3>
  <p>The old back room ends up in the middle of the house with no window. That's fine if it becomes part of an open kitchen with rooflights above. It is a dark corridor if it doesn't.</p>
  <h3>Drains and access</h3>
  <p>Lift the manhole covers and see which way the pipes run. Then check how a digger would get to the garden. Neither is a reason not to do it, but both change the programme.</p>

  <h2>By type of house</h2>
  <ul>
    <li><b>Victorian or Edwardian terrace.</b> Either works. The kitchen is usually the weak spot, so many people start with the <a href="/guides/side-return-extensions-bristol-terraces/">side return</a> and do the loft later.</li>
    <li><b>1930s semi.</b> The strongest case for a loft, because squaring off the roof gives you a big room. If there's a garage at the side, compare it with a <a href="/extensions/double-storey/">two-storey side extension</a>, which adds space on both floors.</li>
    <li><b>Bungalow.</b> Going out at the back keeps everything on one level. Our <a href="/projects/brislington/">Brislington</a> job added a room about 4 m by 9 m across the back of one.</li>
    <li><b>Newer estate house.</b> Check your planning papers first. Some estates had their permitted development rights removed when they were built.</li>
    <li><b>House in a conservation area.</b> A dormer or a hip-to-gable needs a planning application. A small single-storey rear extension often doesn't. That can settle it.</li>
  </ul>

  <h2>Doing both</h2>
  <p>If you will want both in the end, say so before the first drawing. The engineer can then allow for the later load, and the drains and boiler can be sized once. On a terrace the loft can go first, because the scaffolding and the mess stay off a finished kitchen. If you do them together, you have one long disruption instead of two shorter ones, and you may want to move out for part of it.</p>

  <h2>What they have in common</h2>
  <p>Both need building regulations approval, both need a structural engineer for the steel, and on a terrace or semi both usually need party wall notices. Keep the completion certificate somewhere safe, because a buyer's solicitor will ask for it.</p>

  <h2>If you're still stuck</h2>
  <p>Write down what annoys you most about the house on a normal Tuesday. If it's the queue for the bathroom, look at the loft. If it's cooking with your back to everyone, look at the kitchen.</p>
  {end('Then price both. The calculator covers extensions and lofts, so you can try each one with your own measurements and compare.')}

  {src([LOFT, TG])}''',
 [("Is a loft conversion cheaper than an extension?", "It depends on the type. A rooflight loft is the simplest job on this page, while a mansard or a hip-to-gable with a dormer is a big one. Price both with your own measurements before you rule either out."),
  ("Which is quicker, a loft or an extension?", "Usually the loft. A dormer takes about 6 to 10 weeks on site against 10 to 14 for a single-storey rear extension."),
  ("Which adds more value to a house?", "It depends on what your street is short of. Compare sold prices nearby for houses with an extra bedroom and for houses with a big kitchen, or ask a local estate agent. An extra bedroom only counts if the loft has building regulations sign-off."),
  ("Can I live at home during the work?", "In most cases, yes. A loft is easier to live under, at least until the stairs go in. With an extension, plan for a few weeks without a proper kitchen.")],
 im, ctas=PRICE_FIRST, nodes=[article("Loft conversion or extension: which suits your house?", d, p, im)])

# ---------- index ----------
def row(h, u, txt): return f'<h2><a href="{u}">{h}</a></h2>\n  <p>{txt}</p>'
page("/guides/", "Extension & Loft Guides for Bristol | Cherry Design & Build", "Plain-English guides for Bristol homeowners planning an extension or loft: timings, side returns, loft or extension, planning in Redland and build costs.",
 [G], "Guides", "Guides for Bristol homeowners",
 "Written by the people who do the building. Read these before you pay for drawings.",
 "  " + "\n  ".join([
  row("How long does an extension take?", "/guides/how-long-does-an-extension-take/", "From first drawing to finished room, what can overlap, and what makes a job run over."),
  row("Side returns for Bristol terraces", "/guides/side-return-extensions-bristol-terraces/", "The two measurements that decide it, with plans of each layout."),
  row("Loft conversion or extension?", "/guides/loft-conversion-or-extension/", "A side-by-side comparison, and what suits each type of Bristol house."),
  row("Extending a house in Redland", "/guides/extending-in-redland/", "The conservation area, front walls and parking, and party walls."),
  row("What affects the cost", "/real-cost-of-building/", "Why two extensions of the same size can cost very different amounts."),
  row("Building methods", "/building-methods/", "Brick and block, timber frame, steel and roofs, and when each makes sense."),
  '<h2>By area</h2>\n  <p>What to know before you build in <a href="/areas/westbury-on-trym/">Westbury-on-Trym</a>, <a href="/areas/henleaze/">Henleaze</a>, <a href="/areas/redland/">Redland</a>, <a href="/areas/bishopston/">Bishopston</a>, <a href="/areas/horfield/">Horfield</a> and <a href="/areas/staple-hill/">Staple Hill</a>.</p>']),
 [], f"{IMG}/falcondale-road/after-dusk.jpg?v=20261202", ctas=PRICE_FIRST)
