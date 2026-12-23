"""Builds the area page and the area guide from the garden-rooms page shell.
Run from repo root, then tools/add_media_band.py."""
import re, json, os
shell = open("garden-rooms/index.html").read()
head_end = shell.index('<main id="main">')
foot = shell[shell.index("</main>"):]
cta = re.search(r'<section class="cta">.*?</section>', shell, re.S).group(0)
BASE = "https://cherrydesignandbuild.co.uk"

def page(path, title, desc, crumbs, kicker, h1, sub, body, faqs, og):
    h = shell[:head_end]
    t = title.replace("&", "&amp;")
    h = re.sub(r"<title>.*?</title>", f"<title>{t}</title>", h)
    h = re.sub(r'(name="description" content=")[^"]*', lambda m: m.group(1) + desc, h)
    h = re.sub(r'(property="og:description" content=")[^"]*', lambda m: m.group(1) + desc, h)
    h = re.sub(r'(property="og:title" content=")[^"]*', lambda m: m.group(1) + t, h)
    h = re.sub(r'(rel="canonical" href=")[^"]*', lambda m: m.group(1) + BASE + path, h)
    h = re.sub(r'(property="og:url" content=")[^"]*', lambda m: m.group(1) + BASE + path, h)
    h = re.sub(r'(property="og:image" content=")[^"]*', lambda m: m.group(1) + BASE + og, h)
    ld = json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>', h, re.S).group(1))
    graph = [g for g in ld["@graph"] if g["@type"] == "HomeAndConstructionBusiness"]
    items = [{"@type": "ListItem", "position": 1, "name": "Home", "item": BASE + "/"}]
    for i, (n, u) in enumerate(crumbs, 2): items.append({"@type": "ListItem", "position": i, "name": n, "item": BASE + u})
    graph.append({"@type": "BreadcrumbList", "itemListElement": items})
    if faqs: graph.append({"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub(r"<[^>]+>", "", a)}} for q, a in faqs]})
    h = re.sub(r'<script type="application/ld\+json">.*?</script>', '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False) + "</script>", h, flags=re.S)
    cr = '<a href="/">Home</a> <span>/</span> ' + " <span>/</span> ".join(
        (f'<span aria-current="page">{n}</span>' if i == len(crumbs) - 1 else f'<a href="{u}">{n}</a>') for i, (n, u) in enumerate(crumbs))
    faq_html = ""
    if faqs:
        faq_html = '<section class="band alt"><div class="in faq"><h2>Frequently asked questions</h2>' + "".join(
            f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in faqs) + "</div></section>\n"
    main = f'''<main id="main">
<section class="phero"><div class="in"><nav class="crumbs" aria-label="Breadcrumb">{cr}</nav><p class="kicker">{kicker}</p><h1>{h1}</h1><p class="sub">{sub}</p>
  <div class="ctas"><a class="btn" href="/contact/">Book a free call</a><a class="btn ghost" href="/#price">Get an instant price</a></div></div></section>

<section class="band"><div class="in prose">
{body}
</div></section>
{faq_html}{cta}'''
    os.makedirs(path.strip("/"), exist_ok=True)
    open(path.strip("/") + "/index.html", "w").write(h + main + foot)
    print("wrote", path)

CA_RULES = '''<ul>
    <li>a side extension</li>
    <li>a rear extension of more than one storey</li>
    <li>cladding the outside walls (render, stone, timber or tiles)</li>
    <li>a dormer or any other roof extension</li>
    <li>the larger single-storey rear extension route (up to 6 m, or 8 m detached) using prior approval</li>
  </ul>'''

page("/areas/westbury-on-trym/",
 "Extensions and Loft Conversions in Westbury-on-Trym | Cherry Design & Build",
 "Extensions, lofts and garage conversions in Westbury-on-Trym, Bristol: local planning rules, the conservation area, and two of our finished jobs.",
 [("Areas", "/areas/westbury-on-trym/"), ("Westbury-on-Trym", "/areas/westbury-on-trym/")][1:],
 "Extensions · Lofts · Garage conversions · Planning",
 "Extensions in Westbury-on-Trym",
 "We have designed and built two big projects in Westbury-on-Trym, and we are based nearby in Brentry. Here is what we know about building here.",
 '''  <h2>Our jobs in Westbury-on-Trym</h2>
  <p><a href="/projects/falcondale-road/">Falcondale Road</a>: a two-storey side extension built over the old garage, a new roof across the whole house, and the house insulated and rendered. We were Principal Designer and Principal Contractor, and Building Control issued the final certificate in March 2024.</p>
  <p><a href="/projects/beverley-gardens/">Beverley Gardens</a>: a detached family home taken from design to completion. A single-storey rear extension with rooflights, a green Shaker kitchen, the garage converted into an insulated outbuilding, and a new patio and fencing.</p>
  <p>Both started with a garage at the side. Building over a garage, or converting it, is often the cheapest way to add space here because the footprint is already there.</p>

  <h2>Planning in Westbury-on-Trym</h2>
  <p>Bristol City Council is the planning authority. The first thing to check is whether your house is inside the <strong>Westbury-on-Trym Conservation Area</strong>, which covers the old village centre. The council adopted its character appraisal for the area in July 2015, and planning officers use it when they look at applications there.</p>
  <p>Inside a conservation area, the rules for building without a planning application (permitted development) are tighter. You will normally need to apply for:</p>
  ''' + CA_RULES + '''
  <p>Outside the conservation area the usual national rules apply. On a semi or terrace a single-storey rear extension can usually go 3 m deep without an application, 4 m on a detached house, and up to 6 m or 8 m with prior approval from the council. A loft can usually add up to 50 cubic metres on a semi or detached house.</p>
  <p>Landlords should also know that nearby Westbury Park gets a new Article 4 direction from 1 January 2027, which means turning a family house into a small HMO there will need planning permission.</p>
  <p>Planning permission and building regulations are separate. Even when you don't need planning, almost every extension and loft conversion needs building regulations approval, and work on a shared wall needs a party wall notice.</p>

  <h2>What we do in Westbury-on-Trym</h2>
  <p><a href="/extensions/">Extensions</a> (rear, side and two-storey), <a href="/loft-conversions/">loft conversions</a>, <a href="/garage-conversions/">garage conversions</a>, <a href="/refurbishments/">whole-house refurbishments</a>, and <a href="/planning-design/">planning and building regulations drawings</a> on their own if you already have a builder.</p>
  <p>We also work across the neighbouring areas: Henleaze, Stoke Bishop, Westbury Park, Southmead, Brentry and Henbury.</p>''',
 [("Is my house in the Westbury-on-Trym Conservation Area?", "It covers the old village centre and the streets around it. Bristol City Council publishes the boundary map with the character appraisal. Tell us your address on a free call and we will check it for you."),
  ("Do I need planning permission for an extension in Westbury-on-Trym?", "Outside the conservation area, many single-storey rear extensions and lofts can go ahead under permitted development. Inside it, side extensions, two-storey rear extensions, dormers and cladding normally need a planning application."),
  ("How long does a planning application take in Bristol?", "Councils aim to decide householder applications within 8 weeks of validating them. Add a few weeks before that for the survey and drawings."),
  ("Do you only work in Westbury-on-Trym?", "No. We work across Bristol and South Gloucestershire, and we are based in Brentry, close by.")],
 "/assets/projects/falcondale-road/after-dusk.jpg?v=20261202")

page("/guides/extending-in-redland/",
 "Extending a House in Redland, Bristol | Cherry Design & Build",
 "Extending a house in Redland, Bristol: the Cotham and Redland Conservation Area, Article 4 rules on front walls and HMOs, party walls and building regs.",
 [("Guides", "/guides/extending-in-redland/"), ("Extending in Redland", "/guides/extending-in-redland/")][1:],
 "Guide · Redland, Bristol",
 "Extending a house in Redland",
 "Redland has some of Bristol's best Victorian and Edwardian houses, and some of its tighter planning rules. This is what to check before you draw anything.",
 '''  <h2>1. Check if you are in the conservation area</h2>
  <p>Much of Redland sits inside the <strong>Cotham and Redland Conservation Area</strong>. Bristol City Council adopted its character appraisal on 1 September 2011, and officers use it to judge whether a change fits the street.</p>
  <p>Inside a conservation area you lose some of the permitted development rights other houses have. You will normally need a planning application for:</p>
  ''' + CA_RULES + '''
  <p>A single-storey rear extension within the normal limits (3 m on a semi or terrace, 4 m detached) can still go ahead without an application if it meets the other conditions. Rooflights are often fine too. Anything you can see from the street gets more attention.</p>

  <h2>2. Front walls and parking: the Article 4 direction</h2>
  <p>Since 4 November 2012 an Article 4 direction has covered the Cotham and Redland Conservation Area. It means you need planning permission to knock down a front garden wall, fence, gate or other boundary, and to lay a hard standing. If your plans include opening up the front garden for parking, raise it early.</p>
  <p>A separate Article 4 direction has covered Redland since October 2012 for houses in multiple occupation, so converting a family house into a small HMO needs planning permission. That matters if you are buying to let.</p>

  <h2>3. Party walls</h2>
  <p>Most Redland houses are terraced or semi-detached, so most extensions touch a party wall. Under the Party Wall etc. Act 1996 you must give your neighbours notice: at least two months before work on the party wall itself, and at least one month before digging foundations within 3 m of their building. Neighbours can agree, or appoint a surveyor. Sending the notices while the drawings are being done keeps the start date on track.</p>

  <h2>4. Building regulations</h2>
  <p>Planning is about how it looks. Building regulations are about how it is built: foundations, steel, insulation, drainage, fire safety and ventilation. Almost every extension and loft needs approval, whether or not you need planning. We do both sets of drawings and act as Principal Designer.</p>

  <h2>5. What it looks like in practice</h2>
  <p>Our <a href="/projects/metford-place/">Metford Place</a> job in Redland is a 7 m single-storey rear extension with a steel-supported pitched roof, opening into a new kitchen and living space. The film on this page follows it from digging the foundations to the finished room.</p>

  <h2>A short checklist</h2>
  <ol>
    <li>Find out whether your house is in the conservation area.</li>
    <li>Decide what you want, then check whether it needs a planning application.</li>
    <li>Get the drawings done: planning first if needed, then building regulations.</li>
    <li>Send party wall notices while the drawings are being done.</li>
    <li>Book the build once approvals are in.</li>
  </ol>
  <p>If you'd like us to check your house, <a href="/contact/">book a free call</a>. It's a 15-minute phone call, and we'll tell you what applies to your address.</p>''',
 [("Is all of Redland in a conservation area?", "No, but much of it is in the Cotham and Redland Conservation Area. The council publishes the boundary with the character appraisal, and we can check your address on a free call."),
  ("Can I build a rear extension in Redland without planning permission?", "Often, if it is single-storey and within the normal size limits. Side extensions, two-storey rear extensions and dormers inside the conservation area normally need a planning application."),
  ("Can I take down my front wall to park a car?", "In the Cotham and Redland Conservation Area you need planning permission to demolish a front boundary wall or lay a hard standing, because of the Article 4 direction in force since 2012."),
  ("Do I need a party wall agreement?", "If you are building on or near a shared wall, you must serve notice under the Party Wall etc. Act 1996. If your neighbour agrees in writing, you don't need a surveyor.")],
 "/assets/projects/metford-place/after-living-kitchen.jpg?v=20261204")
