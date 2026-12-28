"""Adds the area, new build, repairs and guides links to the footer of every page except the four calculator pages
(index, extensions, loft-conversions, contact) unless "all" is passed. Safe to run twice. Run from the repo root."""
import glob, sys
SKIP = set() if "all" in sys.argv else {"index.html", "extensions/index.html", "loft-conversions/index.html", "contact/index.html"}
AREAS = [("Westbury-on-Trym", "westbury-on-trym"), ("Henleaze", "henleaze"), ("Redland", "redland"), ("Bishopston", "bishopston"), ("Horfield", "horfield"), ("Staple Hill", "staple-hill")]
NAV = '<nav class="flinks" aria-label="Areas">' + "".join(f'<a href="/areas/{u}/">{n}</a>' for n, u in AREAS) + "</nav>"
OLD_LINKS = '<a href="/areas/westbury-on-trym/">Westbury-on-Trym</a><a href="/guides/extending-in-redland/">Extending in Redland</a>'
NEW_LINKS = '<a href="/new-builds/">New builds</a><a href="/repairs/">Repairs</a><a href="/guides/">Guides</a>'
USEFUL = '\n  <p class="useful">'
for f in sorted(glob.glob("**/*.html", recursive=True)):
    if f in SKIP or f.startswith("node_modules"): continue
    s = open(f).read()
    n = s.replace("Fishponds, Bedminster", "Fishponds, Staple Hill, Bedminster").replace(OLD_LINKS, NEW_LINKS)
    if NAV not in n and USEFUL in n: n = n.replace(USEFUL, "\n  " + NAV + USEFUL, 1)
    if n != s: open(f, "w").write(n); print("footer", f)
