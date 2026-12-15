"""Shared bits for the one-off page generators in tools/ (not served: see .assetsignore)."""
import json, re, html
ROOT = "/home/claude/cherry-design-build-site-"
SITE = "https://cherrydesignandbuild.co.uk"
def rd(p): return open(f"{ROOT}/{p}", encoding="utf8").read()
def wr(p, s):
    import os; os.makedirs(os.path.dirname(f"{ROOT}/{p}"), exist_ok=True)
    open(f"{ROOT}/{p}", "w", encoding="utf8").write(s)

GR = rd("garden-rooms/index.html")
HEAD_LINKS = re.search(r'<link rel="icon".*?\n(?=<script type="application/ld\+json">)', GR, re.S).group(0)
SCHEMA = json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>', GR, re.S).group(1))
BUSINESS = next(n for n in SCHEMA["@graph"] if n["@type"] == "HomeAndConstructionBusiness")
HEADER = re.search(r'<body.*?<main id="main">\n', GR, re.S).group(0)
TAIL = GR[GR.index('<section class="cta">'):]
EXT = rd("extensions/index.html")
REVIEWS = re.search(r'<section class="band reviews".*?</section>\n', EXT, re.S).group(0)

PROJECTS = {
 "falcondale-road": dict(name="Falcondale Road", img="falcondale-road/after-front-sm.jpg", line="Two-storey side extension · Westbury-on-Trym", alt="Finished two-storey side extension at Falcondale Road, Westbury-on-Trym"),
 "brislington": dict(name="Brislington", img="brislington/after-rear-sm.jpg", line="Timber-frame rear extension · 4 m × 9 m", alt="Finished timber-frame rear extension in Brislington"),
 "beverley-gardens": dict(name="Beverley Gardens", img="beverley-gardens/after-kitchen-sm.jpg", line="Whole-house restoration · Westbury-on-Trym", alt="New kitchen in the restored house at Beverley Gardens, Westbury-on-Trym"),
 "metford-place": dict(name="Metford Place", img="metford-place/after-living-kitchen-sm.jpg", line="7 m rear extension · Redland", alt="Open-plan kitchen and living space in the Metford Place rear extension, Redland", badge="Final stages"),
}
def pcards(ids, heading=None, more=True):
    cards = []
    for i in ids:
        p = PROJECTS[i]
        badge = f'<i>{p["badge"]}</i>' if p.get("badge") else ""
        cards.append(f'    <a class="pcard" href="/projects/{i}/"><img src="/assets/projects/{p["img"]}?v=20261204" alt="{html.escape(p["alt"])}" width="800" height="600" loading="lazy">{badge}<span><b>{p["name"]}</b>{p["line"]}</span></a>')
    h = f'<h2 class="center">{heading}</h2>\n' if heading else ""
    m = '\n  <p class="center pmore"><a class="btn ghost" href="/projects/">See all case studies</a></p>' if more else ""
    return f'<section class="band tight pstrip" aria-label="Our work"><div class="in">\n{h}  <div class="pcards">\n' + "\n".join(cards) + f'\n  </div>{m}\n</div></section>\n'

def head(title, desc, path, image=None):
    image = image or f"{SITE}/assets/projects/falcondale-road/after-dusk.jpg?v=20261202"
    t, d = html.escape(title), html.escape(desc)
    return f'''<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{t}</title>
<meta name="description" content="{d}">
<link rel="canonical" href="{SITE}{path}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Cherry Design &amp; Build">
<meta property="og:title" content="{t}"><meta property="og:description" content="{d}"><meta property="og:image" content="{image}"><meta name="twitter:card" content="summary_large_image"><meta property="og:url" content="{SITE}{path}"><meta property="og:locale" content="en_GB">
{HEAD_LINKS}'''

def schema(*nodes):
    return '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@graph": [BUSINESS, *nodes]}, ensure_ascii=False) + '</script>\n</head>\n'

def crumbs_schema(items):  # items: [(name, path)]
    return {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + p} for i, (n, p) in enumerate(items)]}

def crumbs_html(items):
    parts = [f'<a href="{p}">{html.escape(n)}</a>' for n, p in items[:-1]] + [f'<span aria-current="page">{html.escape(items[-1][0])}</span>']
    return '<nav class="crumbs" aria-label="Breadcrumb">' + ' <span>/</span> '.join(parts) + '</nav>'

def faq(qas):
    body = "".join(f"<details><summary>{html.escape(q)}</summary><p>{a}</p></details>" for q, a in qas)
    node = {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub("<[^>]+>", "", a)}} for q, a in qas]}
    return f'<section class="band alt"><div class="in faq"><h2>Frequently asked questions</h2>{body}</div></section>\n', node
