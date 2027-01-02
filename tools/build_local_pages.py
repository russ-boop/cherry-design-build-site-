"""Builds five area pages plus New Builds and Repairs. Run from the repo root, then tools/add_media_band.py <page>.
Planning facts checked 28 Dec 2026 against bristol.gov.uk, planning.data.gov.uk, GOV.UK and the Planning Portal."""
from page_shell import page, CALL, BASE
IMG = "/assets/projects"

page("/areas/henleaze/",
 "Extensions & Lofts in Henleaze | Cherry Design & Build",
 "Extending a 1920s or 1930s house in Henleaze, Bristol: side extensions, hip-to-gable lofts, the Downs Conservation Area and front wall rules.",
 [("Henleaze", "/areas/henleaze/")],
 "BS9 · Side extensions · Hip-to-gable lofts",
 "Extensions and loft conversions in Henleaze",
 "Most of Henleaze was built between the wars, and those houses are some of the easiest in Bristol to extend. Here is what usually works and what to check first.",
 '''  <h2>What the houses here are like</h2>
  <p>Building started in the 1890s, when land between Henleaze Road and the Downs was sold off, so the southern streets are Edwardian. The rest is mostly 1920s and 1930s: semis and detached houses, often with a hipped roof, a bay at the front and a garage or drive at the side.</p>
  <p>That side space is the useful bit. On a terrace you can only go backwards or upwards. On a typical Henleaze semi you may have three directions to choose from.</p>

  <h2>Three projects that suit a Henleaze semi</h2>
  <h3>Build over or replace the garage</h3>
  <p>A <a href="/extensions/double-storey/">two-storey side extension</a> gives you a bigger ground floor and another bedroom above. It always needs a planning application, because anything beyond the side wall has to be single-storey to count as permitted development. Expect the council to look at the gap to next door and how the new roof meets the old one.</p>
  <h3>Square off the hipped roof</h3>
  <p>A hipped roof slopes in at the side, so the loft is short. A <a href="/loft-conversions/hip-to-gable/">hip-to-gable loft</a> builds that side up into a straight wall and is normally paired with a rear dormer. On a semi, both count towards the same 50 cubic metre allowance.</p>
  <h3>Open up the back</h3>
  <p>Many of these houses still have a small kitchen beside a separate dining room. A <a href="/extensions/rear/">rear extension</a> with a steel across the old back wall turns the two into one room facing the garden.</p>

  <h2>The nearest jobs we can show you</h2>
  <p>Henleaze runs straight into Westbury-on-Trym, where we built both of these. At <a href="/projects/falcondale-road/">Falcondale Road</a> we put a two-storey side extension over the old garage of a bay-fronted house, then re-roofed the whole thing so old and new match. At <a href="/projects/beverley-gardens/">Beverley Gardens</a> we added a rear kitchen extension and converted the garage.</p>

  <h2>Planning: the southern edge is different</h2>
  <p>Most of Henleaze is outside any conservation area. The exception is the edge nearest the Downs. Henleaze Avenue and Henleaze Gardens are in the Downs Conservation Area, and the council has an extra rule there (an Article 4 direction) that means you need planning permission to take down a front boundary wall. If you want to open up the front for parking on those streets, ask before anyone picks up a hammer.</p>
  <p>Conservation area rules also stop you building beyond the side wall without an application, even at one storey. So two houses that look the same, a few streets apart, can have different answers.</p>''',
 [("Is Henleaze in a conservation area?", "Mostly no. The streets by the Downs, including Henleaze Avenue and Henleaze Gardens, are in the Downs Conservation Area. We can check your address on a free call."),
  ("Can I build above my garage in Henleaze?", "Often, with planning permission. The garage foundations and walls were not usually built to carry another floor, so we check them early. Sometimes it is simpler to take the garage down and start from new foundations."),
  ("Will a hip-to-gable make my semi look lopsided?", "It can if your neighbour's roof is still hipped. If it bothers you, a side dormer or a rear dormer on its own keeps more of the original shape, and we can show you each one in 3D before you choose.")],
 f"{IMG}/falcondale-road/after-side.jpg?v=20261202")

page("/areas/redland/",
 "Extensions & Lofts in Redland | Cherry Design & Build",
 "Our Metford Place extension in Redland, and what we look for when extending a Victorian villa or terrace: stone, roofs, light and access.",
 [("Redland", "/areas/redland/")],
 "BS6 · Rear extensions · Period houses",
 "House extensions in Redland",
 "We are finishing a 7 m rear extension at Metford Place. This page is about that job and the houses around it.",
 '''  <h2>Our job at Metford Place</h2>
  <p>The main part is a 7 m single-storey rear extension. Its pitched roof sits on a steel ridge beam, so the ceiling follows the slope of the roof instead of being boxed in flat. Underneath is one open kitchen and living space with porcelain floors and a media wall.</p>
  <p>We also built a new front porch, changed the windows and doors, insulated and rendered the outside walls, laid new steps and a porcelain patio, upgraded the boiler and had the gas meter moved. It is in its final stages now. <a href="/projects/metford-place/">See the photos and film from Metford Place</a>.</p>

  <h2>What we look for in a Redland house</h2>
  <p>Redland was mostly built from the 1870s onwards. The council's own study of the area describes large semi-detached houses, often three storeys, in Pennant stone with limestone around the doors and windows, under clay tile or slate roofs. Four things follow from that.</p>
  <ul>
    <li><b>The stone.</b> Matching old Pennant rubble is slow, skilled work. Often a plain, well-made extension in render, brick or glass sits better next to it than a poor copy.</li>
    <li><b>The middle rooms.</b> These houses are deep. Push the back out without thinking about light and the dining room goes dark. We plan rooflights over the join between old and new.</li>
    <li><b>The levels.</b> Kitchens at the back are often a step or two lower than the hall, and gardens can slope. Settle the floor level before the foundations are drawn.</li>
    <li><b>The roof.</b> Many Redland houses already have rooms in the roof. If yours does, the space counts towards what you are allowed to add, so we measure it first.</li>
  </ul>

  <h2>Planning in Redland</h2>
  <p>Much of Redland is in the Cotham and Redland Conservation Area, and parts of the ward fall into the Gloucester Road, Whiteladies Road or Downs areas instead. We have put the detail in a separate guide: <a href="/guides/extending-in-redland/">extending a house in Redland</a> covers what needs an application, the front wall and parking rule, party walls and a checklist.</p>

  <h2>Terrace or villa?</h2>
  <p>On a terrace, the passage beside the kitchen is usually the best space you are not using. Read <a href="/guides/side-return-extensions-bristol-terraces/">what's possible with a side return</a>. On a bigger semi, a full-width <a href="/extensions/rear/">rear extension</a> like Metford Place gives you more room without losing the side access.</p>''',
 [("Have you worked in Redland before?", "Yes. Metford Place is a 7 m single-storey rear extension with a whole-house upgrade, and it is in its final stages."),
  ("Should an extension match an old stone house?", "It doesn't have to be a copy. In a conservation area the council wants the extension to suit the house and the street. That can mean matching stone, or a simple modern addition that is clearly new."),
  ("Can you insulate a solid stone house?", "Yes, but carefully. Old solid walls handle moisture differently from modern ones, and rendering over stone at the front may not be allowed in a conservation area. We look at each wall separately.")],
 f"{IMG}/metford-place/during-roof.jpg?v=20261204", nodes=[])

page("/areas/bishopston/",
 "Extensions & Lofts in Bishopston | Cherry Design & Build",
 "Extending a Bishopston terrace: side returns, rear dormers, getting materials through the house, and the Gloucester Road and Ashley Down conservation areas.",
 [("Bishopston", "/areas/bishopston/")],
 "BS7 · Side returns · Terraced lofts",
 "Extending a terraced house in Bishopston",
 "Bishopston is mostly terraces and bay-fronted semis in stone or brick. The plots are narrow, so every extension here comes down to light, neighbours and access.",
 '''  <h2>Start with the passage by the kitchen</h2>
  <p>Look at the back of a typical Bishopston terrace and you will see the kitchen sticking out in its own narrow wing, with a strip of paving next to it. That strip is the side return. Building over it widens the kitchen, usually enough for a table or an island.</p>
  <p>Go past the end of the wing as well and it becomes a <a href="/extensions/wraparound/">wrap-around</a>, which needs a planning application on almost any terrace. Our guide to <a href="/guides/side-return-extensions-bristol-terraces/">side return extensions for Bristol terraces</a> has the measurements and the drawings.</p>

  <h2>Then look up</h2>
  <p>A mid-terrace roof has a front slope and a back slope with party walls each side. A <a href="/loft-conversions/dormer/">rear dormer</a> uses the back slope and gives you a proper bedroom with standing height. The limit for a terrace is 40 cubic metres, less than a semi gets, and it includes anything a previous owner added.</p>

  <h2>Getting everything in and out</h2>
  <p>This is what makes a terrace different. If there is no lane or side gate, every bag of soil goes out through the hall and every block comes in the same way. So before we price a Bishopston job we want to know:</p>
  <ul>
    <li>Is there a back lane, and will a small digger fit down it?</li>
    <li>Where can a skip go, and does it need a council permit?</li>
    <li>Can the steel come through the house in one length, or should the engineer design it in bolted sections?</li>
    <li>Which floors, doors and stairs need covering, and for how long?</li>
  </ul>

  <h2>Two neighbours, two notices</h2>
  <p>A mid-terrace has a neighbour on both sides, and a loft conversion normally rests steels on both party walls. That means a party wall notice to each. Knock on the door and show them the drawings before the letter arrives.</p>

  <h2>Conservation areas near Gloucester Road</h2>
  <p>Two areas matter here. The Gloucester Road Conservation Area covers the southern stretch of the road, roughly from the Arches up to the old Bristol North Baths, with some of the streets beside it. Further east there is the Ashley Down Conservation Area. Inside either one, filling in a side return or adding a dormer needs a planning application. Many Bishopston streets are in neither.</p>
  <p>If you are a landlord, turning a family house into a small shared house (three to six people) has needed planning permission across Bishopston since June 2020 at the latest.</p>

  <h2>Work nearby</h2>
  <p>Our closest case study is <a href="/projects/metford-place/">Metford Place</a> in Redland, a 7 m rear extension with a steel ridge beam.</p>''',
 [("Can you build a side return if there is no rear access?", "Yes. Materials and waste go through the house, so it takes more labour and more protection. We allow for it in the programme from the start."),
  ("How wide does a side return need to be?", "Even a narrow passage helps, because you also gain the thickness of the old kitchen wall once the steel is in. Measure from the kitchen wall to the boundary at its narrowest point."),
  ("Can I extend and convert the loft at the same time?", "Yes. You share the scaffolding, building control visits and disruption. The catch is that most of the house is a building site at once, so some families do the loft first and the kitchen a year later.")],
 f"{IMG}/beverley-gardens/after-kitchen-rooflights.jpg?v=20261202")

page("/areas/horfield/",
 "Extensions & Lofts in Horfield | Cherry Design & Build",
 "Extending in Horfield, Bristol: which project suits a terrace, a 1930s semi or an ex-council house, and the HMO rule that changes on 1 January 2027.",
 [("Horfield", "/areas/horfield/")],
 "BS7 · Semis · Terraces · Ex-council houses",
 "Extensions and loft conversions in Horfield",
 "Horfield has at least three kinds of house within a short walk of each other, and each one extends in its own way. Find yours below.",
 '''  <h2>Which house have you got?</h2>
  <div class="tablewrap"><table class="utable"><thead><tr><th>Your house</th><th>What usually works</th><th>Check first</th></tr></thead><tbody>
  <tr><td>Older terrace near Gloucester Road</td><td><a href="/extensions/side-return/">Side return</a> or rear dormer</td><td>How far the kitchen wing sticks out</td></tr>
  <tr><td>1930s semi with a hipped roof</td><td><a href="/loft-conversions/hip-to-gable/">Hip-to-gable loft</a> or rear extension</td><td>Head height at the ridge</td></tr>
  <tr><td>1920s or 1930s council-built house</td><td><a href="/extensions/rear/">Rear extension</a>, often with a wide garden to use</td><td>What the walls are made of</td></tr>
  </tbody></table></div>

  <h2>Ex-council houses: find out how yours was built</h2>
  <p>The council bought land in Horfield in 1918 and built a large estate between the wars. Most of Bristol's houses from that programme are ordinary brick. Some in Horfield were an experiment in precast concrete, known as Parkinson houses, and those have since been demolished or heavily refurbished.</p>
  <p>If yours might be one, tell us before you spend money on drawings. A structural engineer needs to know what they are fixing a steel to, and your mortgage lender may have questions too. The title documents or the council's repair records usually settle it.</p>

  <h2>A loft we finished just up the road</h2>
  <p>Our latest loft was a hip-to-gable with a rear dormer at <a href="/projects/wades-road/">Wades Road in Filton</a>, a few minutes north of Horfield. Building control signed it off with a final certificate in October 2026. The same roof shape is all over Horfield's 1930s streets.</p>

  <h2>Planning in Horfield</h2>
  <ul>
    <li><b>Conservation areas:</b> there are none in Horfield ward itself. The nearest is Ashley Down, to the south. So most houses here keep their full permitted development rights.</li>
    <li><b>Which council:</b> Horfield is Bristol. Cross into Filton and it is South Gloucestershire, with a different planning team. On streets near the boundary, check which one sends your council tax bill.</li>
    <li><b>Shared houses:</b> converting a family home into a small HMO already needs planning permission in much of Horfield, and a new direction for Southmead and Horfield starts on 1 January 2027.</li>
  </ul>
  <p>Living near Southmead Hospital or on a bus route? Parking and deliveries are worth planning too. A skip on the road needs a permit, and a delivery lorry needs somewhere to stop.</p>''',
 [("Can I extend an ex-council house in Horfield?", "Usually yes, the same as any other house. Check the deeds first, because some former council houses have a covenant that means you must ask the council's permission as well as planning."),
  ("How much head height do I need for a loft in a 1930s semi?", "As a guide, about 2.2 m from the top of the ceiling joists to the underside of the ridge. Measure it from the loft hatch and send us the number."),
  ("Is Horfield in a conservation area?", "No part of Horfield ward is. Ashley Down, just south, has one.")],
 "/assets/site/loft-3d-concept.jpg?v=20261223")

page("/areas/staple-hill/",
 "Extensions & Lofts, Staple Hill | Cherry Design & Build",
 "Extending a house in Staple Hill: why you apply to South Gloucestershire and not Bristol, old coal workings, and what suits a Victorian terrace.",
 [("Staple Hill", "/areas/staple-hill/")],
 "BS16 · South Gloucestershire",
 "Extensions and loft conversions in Staple Hill",
 "Staple Hill has a Bristol postcode but a different council, and it sits on an old coalfield. Both affect how you plan an extension.",
 '''  <h2>Your council is South Gloucestershire</h2>
  <p>The city boundary runs between Staple Hill and Fishponds. On the Staple Hill side, planning applications go to South Gloucestershire Council. If you have been reading Bristol City Council's guidance, some of it won't apply to you.</p>
  <p>The good news is that South Gloucestershire has no conservation area in Staple Hill, and its extra controls on shared houses cover parts of Filton and Stoke Park, not here. So most houses keep the normal national allowances:</p>
  <ul>
    <li>3 m out from the back of a terrace or semi, 4 m on a detached house, at one storey</li>
    <li>up to 6 m or 8 m if the council confirms it through the neighbour consultation scheme</li>
    <li>40 cubic metres of extra roof on a terrace, 50 on anything else</li>
  </ul>
  <p>Flats don't get these rights. Neither do houses where an earlier planning permission took them away, which is worth checking on newer estates.</p>

  <h2>What suits a Staple Hill terrace</h2>
  <p>The streets off the High Street are mainly Victorian and Edwardian terraces. Two projects come up most:</p>
  <p><b>A kitchen across the back.</b> Where the garden is long enough, a single-storey <a href="/extensions/rear/">rear extension</a> with rooflights gives you the most space for the least complication.</p>
  <p><b>A bedroom in the roof.</b> A <a href="/loft-conversions/dormer/">rear dormer</a> leaves the garden alone, which matters on a smaller plot.</p>
  <p>Not sure which? Our guide compares <a href="/guides/loft-conversion-or-extension/">a loft conversion and an extension</a> side by side.</p>

  <h2>Old coal workings</h2>
  <p>Mangotsfield, Soundwell and Kingswood were mining villages, and Mangotsfield's last pit closed in 1907. Most houses are unaffected, but you should look before you dig. The Mining Remediation Authority has a free online map that shows whether your address is in a "development high risk area".</p>
  <p>If it is, building control may ask for a coal mining risk assessment, and the foundations may need a different design. If the work could disturb old workings or coal, you also need a permit from the Authority. It is much better to find this out at the drawing stage than with a digger in the garden.</p>

  <h2>Work we can show you</h2>
  <p>The nearest finished extension on our site is in <a href="/projects/brislington/">Brislington</a>: a timber-frame rear extension about 4 m deep and 9 m wide, with a flat roof, rooflights and an open kitchen diner.</p>''',
 [("Do I apply to Bristol or South Gloucestershire for a house in Staple Hill?", "South Gloucestershire Council. Nearby Fishponds is in Bristol, so check your council tax bill if you are close to the boundary."),
  ("Is Staple Hill in a conservation area?", "No. South Gloucestershire has 30 conservation areas and Staple Hill is not one of them. Individual listed buildings still need consent."),
  ("Do I need a mining report to extend my house?", "Only if the map puts you in a high risk area or building control asks for one. Checking the map is free. A CON29M report is for buying a house and isn't meant for building work.")],
 f"{IMG}/brislington/after-rear.jpg?v=20261202")

service = lambda name, typ, path: {"@type": "Service", "name": name, "serviceType": typ, "provider": {"@id": BASE + "/#business"}, "areaServed": [{"@type": "City", "name": "Bristol"}, {"@type": "AdministrativeArea", "name": "South Gloucestershire"}], "url": BASE + path}

page("/new-builds/",
 "New Build Homes in Bristol | Cherry Design & Build",
 "Building one home or a small scheme in Bristol or South Gloucestershire: feasibility, planning, building regulations, warranty and the build with one team.",
 [("New builds", "/new-builds/")],
 "Single plots · Small schemes · Self-build",
 "New build homes in Bristol",
 "Got a plot, a big side garden or a site with a garage on it? We can take it from a first look through planning and the build to sign-off.",
 '''  <h2>One team from plot to handover</h2>
  <p>A new home has more moving parts than an extension: planning, services, energy calculations, a warranty, building control and the build itself. We run it as one project, as Principal Designer and Principal Contractor, so there is one programme and one person to call.</p>

  <h2>What we handle</h2>
  <ul>
    <li><b>Feasibility:</b> what the plot can take, access, trees, drains and a build cost for your sums</li>
    <li><b>Planning:</b> the drawings, the application and any conditions that come with the permission</li>
    <li><b>Building regulations:</b> full plans, structural design by an independent engineer, energy calculations and building control</li>
    <li><b>Services:</b> water, drainage and electricity connections. Apply early, because these can hold up a finished house</li>
    <li><b>Warranty:</b> registering the home and arranging the inspections</li>
    <li><b>The build:</b> foundations to finishes, through to the completion certificate</li>
  </ul>

  <h2>Rules that changed recently</h2>
  <p>If your plans have been sitting in a drawer, check these before you carry on.</p>
  <ul>
    <li><b>Energy rules, 24 March 2027.</b> New building regulations (the Future Homes Standard) start on this date. New homes will need on-site renewable electricity, usually solar panels, and low-carbon heating. The current rules only apply if your building control application goes in before then and work starts by 24 March 2028.</li>
    <li><b>Wildlife rules, 6 August 2026.</b> Sites of 0.2 hectares or less no longer have to meet the 10% biodiversity net gain rule, unless they affect a priority habitat. The separate exemption for self-build has gone, so a bigger self-build plot is now caught.</li>
    <li><b>Community Infrastructure Levy.</b> A new home in Bristol is liable whatever its size. If you are going to live in it you can apply for the self-build exemption, but you must have it, and send the council a commencement notice, before any work starts. You then need to live there for three years.</li>
  </ul>

  <h2>Self-builders and developers</h2>
  <p>We build to the same standard whether you are moving in or selling. Developers can test a deal first with our <a href="/developers/">investment calculator</a>.</p>
  <blockquote class="pj-quote">&ldquo;Very pleased with the quality. He is skillful, knowledgeable, and very helpful during the process. Absolute pleasure to work with and highly recommended!&rdquo;<cite>JiangYing Xu, GHL Properties Ltd · New build, Bedminster · Google review ★★★★★</cite></blockquote>

  <h2>How to start</h2>
  <p>Send us the address or a pin on a map, any drawings you have and a rough idea of what you want. We start with a free 15-minute call, then visit the site. New builds are priced from the site, the design and the ground conditions, so the online calculator doesn't cover them.</p>''',
 [("Does a new build home need a warranty?", "If you or a buyer will need a mortgage, yes in practice. Lenders expect at least 10 years' cover from a provider they accept. Sort it out before work starts, because the provider inspects as the house goes up."),
  ("How long does planning take for a single house?", "The council's target is 8 weeks from a valid application for up to nine homes, and 13 weeks for a bigger scheme. Allow extra time before that for surveys and drawings, and after it to clear any conditions."),
  ("Can I build a house in my garden?", "Sometimes. It depends on access, parking, privacy, trees and how the plot sits in the street. It always needs planning permission. A feasibility check is the cheapest way to find out."),
  ("Can I build under the current energy rules?", "Only if your building control application is in before 24 March 2027 and work starts before 24 March 2028. If you are starting design now, plan for the new rules.")],
 f"{IMG}/metford-place/during-blockwork.jpg?v=20261204", ctas=CALL, nodes=[service("New build homes in Bristol", "New home construction", "/new-builds/")])

page("/repairs/",
 "Building Repairs in Bristol | Cherry Design & Build",
 "Roof repairs, brickwork, plastering, render, patios and fencing in Bristol, and when a repair needs building control. Send photos and book a free call.",
 [("Repairs and smaller jobs", "/repairs/")],
 "Roofing · Brickwork · Plastering · Render · Patios",
 "Building repairs and smaller jobs in Bristol",
 "Not every job is an extension. Send us a few photos and we'll tell you whether it's one for us.",
 '''  <h2>Who does the work</h2>
  <p>Russ started out as a bricklayer, plasterer and roofer, cutting roofs by hand, before starting the business in 2016. Repairs are the trades he learned on.</p>

  <h2>Jobs we take on</h2>
  <ul>
    <li>Roof repairs and replacement roofs</li>
    <li>Brickwork, garden walls and steps</li>
    <li>Plastering, render and insulated render</li>
    <li>Patios, paths and fencing</li>
    <li>Porches, windows and doors</li>
    <li>Kitchens and flooring</li>
  </ul>
  <p>Doing several of these at once? Have a look at <a href="/refurbishments/">whole-house refurbishments</a>. If it's the garage you want to use, see <a href="/garage-conversions/">garage conversions</a>.</p>

  <h2>When a repair needs building control</h2>
  <p>Small repairs don't. Bigger ones can, and it catches people out when they come to sell. You will normally need approval if you:</p>
  <ul>
    <li>re-cover half the roof or more, or change to a much heavier covering such as slate to concrete tile</li>
    <li>re-render or re-clad 25% or more of an outside wall, which usually means adding insulation too</li>
    <li>take out or alter anything structural, such as a chimney breast or a load-bearing wall</li>
  </ul>
  <p>For paving over a front garden, you need planning permission if it's more than 5 square metres and the rain can't soak away. Permeable paving, or draining it to a flower bed, avoids that. Conservation areas can be stricter, especially on render and front walls.</p>

  <h2>What clients said</h2>
  <blockquote class="pj-quote">&ldquo;Very professional and couldn't do enough for me, very polite and clean. Would highly recommend this company for any work.&rdquo;<cite>Lee Curtis · Patio and fencing · Google review ★★★★★</cite></blockquote>
  <blockquote class="pj-quote">&ldquo;Russ has done several jobs over the years for me and I have always been happy with his work. He is friendly and reliable.&rdquo;<cite>Zhila Safaei · Repeat client · Google review ★★★★★</cite></blockquote>

  <h2>What to send us</h2>
  <p>A photo from further back, a photo close up, your postcode and how long it has been like that. For a leak, add a photo of the ceiling below. That is usually enough for a useful first call. We then visit if needed and give you a written price before any work starts.</p>''',
 [("Do you take on small jobs?", "Yes, when they fit our trades and our programme. Send photos and we'll tell you straight away if it isn't one for us."),
  ("Will the price change once you start?", "Not without you agreeing. If we find something hidden, such as rotten timber under a roof, we stop, show you and agree the extra work first."),
  ("Can I get an instant price for a repair?", "No, the online calculator only covers extensions and lofts. Repairs need photos or a visit.")],
 f"{IMG}/beverley-gardens/after-extension.jpg?v=20261202", ctas=CALL, nodes=[service("Building repairs in Bristol", "Building repairs and maintenance", "/repairs/")])
