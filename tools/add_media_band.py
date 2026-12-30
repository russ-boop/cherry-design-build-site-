"""Adds one photo + one Reel band to each page (idempotent: replaces an existing media band).
Run from the repo root: python3 tools/add_media_band.py [page ...]   (no pages named = all)"""
import re, sys
V = "20261223"
P = "/assets/projects"
# Reel captions match the approved social posts (P016-P025)
REELS = {
 "p016": "Planning fact: going past 3 metres at the back",
 "p017": "Bifolds or sliding doors?",
 "p018": "Planning quiz: two storeys on the back of a semi",
 "p019": "From a line drawing to the finished build",
 "p020": "Beverley Gardens, in the client's own words",
 "p021": "How much a loft can add without a planning application",
 "p022": "Falcondale Road: same room, before and after",
 "p023": "No planning needed? Three things to check first",
 "p024": "A client who came back to us more than once",
 "p025": "A rear extension in six stages, Redland",
}
# page: (reel, photo base, photo alt, photo caption, heading, text, link, link text)
PAGES = {
 "extensions": ("p025", f"{P}/beverley-gardens/after-extension", "Finished rear extension at Beverley Gardens, Westbury-on-Trym", "Beverley Gardens, Westbury-on-Trym",
   "See one go up", "Every extension goes through the same six stages: dig, steel, walls, roof, insulate, finish. The film shows each one on our Redland job.", "/projects/", "See our case studies"),
 "extensions/rear": ("p016", f"{P}/metford-place/after-living-kitchen", "Open-plan kitchen and living space in the Metford Place rear extension, Redland", "Metford Place, Redland",
   "How far can you go at the back?", "On a semi or terrace you can usually go 3 m without a planning application, and up to 6 m with prior approval, which gives your neighbours a say. The film explains it in 15 seconds.", "/planning-design/", "Planning and drawings"),
 "extensions/side-return": ("p017", f"{P}/beverley-gardens/after-kitchen-rooflights", "Kitchen extension with rooflights at Beverley Gardens", "Beverley Gardens kitchen",
   "Bifolds or sliding?", "Bifolds fold right back and open almost the whole wall. Sliding doors keep bigger panes and slimmer frames when shut. Decide early, because it changes the opening and the steel.", "/real-cost-of-building/", "What affects the price"),
 "extensions/wraparound": ("p019", f"{P}/brislington/after-rear", "Finished timber-frame rear extension in Brislington", "Brislington rear extension",
   "Drawn, seen in 3D, then built", "A wrap-around changes the whole ground floor, so you see it in 3D before anything is ordered. It is much cheaper to change your mind on a drawing than on site.", "/#price", "Draw yours and get a price"),
 "extensions/double-storey": ("p018", f"{P}/falcondale-road/after-dusk", "Two-storey side extension at Falcondale Road at dusk", "Falcondale Road, Westbury-on-Trym",
   "Does two storeys need planning?", "Often, yes. Without it, a two-storey rear extension has to stay within 3 m deep and 7 m from the back boundary, with matching materials. The film runs through the rules.", "/planning-design/", "Planning and drawings"),
 "loft-conversions": ("p021", "/assets/site/loft-3d-concept", "3D concept of a dormer loft conversion with a Juliet balcony", "3D concept: dormer loft with a Juliet balcony",
   "Need another bedroom? Look up", "A semi or detached house can often add up to 50 cubic metres in the roof without a planning application, or 40 on a terrace. The film shows what that looks like.", "/planning-design/", "Planning and drawings"),
 "guides/loft-conversion-cost-bristol": ("p021", "/assets/site/loft-3d-concept", "3D concept of a dormer loft conversion with a Juliet balcony", "3D concept: dormer loft with a Juliet balcony",
   "See how much a loft can add", "Up to 50 cubic metres on a semi or detached house, 40 on a terrace, usually without a planning application.", "/loft-conversions/", "Loft conversions"),
 "loft-conversions/dormer": ("p021", "/assets/site/loft-3d-concept", "3D concept of a rear dormer loft conversion with a Juliet balcony", "3D concept: rear dormer with a Juliet balcony",
   "How big can a dormer be?", "Up to 50 cubic metres on a semi or detached house, 40 on a terrace, counting anything added to the roof before. Nothing higher than the ridge, and nothing on the front slope.", "/planning-design/", "Planning and drawings"),
 "loft-conversions/hip-to-gable": ("p021", "/assets/site/loft-3d-concept", "3D concept of a loft conversion on a semi-detached house", "3D concept: loft conversion on a semi",
   "How much roof you can add", "A hip-to-gable counts towards the same 50 cubic metre allowance as a dormer on a semi. If you want both, we check the numbers before drawing.", "/planning-design/", "Planning and drawings"),
 "loft-conversions/mansard": ("p021", "/assets/site/loft-3d-concept", "3D concept of a loft conversion with a Juliet balcony", "3D concept: loft conversion",
   "Planning and the roof", "A mansard usually needs a planning application, unlike most dormers. The film shows what you can usually add without one, so you can compare.", "/planning-design/", "Planning and drawings"),
 "loft-conversions/rooflight": ("p021", "/assets/site/loft-3d-concept", "3D concept of a loft conversion with rooflights and a dormer", "3D concept: loft conversion",
   "The simplest way into the roof", "Rooflights keep the roof shape as it is, so they rarely need planning. If you need more head height, a dormer is the next step up.", "/loft-conversions/dormer/", "Dormer loft conversions"),
 "garage-conversions": ("p020", f"{P}/beverley-gardens/after-kitchen", "New kitchen at Beverley Gardens after the garage conversion and extension", "Beverley Gardens, Westbury-on-Trym",
   "A garage conversion we finished", "At Beverley Gardens we converted the garage and built a new kitchen. The film shows the finished job with the client's Google review, word for word.", "/projects/beverley-gardens/", "See the project"),
 "garden-rooms": ("p019", "/assets/site/garden-room-roof", "Garden room under construction with a fibreglass roof and timber frame", "One of our garden rooms: timber frame and fibreglass roof",
   "Built like a building", "Our garden rooms are framed, insulated and roofed like an extension, not a shed. Every one starts as a drawing you can change before we build.", "/contact/", "Book a free call"),
 "planning-design": ("p023", f"{P}/brislington/during-ceiling", "Ceiling joists going in on the Brislington extension", "Brislington, during the build",
   "No planning needed? Check three things", "Building regulations approval, a party wall notice if you are building near next door, and a lawful development certificate as proof. The film covers all three.", "/contact/", "Book a free call"),
 "building-methods": ("p025", f"{P}/metford-place/during-roof", "Roof going on the Metford Place extension in Redland", "Metford Place, roof stage",
   "Six stages, one job", "Dig, steel, walls, roof, insulate, finish. This is our Redland job, a 7 m rear extension with a steel ridge beam.", "/projects/metford-place/", "See the project"),
 "real-cost-of-building": ("p019", f"{P}/falcondale-road/during-steel-frame", "Steel frame going up at Falcondale Road", "Falcondale Road, steel frame",
   "Where the budget is decided", "Most of the cost is fixed at the drawing stage: the size, the glass, the steel. That is why we show you the design in 3D before you commit.", "/#price", "Get an instant price"),
 "developers": ("p022", f"{P}/brislington/after-side", "Rendered side of the finished Brislington extension", "Brislington, finished",
   "Before and after", "Bare plasterboard and a concrete floor, then a finished dining room with a vaulted ceiling. Falcondale Road, Westbury-on-Trym.", "/projects/", "See our case studies"),
 "estate-agents": ("p022", f"{P}/falcondale-road/after-side", "Side of the finished two-storey extension at Falcondale Road", "Falcondale Road, Westbury-on-Trym",
   "Same room, before and after", "The kind of change that shows up on a valuation. Falcondale Road: a two-storey side extension with new steelwork and a vaulted dining room.", "/projects/falcondale-road/", "See the project"),
 "refurbishments": ("p022", f"{P}/falcondale-road/after-lounge", "Finished lounge at Falcondale Road", "Falcondale Road lounge",
   "Same room, before and after", "From bare plasterboard to a finished room. Most refurbishments go through the same steps: strip out, first fix, plaster, second fix, decorate.", "/projects/falcondale-road/", "See the project"),
 "contact": ("p024", f"{P}/beverley-gardens/after-garden-panorama", "Garden and finished rear extension at Beverley Gardens", "Beverley Gardens, Westbury-on-Trym",
   "Would you use the same builder twice?", "Some of our clients have. Rated 5.0 on Google from 23 reviews.", "/projects/", "See our work"),
 "press": ("p019", f"{P}/falcondale-road/after-front", "Finished two-storey side extension at Falcondale Road, Westbury-on-Trym", "Falcondale Road, Westbury-on-Trym",
   "How we work", "Every job starts as a drawing, is checked in 3D, then built by our own team.", "/about/", "About us"),
 "about": ("p020", f"{P}/beverley-gardens/after-extension-2", "Finished rear extension at Beverley Gardens", "Beverley Gardens, Westbury-on-Trym",
   "In a client's own words", "A finished kitchen and garage conversion, with the client's Google review word for word.", "/projects/beverley-gardens/", "See the project"),
 "projects": ("p025", f"{P}/metford-place/during-blockwork", "Blockwork going up at Metford Place, Redland", "Metford Place, blockwork",
   "Six stages of a build", "Dig, steel, walls, roof, insulate, finish, all filmed on our Redland job.", "/projects/metford-place/", "See the project"),
 "projects/falcondale-road": ("p022", f"{P}/falcondale-road/after-dusk-2", "Falcondale Road at dusk", "Falcondale Road at dusk",
   "Same room, before and after", "The side extension's dining room, from bare plasterboard to finished.", "/#price", "Get an instant price"),
 "projects/beverley-gardens": ("p020", f"{P}/beverley-gardens/after-kitchen-rooflights", "Kitchen with three rooflights at Beverley Gardens", "Kitchen with three rooflights",
   "The finished job, in 16 seconds", "With the client's Google review, word for word.", "/#price", "Get an instant price"),
 "projects/metford-place": ("p025", f"{P}/metford-place/during-vaulted-ceiling", "Vaulted ceiling taking shape at Metford Place", "Vaulted ceiling stage",
   "This job in six stages", "Dig, steel, walls, roof, insulate, finish.", "/#price", "Get an instant price"),
 "areas/westbury-on-trym": ("p022", f"{P}/falcondale-road/after-front", "Finished two-storey side extension at Falcondale Road, Westbury-on-Trym", "Falcondale Road, Westbury-on-Trym",
   "Falcondale Road, before and after", "The dining room in the new side extension, from bare plasterboard to finished.", "/projects/falcondale-road/", "See the project"),
 "areas/henleaze": ("p018", f"{P}/falcondale-road/after-side", "Finished two-storey side extension at Falcondale Road, next to Henleaze", "Falcondale Road, Westbury-on-Trym",
   "Going up two storeys?", "A two-storey side extension always needs a planning application. The film covers the other common question: two storeys on the back.", "/extensions/double-storey/", "Two-storey extensions"),
 "areas/redland": ("p025", f"{P}/metford-place/during-roof", "Pitched roof going on the Metford Place extension in Redland, with a steel ridge beam", "Metford Place, the roof going on",
   "Metford Place, stage by stage", "The red steel in the photo is the ridge beam. It carries the rafters, so the ceiling below can follow the slope.", "/projects/metford-place/", "See the project"),
 "areas/bishopston": ("p017", f"{P}/beverley-gardens/after-kitchen-rooflights", "Kitchen extension with rooflights in a sloping roof at Beverley Gardens", "Beverley Gardens: rooflights in a sloping roof",
   "Light from above", "This kitchen is in Westbury-on-Trym, but the idea suits a terrace: a sloping roof with rooflights brings daylight into the middle of the house.", "/extensions/side-return/", "Side return extensions"),
 "areas/horfield": ("p021", "/assets/site/loft-3d-concept", "3D concept of a dormer loft conversion on a semi-detached house", "3D concept: dormer loft with a Juliet balcony",
   "See the loft before you build it", "We model the roof in 3D first, so you can check the head height and where the stairs land.", "/loft-conversions/hip-to-gable/", "Hip-to-gable lofts"),
 "areas/staple-hill": ("p016", f"{P}/brislington/after-rear", "Finished rear extension across the back of a house in Brislington", "Brislington rear extension",
   "Out at the back", "This one is in Brislington, about 4 m deep and 9 m wide, with a flat roof and rooflights.", "/projects/brislington/", "See the project"),
 "new-builds": ("p019", f"{P}/metford-place/during-blockwork", "Blockwork walls going up on a new insulated floor", "Blockwork on one of our Bristol sites",
   "Checked on the drawing first", "The film follows one of our extensions from line drawing to finished build. A new home goes through the same steps, with more of them.", "/building-methods/", "How we build"),
 "repairs": ("p024", f"{P}/beverley-gardens/after-extension", "New patio and rear wall at Beverley Gardens", "New patio at Beverley Gardens",
   "People who came back", "Some clients start with a small job and call us again for the next one.", "/about/", "About us"),
 "guides/how-long-does-an-extension-take": ("p025", f"{P}/brislington/during-ceiling", "Ceiling boarded and rooflights framed inside the Brislington extension", "Brislington: boarded and ready to plaster",
   "The build in six stages", "Dig, steel, walls, roof, insulate, finish, all filmed on our Redland job.", "/projects/", "See our case studies"),
 "guides/side-return-extensions-bristol-terraces": ("p023", f"{P}/beverley-gardens/during-plaster", "New extension plastered, with two openings knocked through and three rooflights above", "Beverley Gardens: plastered, openings knocked through",
   "Before you start", "Even when an extension doesn't need a planning application, there are three things to sort out. The film covers them.", "/planning-design/", "Planning and drawings"),
 "guides/loft-conversion-or-extension": ("p021", f"{P}/brislington/after-rear", "Brislington bungalow with a rear extension below and a loft dormer above", "Brislington: extension below, dormer above",
   "How much a loft can add", "The film shows what 50 cubic metres can look like on a semi.", "/loft-conversions/", "Loft conversions"),
 "guides/extending-in-redland": ("p025", f"{P}/metford-place/after-living-kitchen", "Open-plan kitchen and living space in the Metford Place rear extension, Redland", "Metford Place, Redland",
   "A Redland extension in six stages", "Dig, steel, walls, roof, insulate, finish, all filmed on our Metford Place job.", "/projects/metford-place/", "See the project"),
}
def band(page):
    reel, photo, alt, pcap, h, txt, link, ltxt = PAGES[page]
    w, hgt = (700, 1244) if "loft-3d" in photo else (800, 600)
    if photo.endswith("garden-room-roof"): w, hgt = (700, 933)
    src = f"{photo}-sm.jpg?v={V}"
    tall = " mb-tall" if hgt > w else ""
    return f'''<!-- media band (tools/add_media_band.py) -->
<section class="band media-band" aria-label="Photo and film"><div class="in mb-grid">
  <div class="mb-text"><h2>{h}</h2><p>{txt}</p><p><a class="btn ghost" href="{link}">{ltxt}</a></p></div>
  <figure class="mb-photo{tall}"><img src="{src}" alt="{alt}" width="{w}" height="{hgt}" loading="lazy" decoding="async"><figcaption>{pcap}</figcaption></figure>
  <figure class="mb-reel"><video controls muted playsinline loop preload="none" data-autoplay poster="/assets/reels/{reel}-poster.jpg?v={V}" aria-label="{REELS[reel]}"><source src="/assets/reels/{reel}.mp4?v={V}" type="video/mp4"></video><figcaption>{REELS[reel]}</figcaption></figure>
</div></section>
<!-- /media band -->
'''
for page in (sys.argv[1:] or PAGES):
    f = f"{page}/index.html" if page else "index.html"
    s = open(f).read()
    s = re.sub(r'<!-- media band \(tools/add_media_band.py\) -->.*?<!-- /media band -->\n', '', s, flags=re.S)
    b = band(page)
    # before the FAQ band, else the closing CTA, else the end of main
    m = re.search(r'<section class="band alt[^"]*"[^>]*>\s*<div class="in">\s*<h2>Frequently asked', s) or \
        re.search(r'<section class="cta">', s) or re.search(r'</main>', s)
    if not m: print("NO SPOT", f); continue
    s = s[:m.start()] + b + s[m.start():]
    open(f, "w").write(s); print("ok", f)
