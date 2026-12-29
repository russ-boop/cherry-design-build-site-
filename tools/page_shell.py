"""Shared page builder: wraps new content in the garden-rooms page header and footer. Imported by build_area_pages.py,
build_local_pages.py and build_guides.py. Run those from the repo root."""
import re, json, os
shell = open("garden-rooms/index.html").read()
head_end = shell.index('<main id="main">')
foot = shell[shell.index("</main>"):]
cta = re.search(r'<section class="cta">.*?</section>', shell, re.S).group(0).replace("/contact/?project=garden#cform", "/contact/")
JOB = {"/new-builds/": "newbuild", "/repairs/": "repairs"}   # contact links on these pages pre-pick the job
BASE = "https://cherrydesignandbuild.co.uk"

BOTH = '<a class="btn" href="/contact/">Book a free call</a><a class="btn ghost" href="/#price">Get an instant price</a>'
PRICE_FIRST = '<a class="btn" href="/#price">Get an instant price</a><a class="btn ghost" href="/contact/">Book a free call</a>'
CALL = '<a class="btn" href="/contact/">Book a free call</a><a class="btn ghost" href="tel:+447488557750">Call 07488 557750</a>'

def page(path, title, desc, crumbs, kicker, h1, sub, body, faqs, og, ctas=BOTH, nodes=()):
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
    graph.extend(nodes)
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
  <div class="ctas">{ctas}</div></div></section>

<section class="band"><div class="in prose">
{body}
</div></section>
{faq_html}{cta}'''
    if path in JOB: main = main.replace('<a class="btn" href="/contact/">', f'<a class="btn" href="/contact/?project={JOB[path]}#cform">')
    os.makedirs(path.strip("/"), exist_ok=True)
    open(path.strip("/") + "/index.html", "w").write(h + main + foot)
    print("wrote", path)

