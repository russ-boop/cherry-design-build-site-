import re, html, sys
sys.path.insert(0, "tools")
from lib import *
src = rd("projects/index.html")
arts = dict(re.findall(r'(  <article class="project" id="([a-z-]+)">.*?</article>)', src, re.S)[i][::-1] for i in range(4))
proj_reviews = src[src.index('<section class="band alt reviews"'):src.index('<section class="cta">')]
SERVICE = {"falcondale-road": ("Extensions", "/extensions/double-storey/"), "brislington": ("Extensions", "/extensions/rear/"),
           "beverley-gardens": ("Refurbishments", "/refurbishments/"), "metford-place": ("Extensions", "/extensions/rear/")}
for pid, art in arts.items():
    if pid == "metford-place":
        art = art.replace("Redland · BS6 · Under construction", "Redland · BS6")
        art = art.replace("<b>Status</b><span>Under construction</span>", "<b>Status</b><span>Final stages</span>")
        art = re.sub(r'\s*<p class="pj-note">.*?</p>', "", art)
    kicker = re.search(r'<p class="kicker">(.*?)</p>', art).group(1)
    h2 = re.search(r'<h2>(.*?)</h2>', art).group(1)
    sub = re.search(r'<p class="sub">(.*?)</p>', art, re.S).group(1)
    plain = html.unescape(re.sub("<[^>]+>", "", sub)).replace("\xa0", " ")
    desc = plain if len(plain) <= 155 else plain[:plain.rfind(" ", 0, 150)] + "…"
    body = re.sub(r'\s*<p class="kicker">.*?</p>\s*<h2>.*?</h2>', "", art, count=1, flags=re.S)
    body = body.replace(f'<article class="project" id="{pid}">', f'<article class="project" id="{pid}">', 1)
    img = re.search(r'<img src="(/assets/projects/[^"]+)"', art).group(1).replace("-sm.jpg", ".jpg")
    name = PROJECTS[pid]["name"]
    title = html.unescape(re.sub("<[^>]+>", "", h2)).replace(":", " –", 1)
    crumbs = [("Home", "/"), ("Projects", "/projects/"), (name, f"/projects/{pid}/")]
    svc, svc_path = SERVICE[pid]
    page = head(f"{title}, Bristol | Cherry Design & Build", desc, f"/projects/{pid}/", SITE + img) + schema(crumbs_schema(crumbs)) + HEADER
    page += f'<section class="phero"><div class="in">{crumbs_html(crumbs)}<p class="kicker">{kicker}</p><h1>{h2}</h1>\n  <div class="ctas"><a class="btn" href="/contact/">Book a free call</a><a class="btn ghost" href="{svc_path}">More about {svc.lower() if svc=="Refurbishments" else "this type of extension"}</a></div></div></section>\n\n'
    page += f'<section class="band"><div class="in">\n{body}\n</div></section>\n\n'
    page += pcards([p for p in PROJECTS if p != pid], "More of our work in Bristol")
    page += "\n" + REVIEWS + TAIL
    wr(f"projects/{pid}/index.html", page)

# projects index: cards + short summaries instead of 4 long articles
start, end = src.index('<section class="band"><div class="in">\n  <article'), src.index('<section class="band alt reviews"')
summaries = "\n".join(f'  <p><a href="/projects/{pid}/"><b>{PROJECTS[pid]["name"]}</b></a>: {html.unescape(re.sub("<[^>]+>","",re.search(r"<h2>(.*?)</h2>",a).group(1)).split(": ",1)[-1])}, {PROJECTS[pid]["line"].split(" · ")[-1]}.</p>' for pid, a in arts.items())
new_mid = pcards(list(PROJECTS), more=False) + f'\n<section class="band"><div class="in prose">\n  <h2>Case studies</h2>\n{summaries}\n  <p>Every job is designed and built by us, with planning, building regulations and party wall handled in-house. More case studies are added as jobs finish.</p>\n</div></section>\n\n'
wr("projects/index.html", src[:start] + new_mid + src[end:])
print("done")
