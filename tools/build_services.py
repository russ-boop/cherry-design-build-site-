import sys; sys.path.insert(0, "tools")
from lib import *

PAGES = [
dict(path="/extensions/rear/", parent=("Extensions", "/extensions/"), name="Rear extensions",
 title="Rear Extensions Bristol | Cherry Design & Build",
 desc="Single-storey rear extensions in Bristol, designed and built by one team. Permitted development checks, drawings, building control and the build.",
 kicker="Kitchen-diners · Family rooms · Garden rooms that open up", h1="Rear extensions in Bristol",
 sub="The most common extension we build. We take the back of the house out, add a new room across the garden side and open it up into one space, usually a kitchen-diner with big doors onto the garden.",
 calc="/extensions/", work=["brislington", "metford-place", "falcondale-road", "beverley-gardens"],
 body="""<h2>What a rear extension involves</h2>
<p>Most of our rear extensions are single storey, between 3 m and 6 m deep. The work is foundations, a new floor and walls, a flat or pitched roof, and a steel beam where the old back wall comes out. Inside, that usually means a new kitchen, underfloor heating or radiators, and bi-fold or sliding doors.</p>
<p>At <a href="/projects/brislington/">Brislington</a> we built a timber-frame extension about 4 m deep and 9 m wide across the back of a bungalow, with rooflights over the kitchen. At <a href="/projects/metford-place/">Metford Place in Redland</a> it is 7 m deep with a pitched roof on steel.</p>
<h2>Flat roof or pitched roof</h2>
<p>A flat roof with a lantern or rooflights suits most Bristol terraces and semis, because it keeps the height down under the upstairs windows. A pitched or vaulted roof gives a taller room inside but needs more height at the house wall. We draw both if you are unsure.</p>
<h2>Planning permission for a rear extension</h2>
<p>A single-storey rear extension is often permitted development, so it needs no planning application. The main limits are 3 m deep on a terraced or semi-detached house, 4 m on a detached house, and 4 m high (3 m at the eaves within 2 m of a boundary). Under the larger home extension scheme you can go to 6 m or 8 m by applying to the council for prior approval.</p>
<p>Homes in conservation areas such as Clifton, Cotham and parts of Redland, flats, and houses where permitted development rights have been removed need full planning permission. We check yours before any drawing starts.</p>
<h2>Building regulations and party walls</h2>
<p>Every rear extension needs building regulations approval, covering foundations, the steel, insulation, drainage and fire safety. If you share a wall with a neighbour, or dig foundations within 3 m of theirs, you will need to serve party wall notices. We do the drawings, structural calculations, building control application and notices for you.</p>
<h2>How long it takes</h2>
<p>Design, approvals and notices usually take 6 to 12 weeks before we start on site. A typical single-storey rear extension then takes 10 to 14 weeks to build, longer if the kitchen and the rest of the ground floor are being redone at the same time. Our guide shows <a href="/guides/how-long-does-an-extension-take/">how long each stage takes</a>. You get a written programme before work starts.</p>""",
 faq=[("Do I need planning permission for a rear extension?", "Often not. Single-storey rear extensions up to 3 m deep on a terraced or semi-detached house (4 m detached) are usually permitted development, or up to 6 m and 8 m with prior approval. Conservation areas and flats need planning permission."),
      ("Can I stay in the house during a rear extension?", "Usually yes. We build the new structure first and only open up into the house near the end, so most families stay at home and lose the kitchen for a few weeks."),
      ("Do you do the drawings?", "Yes. We do the planning and building regulations drawings, arrange the structural engineer and act as Principal Designer, so one team is responsible from design to sign-off.")]),

dict(path="/extensions/side-return/", parent=("Extensions", "/extensions/"), name="Side return extensions",
 title="Side Return Extensions Bristol | Cherry Design & Build",
 desc="Side return extensions for Bristol terraces: fill the narrow side passage and turn a galley kitchen into a wide kitchen-diner. Design, approvals and build.",
 kicker="Victorian and Edwardian terraces", h1="Side return extensions in Bristol",
 sub="Most Bristol terraces have a narrow passage down the side of the back addition. Building into it turns a long, thin kitchen into a wide room with daylight from above.",
 calc="/extensions/", work=["brislington", "metford-place", "falcondale-road"],
 body="""<h2>What a side return extension is</h2>
<p>The side return is the strip of outside space between the back addition (the outrigger) and your neighbour's boundary. It is often only 1.5 m to 2.5 m wide, but adding it to the kitchen can make the room almost twice as wide. You see them all over Bishopston, Horfield, Southville, Totterdown and Easton.</p>
<p>Because the new part sits against the boundary, the roof is usually glazed or has long rooflights, so the middle of the house gets daylight it never had before.</p>
<h2>Side return or wrap-around?</h2>
<p>A side return fills the passage only. A <a href="/extensions/wraparound/">wrap-around extension</a> fills the passage and also goes out past the back of the outrigger, making an L-shaped room. Wrap-arounds give more space but almost always need planning permission.</p>
<h2>Planning permission</h2>
<p>Some side return extensions can be built as permitted development, for example a single-storey side extension no more than 4 m high and no wider than half the width of the original house. Many terraces need a planning application because of the boundary wall height, the roof shape or a conservation area. We check the rules for your street before design starts. To check yours first, read <a href="/guides/side-return-extensions-bristol-terraces/">the two measurements that decide it</a>.</p>
<h2>Party walls and structure</h2>
<p>A side return almost always means building on or near the boundary, so you will need party wall notices, and often your neighbour's agreement about the boundary wall. Taking out the outrigger's side wall needs steels and padstones designed by a structural engineer. We arrange both.</p>
<h2>How long it takes</h2>
<p>Allow 6 to 12 weeks for drawings, approvals and party wall notices, then usually 8 to 12 weeks on site. We give you a written programme before we start.</p>""",
 faq=[("Do I need planning permission for a side return extension?", "Sometimes. A single-storey side extension under 4 m high and no wider than half the original house can be permitted development, but many terraces need planning because of the boundary wall, roof design or a conservation area. We check before designing."),
      ("Will I need a party wall agreement?", "Almost always. Side returns are built on or near the boundary, so notices must be served on the neighbour under the Party Wall Act. We prepare and serve them."),
      ("How do you get light into a side return?", "With a glazed or part-glazed roof, long rooflights, or a roof lantern, as the new wall against the boundary usually cannot have windows.")]),

dict(path="/extensions/wraparound/", parent=("Extensions", "/extensions/"), name="Wrap-around extensions",
 title="Wrap-Around Extensions Bristol | Cherry Design & Build",
 desc="Wrap-around extensions in Bristol: side and rear combined into one L-shaped open-plan space. Planning, structural design, party walls and the build.",
 kicker="The biggest ground floor you can add", h1="Wrap-around extensions in Bristol",
 sub="A wrap-around combines a side return and a rear extension into one L-shaped room. On a terrace or semi it gives the largest open-plan kitchen, dining and living space you can add on the ground floor.",
 calc="/extensions/", work=["metford-place", "brislington", "falcondale-road"],
 body="""<h2>Why people choose a wrap-around</h2>
<p>On a typical Bristol terrace the back of the house is a narrow outrigger with a side passage. A rear extension alone makes the kitchen longer. A side return alone makes it wider. A wrap-around does both, so you end up with one room that runs across the full width of the plot and opens onto the garden.</p>
<h2>Planning permission</h2>
<p>Because a wrap-around extends both to the side and the rear, it is not covered by permitted development and needs a full planning application. Bristol City Council will look at the height on the boundary, the effect on your neighbours' light and the roof design. We draw it to give the scheme the best chance first time and handle the application.</p>
<h2>Structure</h2>
<p>A wrap-around usually removes the side wall of the outrigger and part of the back wall of the house, so the steel design matters. We get a structural engineer to design the beams, posts and foundations, and we plan the order of work so the upstairs is supported at every stage.</p>
<h2>Party walls and building regulations</h2>
<p>You will need party wall notices for the boundary wall and for foundations near the neighbours. Building regulations cover the structure, insulation, glazing, drainage and fire escape routes. We do all the drawings and applications.</p>
<h2>How long it takes</h2>
<p>Planning usually takes 8 weeks from a valid application, plus a few weeks for drawings and building regulations. On site, most wrap-arounds take 12 to 16 weeks, depending on the kitchen and how much of the existing ground floor is redone.</p>""",
 faq=[("Does a wrap-around extension need planning permission?", "Yes, nearly always. Extending to the side and rear together falls outside permitted development, so a householder planning application is needed."),
      ("How much bigger will my kitchen be?", "On a typical Bristol terrace a wrap-around can double the ground-floor living space at the back of the house, depending on how far you go into the garden."),
      ("Can you do the planning application?", "Yes. We do the drawings, submit the application, deal with the council and then do the building regulations drawings and the build.")]),

dict(path="/extensions/double-storey/", parent=("Extensions", "/extensions/"), name="Two-storey extensions",
 title="Two-Storey Extensions Bristol | Cherry Design & Build",
 desc="Two-storey extensions in Bristol: add bedrooms and a bigger ground floor in one build. Design, planning, structure and building control from one team.",
 kicker="Extra bedrooms and a bigger ground floor", h1="Two-storey extensions in Bristol",
 sub="Building up as well as out adds a bedroom or bathroom upstairs and more living space downstairs, for far less than doing the two jobs separately.",
 calc="/extensions/", work=["falcondale-road", "brislington", "metford-place"],
 body="""<h2>Our example: Falcondale Road</h2>
<p>At <a href="/projects/falcondale-road/">Falcondale Road in Westbury-on-Trym</a> we built a two-storey side extension over the old garage, put a new roof across the whole house, and insulated and rendered it. We designed it as Principal Designer, built it as Principal Contractor, and Building Control issued the final certificate in March 2024.</p>
<h2>Side or rear?</h2>
<p>Two-storey side extensions suit semi-detached and detached houses with a garage or driveway down the side, which is common in Westbury-on-Trym, Henleaze, Stoke Bishop and Filton. Two-storey rear extensions suit houses with long gardens and enough distance from the back boundary.</p>
<h2>Planning permission</h2>
<p>Two-storey side extensions always need planning permission. A two-storey rear extension can be permitted development if it is no more than 3 m deep, at least 7 m from the rear boundary, and the roof pitch and materials match the house. Most still go through planning because of these limits. The council will look at the effect on neighbours and how the extension sits with the street.</p>
<h2>What's involved</h2>
<p>Deeper foundations, a new first floor and roof that tie into the existing house, and steels where walls are opened up. Building regulations cover structure, insulation, fire escape from the new bedrooms and the stairs. Party wall notices are usually needed on semis. We handle the design, engineer, approvals and notices.</p>
<h2>How long it takes</h2>
<p>Allow 3 to 5 months for design, planning and building regulations. On site, a two-storey extension usually takes 16 to 24 weeks.</p>""",
 faq=[("Does a two-storey extension need planning permission?", "A two-storey side extension always does. A two-storey rear extension can be permitted development if it is no more than 3 m deep and at least 7 m from the rear boundary, with a matching roof and materials."),
      ("Is it cheaper to build two storeys at once?", "Yes. The foundations, roof, scaffolding and set-up are paid for once, so adding the upper floor costs much less than a second project later."),
      ("Can we live at home during the build?", "Usually. The new structure goes up outside first; we only break through into the house towards the end.")]),

dict(path="/loft-conversions/dormer/", parent=("Loft conversions", "/loft-conversions/"), name="Dormer loft conversions",
 title="Dormer Loft Conversions Bristol | Cherry Design & Build",
 desc="Rear dormer loft conversions in Bristol: a full-height bedroom and en-suite in the roof. Drawings, structure, building control, party walls and the build.",
 kicker="Bedroom and en-suite in the roof", h1="Dormer loft conversions in Bristol",
 sub="A rear dormer squares off the back slope of the roof to give full head height across most of the loft. It is the most popular loft conversion in Bristol and usually fits a double bedroom and an en-suite.",
 calc="/loft-conversions/", work=["falcondale-road", "metford-place", "beverley-gardens"], other=1,
 body="""<h2>What a dormer gives you</h2>
<p>Without a dormer, the usable floor in a loft is only the strip under the ridge. A rear dormer builds the back wall up vertically, so you can stand almost everywhere. On a typical terrace or semi that means a double bedroom with an en-suite or a separate bathroom, and a new staircase that follows the line of the existing one.</p>
<h2>Will my loft work?</h2>
<p>Measure from the top of a ceiling joist to the underside of the ridge. If it is around 2.2 m or more, a dormer usually works. Lower than that, we look at lowering the ceilings below or other roof shapes. We check this on the free call or survey before anything is drawn.</p>
<h2>Planning permission</h2>
<p>Most rear dormers are permitted development. The limits: the new roof space must be no more than 40 m³ on a terrace or 50 m³ on a semi or detached house, the dormer cannot face the road or go above the ridge, it should be set back about 20 cm from the eaves, materials should look similar to the house, and side windows must be obscure glazed. Conservation areas and flats need planning permission. Many people apply for a Lawful Development Certificate for peace of mind; we can do that for you.</p>
<h2>Building regulations</h2>
<p>A loft conversion has more building regulations than most jobs: new floor joists, steels, insulation, ventilation, a staircase with enough head height, and a protected route out in a fire (fire doors on the stairway rooms and mains-wired, linked smoke alarms). We produce the drawings and structural calculations and deal with building control through to the completion certificate.</p>
<h2>Party walls</h2>
<p>On a terrace or semi, steels usually bear on the party wall, so party wall notices need serving on the neighbours. We prepare and serve them.</p>
<h2>How long it takes</h2>
<p>A rear dormer usually takes 6 to 10 weeks on site. Still deciding? Compare <a href="/guides/loft-conversion-or-extension/">a loft conversion and an extension</a>. Most of the work is done from scaffolding at the back, and the stairs go in near the end, so you can live at home throughout.</p>""",
 faq=[("Do dormer loft conversions need planning permission?", "Usually not. Most rear dormers are permitted development if they stay within 40 m³ (terrace) or 50 m³ (semi or detached), do not face the road and do not go above the ridge. Conservation areas and flats need planning."),
      ("How much head height do I need for a dormer?", "Around 2.2 m from the top of a ceiling joist to the underside of the ridge is a good starting point. We measure and confirm on a survey."),
      ("Can I stay at home during a loft conversion?", "Yes. Most of the work is done from the outside and the loft; the new stairs are connected near the end.")]),

dict(path="/loft-conversions/hip-to-gable/", parent=("Loft conversions", "/loft-conversions/"), name="Hip-to-gable loft conversions",
 title="Hip-to-Gable Loft Conversions Bristol | Cherry Design & Build",
 desc="Hip-to-gable loft conversions in Bristol for 1930s semis and detached houses, often with a rear dormer. Design, structure, approvals and the build.",
 kicker="1930s semis · Detached houses · End terraces", h1="Hip-to-gable loft conversions in Bristol",
 sub="If your roof slopes down at the side (a hipped roof), there is not much loft to convert. A hip-to-gable builds the side wall up into a vertical gable, so the loft becomes long enough for a real room. Usually it is paired with a rear dormer.",
 calc="/loft-conversions/", work=["falcondale-road", "beverley-gardens", "metford-place"], other=1,
 body="""<h2>Who it suits</h2>
<p>Hipped roofs are everywhere on 1930s semis in Westbury-on-Trym, Henleaze, Horfield, Southmead and Filton. Converting a hipped loft without changing the roof gives a cramped room. Squaring off the side into a gable, and adding a rear dormer, usually gives a double bedroom, an en-suite and a landing.</p>
<p>Our most recent loft was a hip-to-gable with a rear dormer at <a href="/projects/wades-road/">Wades Road in Filton</a>, signed off by building control with a final certificate in October 2026.</p>
<h2>Planning permission</h2>
<p>A hip-to-gable on a semi or detached house is often permitted development, counted together with any dormer against the 50 m³ roof volume allowance. The new gable must not go above the existing ridge, and materials should match. Homes in conservation areas need planning. A Lawful Development Certificate gives written confirmation before work starts.</p>
<h2>Structure and building regulations</h2>
<p>The new gable wall is built up from the existing side wall, often in block and rendered to match, and the roof is re-framed with steels. Building regulations cover the structure, insulation, ventilation of the roof, the new staircase and the fire escape route. We produce the drawings and calculations and see it through to the completion certificate.</p>
<h2>Party walls</h2>
<p>On a semi, the new steels usually bear on the party wall, so notices need serving on the attached neighbour. We prepare and serve them.</p>
<h2>How long it takes</h2>
<p>A hip-to-gable with a rear dormer usually takes 8 to 12 weeks on site, with scaffolding on the side and back of the house.</p>""",
 faq=[("Does a hip-to-gable loft need planning permission?", "On a semi or detached house it is often permitted development, within the 50 m³ allowance and not above the ridge. Conservation areas need planning permission."),
      ("Can a hip-to-gable be done with a dormer?", "Yes, and most are. The gable lengthens the loft and the rear dormer gives full head height across the back."),
      ("What does the new gable wall look like?", "It is built up from the existing side wall and finished to match the house, usually render or brick.")]),

dict(path="/loft-conversions/mansard/", parent=("Loft conversions", "/loft-conversions/"), name="Mansard loft conversions",
 title="Mansard Loft Conversions Bristol | Cherry Design & Build",
 desc="Mansard loft conversions for Bristol terraces: the most space you can get from a roof. Planning applications, structure, party walls and the build.",
 kicker="The most space from a roof", h1="Mansard loft conversions in Bristol",
 sub="A mansard rebuilds the roof with a near-vertical back slope (about 72 degrees) and a flat top. It gives the most floor space and head height of any loft conversion, and it often suits Victorian terraces where a big box dormer would not get planning.",
 calc="/loft-conversions/", work=["metford-place", "falcondale-road", "beverley-gardens"], other=1,
 body="""<h2>When a mansard makes sense</h2>
<p>A mansard suits terraced houses where you want two bedrooms, or a bedroom and bathroom, in the roof, and where the council prefers a traditional roof shape to a dormer. Mansards are common across Clifton, Cotham, Redland and Montpelier, partly because they are often more acceptable in conservation areas than large dormers.</p>
<h2>Planning permission</h2>
<p>A mansard almost always needs full planning permission, because it changes the shape of the roof. The council looks at how it fits with the rest of the street, so we check whether neighbours on your terrace already have mansards, which helps a lot, and design to match.</p>
<h2>Structure and building regulations</h2>
<p>The existing roof is largely removed and rebuilt. Steels span between the party walls, the new walls are timber framed, and the front often keeps its original slope. Building regulations cover structure, insulation, the new stairs and the fire escape route. We produce the drawings and calculations and manage building control to completion.</p>
<h2>Party walls</h2>
<p>Mansards on terraces involve work on both party walls, often raising them, so notices need serving on both neighbours. We prepare and serve them.</p>
<h2>How long it takes</h2>
<p>Planning usually takes 8 weeks from a valid application. On site, a mansard usually takes 10 to 14 weeks, with the roof weathered under a temporary cover while it is open.</p>""",
 faq=[("Does a mansard loft conversion need planning permission?", "Yes, almost always, because it changes the shape of the roof. Mansards are often more acceptable than large dormers in conservation areas."),
      ("Is a mansard bigger than a dormer?", "Usually yes. The near-vertical back wall and flat top give full head height over almost the whole floor."),
      ("Can you build a mansard on a terrace?", "Yes, terraces are where mansards are most common. Work on both party walls means notices for both neighbours, which we handle.")]),

dict(path="/loft-conversions/rooflight/", parent=("Loft conversions", "/loft-conversions/"), name="Rooflight loft conversions",
 title="Rooflight (Velux) Loft Conversions Bristol | Cherry Design & Build",
 desc="Rooflight (Velux-style) loft conversions in Bristol: the simplest way to use your loft, usually without planning. Structure, stairs, building control and the build.",
 kicker="Simplest and quickest loft conversion", h1="Rooflight loft conversions in Bristol",
 sub="A rooflight conversion keeps the roof shape as it is and adds windows that sit flat in the slope. If your loft already has good head height, it is the quickest and lowest-cost way to add a room.",
 calc="/loft-conversions/", work=["falcondale-road", "metford-place", "beverley-gardens"], other=1,
 body="""<h2>Does your loft suit it?</h2>
<p>Rooflight conversions work best in steep roofs with plenty of height under the ridge, such as many Victorian and Edwardian houses and detached houses. Measure from the top of a ceiling joist to the underside of the ridge: around 2.4 m or more is a good sign. If it is lower, a <a href="/loft-conversions/dormer/">dormer</a> will usually give you a more usable room.</p>
<h2>Planning permission</h2>
<p>Rooflights are usually permitted development, provided they do not stick out more than 150 mm from the roof slope and are not higher than the ridge. Side-facing windows must be obscure glazed and fixed below 1.7 m. Homes in conservation areas and listed buildings need consent, especially for rooflights on the front slope.</p>
<h2>Building regulations</h2>
<p>Even without changing the roof, a loft room needs building regulations approval: new floor joists to carry the room, insulation, a proper staircase, and a protected escape route in a fire with fire doors and linked smoke alarms. The rooflights need to meet the escape window rules where they are used for it. We do the drawings and deal with building control.</p>
<h2>How long it takes</h2>
<p>A rooflight conversion usually takes 4 to 6 weeks on site. There is little external work, so it is the least disruptive loft conversion.</p>""",
 faq=[("Do rooflight loft conversions need planning permission?", "Usually not. Rooflights that project no more than 150 mm from the roof slope and are not above the ridge are normally permitted development. Conservation areas and listed buildings need consent."),
      ("Do I still need building regulations for a rooflight loft?", "Yes. The floor, stairs, insulation and fire escape route all need building regulations approval."),
      ("Is a rooflight loft cheaper than a dormer?", "Usually, because the roof shape stays the same. It only works well when there is already enough head height.")]),

dict(path="/garage-conversions/", parent=None, name="Garage conversions",
 title="Garage Conversions Bristol | Cherry Design & Build",
 desc="Garage conversions in Bristol: turn an attached or integral garage into a bedroom, office, playroom or bigger kitchen. Building regulations and the build.",
 kicker="Bedrooms · Home offices · Playrooms · Utility rooms", h1="Garage conversions in Bristol",
 sub="Turning a garage into a room is one of the quickest ways to add living space, because the walls and roof are already there. We take care of the building regulations and build it properly so it feels like part of the house.",
 calc="/#price", work=["falcondale-road", "beverley-gardens", "brislington"], other=1,
 body="""<h2>What's involved</h2>
<p>The garage door comes out and is replaced with a wall and window on new or checked foundations. The floor is raised to match the house, with a damp-proof membrane and insulation. The walls and roof are insulated, and we add heating, electrics, plastering and decoration. Many conversions also knock through to the house to make a bigger kitchen or living room.</p>
<p>At <a href="/projects/falcondale-road/">Falcondale Road</a> we went further: a two-storey extension built over the old garage, adding rooms on both floors.</p>
<h2>Planning permission</h2>
<p>Converting an attached or integral garage is usually permitted development, as long as you are not extending it. Check the planning conditions on newer houses, though: some estates have had permitted development rights removed, in which case a planning application is needed. We check this for you before work starts.</p>
<h2>Building regulations</h2>
<p>A garage conversion always needs building regulations approval. Building control checks the foundations under the new wall, the floor, insulation, ventilation, fire safety between the garage and the house, and escape windows if it will be a bedroom. We prepare the drawings and manage the inspections through to the completion certificate.</p>
<h2>How long it takes</h2>
<p>A straightforward single garage conversion usually takes 3 to 5 weeks on site. Knocking through to the house, or adding a bathroom, adds time. You get a written programme before we start.</p>""",
 faq=[("Do I need planning permission to convert my garage?", "Usually not, if the work is internal and the outside is not extended. Some newer estates have had permitted development rights removed, which means a planning application. We check the conditions on your house."),
      ("Do I need building regulations for a garage conversion?", "Yes, always. The new wall, floor, insulation, ventilation and fire safety all need building control approval."),
      ("Can I still park on the drive?", "Yes, the driveway stays. Check whether your street has parking pressure or permit rules if you are losing the garage space.")]),
]

for p in PAGES:
    crumbs = [("Home", "/")] + ([p["parent"]] if p["parent"] else []) + [(p["name"], p["path"])]
    faq_html, faq_node = faq(p["faq"])
    service = {"@type": "Service", "name": p["h1"], "serviceType": p["name"], "provider": {"@id": BUSINESS["@id"]}, "areaServed": {"@type": "City", "name": "Bristol"}, "url": SITE + p["path"]}
    calc_label = "Price it in 2 minutes"
    page = head(p["title"], p["desc"], p["path"]) + schema(service, crumbs_schema(crumbs), faq_node) + HEADER
    page += f'<section class="phero"><div class="in">{crumbs_html(crumbs)}<p class="kicker">{p["kicker"]}</p><h1>{p["h1"]}</h1><p class="sub">{p["sub"]}</p>\n  <div class="ctas"><a class="btn" href="/contact/">Book a free call</a><a class="btn ghost" href="{p["calc"]}">{calc_label}</a></div></div></section>\n\n'
    page += f'<section class="band"><div class="in prose">\n{p["body"]}\n<p>Want a budget figure first? Use our <a href="{p["calc"]}">instant price calculator</a>, then we confirm a fixed price after a free survey.</p>\n</div></section>\n\n'
    page += pcards(p["work"], "More of our work in Bristol" if p.get("other") else "Recent work")
    page += "\n" + REVIEWS + faq_html + TAIL
    if p["path"] == "/garage-conversions/":   # the calculator can't price garages: point to the "Something else" form and pre-pick the job
        page = page.replace('<a class="btn" href="/contact/">Book', '<a class="btn" href="/contact/?project=garage#cform">Book')
        page = page.replace('href="/#price">Price it in 2 minutes', 'href="/#price-other">Ask Russ about your garage')
        page = page.replace('<p>Want a budget figure first? Use our <a href="/#price">instant price calculator</a>, then we confirm a fixed price after a free survey.</p>', "<p>Want an idea of cost first? <a href="/#price-other">Tell Russ about your garage</a> and he'll get back to you within one working day. We confirm a fixed price after a free survey.</p>")
    wr(p["path"].strip("/") + "/index.html", page)
print(len(PAGES), "pages")
