"""Build the Pursync website: wraps each page in _src/pages with the shared head, header and footer.

    python3 _src/build.py          # writes the .html files into the site folder

Each page file starts with a header block:
    <!--
    title: Page title
    description: One sentence for search results
    nav: product            (which menu item is current; leave empty for none)
    -->
"""
import html, itertools, json, os, re

SRC = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(SRC)
SITE = "https://pursync.pages.dev"   # canonical, sitemap and share previews; change to https://pursync.in once that domain points here

NAV = [("product.html", "Product", "product"), ("use-cases.html", "Use cases", "usecases"),
       ("enterprise.html", "Enterprise IT", "enterprise"),
       ("trust.html", "Trust", "trust"), ("company.html", "Company", "company")]

# Leadership cards come from leadership.json: a list of
#   {"name": "", "title": "", "photo": "assets/img/team/x.jpg", "linkedin": "", "bio": ""}
# They show on the About page, in the order of the file.
LEADERS = json.load(open(os.path.join(SRC, "leadership.json"), encoding="utf-8"))

COMPANY = [("careers.html", "Careers", "careers"), ("company.html", "About", "about"),
           ("contact.html", "Contact us", "contact"), ("enquiry.html", "Enquiry", "enquiry")]

_ids = itertools.count(1)
def badge(std, year, ring):
    """Our own certification seal (the ISO organisation does not allow its logo to be used)."""
    i = next(_ids)
    return f"""<svg class="seal" viewBox="0 0 200 200" role="img" aria-label="Certified: ISO {std}:{year}">
<defs><path id="sa{i}" d="M100 100m-76 0a76 76 0 0 1 152 0"/><path id="sb{i}" d="M100 100m-87 0a87 87 0 0 0 174 0"/></defs>
<circle cx="100" cy="100" r="98" fill="#fff"/><circle cx="100" cy="100" r="93" fill="none" stroke="#004684" stroke-width="3"/>
<circle cx="100" cy="100" r="64" fill="#004684"/>
<g fill="#004684" font-family="Archivo, Arial, sans-serif" font-weight="800" font-size="17" letter-spacing="1.5" text-anchor="middle">
<text><textPath href="#sa{i}" startOffset="50%">CERTIFIED</textPath></text><text font-size="{13 if len(ring) > 12 else 15}"><textPath href="#sb{i}" startOffset="50%">{ring}</textPath></text></g>
<g fill="#fff" font-family="Archivo, Arial, sans-serif" font-weight="800" text-anchor="middle"><text x="100" y="101" font-size="40">ISO</text><text x="100" y="126" font-size="19">{std}:{year}</text></g></svg>"""

BADGES = {"BADGE_27001": lambda: badge("27001", "2022", "INFORMATION SECURITY"), "BADGE_9001": lambda: badge("9001", "2015", "QUALITY")}

# ---------- industries: Use cases cards + one page per industry (data in _src/industries.json) ----------
INDUSTRIES = json.load(open(os.path.join(SRC, "industries.json"), encoding="utf-8"))
_I = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{}</svg>'
ICONS = {
    "civic": '<path d="M3 21h18M5 21V10l7-5 7 5v11M9 21v-6h6v6"/>',
    "hospital": '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 8v8M8 12h8"/>',
    "utility": '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
    "college": '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
    "government": '<path d="M4 21V9l8-5 8 5v12"/><path d="M8 21v-8M12 21v-8M16 21v-8M3 21h18"/>',
    "it": '<rect x="3" y="4" width="18" height="12" rx="1"/><path d="M8 20h8M12 16v4"/>',
    "legal": '<path d="M12 4v16M8 20h8M5 7h14M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/>',
    "finance": '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>',
    "realestate": '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10M10 20v-5h4v5"/>',
    "home": '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L3.6 17.1a1.9 1.9 0 0 0 2.7 2.7l5.7-5.7a4 4 0 0 0 5.1-5.4l-2.4 2.4-2.3-.6-.6-2.3z"/>',
    "auto": '<path d="M5 16l1.6-5.2A2 2 0 0 1 8.5 9.4h7a2 2 0 0 1 1.9 1.4L19 16"/><rect x="3" y="16" width="18" height="4" rx="1"/><path d="M7 20v1M17 20v1M7 18h.01M17 18h.01"/>',
    "retail": '<path d="M6 8h12l-1 13H7z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    "box": '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
    "camera": '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    "construction": '<path d="M4 18a8 8 0 0 1 16 0"/><path d="M2 18h20M10 10V6h4v4"/>',
    "education": '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>',
    "events": '<rect x="3" y="5" width="18" height="16" rx="1"/><path d="M3 10h18M8 3v4M16 3v4M12 13l1 2 2 .3-1.5 1.4.4 2.1-1.9-1-1.9 1 .4-2.1L9 15.3l2-.3z"/>',
    "hvac": '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M10 4l2 2 2-2M10 20l2-2 2 2"/>',
    "interior": '<path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3"/><path d="M3 11a2 2 0 0 1 4 0v3h10v-3a2 2 0 0 1 4 0v6H3zM6 17v3M18 17v3"/>',
    "key": '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>',
    "leaf": '<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19l7-7"/>',
    "marketing": '<path d="M3 10v4h4l8 5V5L7 10z"/><path d="M18 9a4 4 0 0 1 0 6M7 14l1 6h3l-1-5"/>',
    "media": '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M10 9l5 3-5 3z"/>',
    "music": '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    "paw": '<circle cx="7" cy="9" r="1.8"/><circle cx="12" cy="6" r="1.8"/><circle cx="17" cy="9" r="1.8"/><path d="M8 17c0-3 2-5 4-5s4 2 4 5-2 3-4 3-4 0-4-3z"/>',
    "plane": '<path d="M3 14l18-7-4 13-5-5-3 4v-6z"/>',
    "pool": '<path d="M2 18c2 0 2-1.5 4-1.5S8 18 10 18s2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5"/><path d="M8 15V5a2 2 0 0 1 4 0M16 15V5a2 2 0 0 0-4 0M8 9h8M8 13h8"/>',
    "print": '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="1"/><path d="M7 14h10v7H7z"/>',
    "shield": '<path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z"/>',
    "staffing": '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14a5 5 0 0 1 5 5"/>',
    "sun": '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    "transport": '<path d="M2 6h12v10H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
}
CATEGORIES = [
    ("public", "Public sector & utilities"), ("medical", "Medical & wellness"), ("auto", "Automotive"),
    ("construction", "Construction & building design"), ("retail", "E-commerce & retail"),
    ("education", "Education & enrichment"), ("finance", "Finance & accounting"), ("staffing", "Hiring & staffing"),
    ("home", "Home services"), ("it", "IT, software & SaaS"), ("landscape", "Landscape & garden"),
    ("legal", "Legal & professional"), ("lifestyle", "Lifestyle, events & activities"),
    ("marketing", "Marketing & design agencies"), ("media", "Media & entertainment"),
    ("realestate", "Real estate & property management"), ("transport", "Transportation & logistics"),
    ("vet", "Veterinary & pet"),
]
DELAY = ["", " d1", " d2"]

def industry_file(i):
    return "industry-" + i["slug"] + ".html"

def industry_cards():
    out = []
    for n, i in enumerate(INDUSTRIES):
        e = lambda k: html.escape(i[k])
        li = "".join(f"<li>{html.escape(x)}</li>" for x in i["list"])
        out.append(f'      <a class="tile tile-link reveal{DELAY[n % 3]}" href="{industry_file(i)}" data-cat="{i["category"]}">'
                   f'<span class="ic">{_I.format(ICONS[i["icon"]])}</span><span class="go" aria-hidden="true">→</span>'
                   f'<h3>{e("name")}</h3><p>{e("card")}</p><ul>{li}</ul></a>')
    return "\n".join(out)

def industry_filters():
    used = {i["category"] for i in INDUSTRIES}
    btn = lambda k, t, on: f'<button type="button" class="tab" data-cat="{k}" aria-pressed="{"true" if on else "false"}">{html.escape(t)}</button>'
    return "".join([btn("all", "All", True)] + [btn(k, t, False) for k, t in CATEGORIES if k in used])

def industry_pages():
    tpl = open(os.path.join(SRC, "industry-template.html"), encoding="utf-8").read()
    m = re.match(r"\s*<!--(.*?)-->\s*", tpl, re.S)
    body_tpl = tpl[m.end():]
    pages = []
    for i in INDUSTRIES:
        e = {k: html.escape(v) for k, v in i.items() if isinstance(v, str)}
        handles = "\n".join(f'      <div class="tile reveal{DELAY[n % 3]}"><span class="ic">{_I.format(ICONS[i["icon"]])}</span><h3>{html.escape(h)}</h3><p>{html.escape(t)}</p></div>'
                            for n, (h, t) in enumerate(i["handles"]))
        body = body_tpl.replace("{{handles}}", handles)
        for k, v in e.items():
            body = body.replace("{{" + k + "}}", v)
        meta = {"title": i["name"] + " · Pursync", "description": i["intro"], "nav": "usecases"}
        pages.append((industry_file(i), meta, body))
    return pages

def subnav(current):
    cur = ' aria-current="page"'
    return '<nav class="subnav" aria-label="Company"><div class="wrap">' + "".join(
        f'<a href="{h}"{cur if k == current else ""}>{t}</a>' for h, t, k in COMPANY) + "</div></nav>\n"

def leaders():
    out = []
    for p in LEADERS:
        e = {k: html.escape(str(v)) for k, v in p.items()}
        pic = f'<img src="{e["photo"]}" alt="{e.get("name") or "Member of the Pursync leadership team"}" loading="lazy">' if e.get("photo") else '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="50" r="22"/><path d="M16 120c2-30 20-42 44-42s42 12 44 42z"/></svg>'
        li = f'<a class="li" href="{e["linkedin"]}" target="_blank" rel="noopener" aria-label="{e["name"]} on LinkedIn">in</a>' if e.get("linkedin") else ""
        bio = f'<details><summary>Read bio</summary><p>{e["bio"]}</p></details>' if e.get("bio") else ""
        # no name yet: show the picture on its own
        txt = f'<div class="txt"><h3>{e["name"]}</h3><p class="role">{e.get("title", "")}</p>{li}{bio}</div>' if e.get("name") else ""
        out.append(f'<article class="leader reveal"><div class="pic">{pic}</div>{txt}</article>')
    return "\n".join(out)

HEAD = """<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<script>document.documentElement.className+=" js"</script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#0C0C10">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Pursync">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{site}/assets/img/share.jpg?v=2">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Pursync logo. AI-powered solutions for every sector.">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/img/favicon.svg?v=3" type="image/svg+xml">
<link rel="icon" href="assets/img/favicon-32.png?v=3" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png?v=3">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,700..900&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@300;400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/css/site.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
"""

def header(current):
    cur = ' aria-current="page"'
    links = ""
    for h, t, k in NAV:
        a = f'<a href="{h}"{cur if k == current else ""}>{t}</a>'
        if k == "company":
            a = '<div class="has-sub">' + a + '<div class="sub">' + "".join(f'<a href="{sh}">{st}</a>' for sh, st, _ in COMPANY) + "</div></div>"
        links += a
    return f"""<header class="site-header">
<nav class="nav" aria-label="Main">
<a class="logo" href="index.html" aria-label="Pursync home"><img src="assets/img/pursync-logo.svg" alt="Pursync" width="156" height="27"></a>
<div class="nav-links" id="menu">{links}</div>
<div class="nav-end"><a class="text-link" href="index.html#story" data-try>Try a call</a><a class="btn btn-primary btn-sm" href="demo.html?topic=demo">Book a demo</a></div>
<button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" aria-label="Open menu"><span></span><span></span><span></span></button>
</nav>
</header>
"""

FOOTER = """<footer class="site-footer">
<div class="wrap">
<div class="foot-top">
<div><img src="assets/img/pursync-logo.svg" alt="Pursync" width="150" height="26">
<p>AI-powered solutions for every sector</p>
<p>Pursync Technologies Private Limited<br>Sai Nirmansh Hi-Dreams, Pragathi Nagar, Hyderabad, Telangana 500090</p>
</div>
<div><h4>Product</h4><ul><li><a href="product.html">AI call receptionist</a></li><li><a href="product.html#languages">Languages</a></li><li><a href="index.html#story">Try a sample call</a></li><li><a href="trust.html">Trust and data</a></li></ul></div>
<div><h4>Services</h4><ul><li><a href="enterprise.html">Enterprise IT</a></li><li><a href="use-cases.html">Use cases</a></li></ul></div>
<div><h4>Company</h4><ul>{company_links}</ul></div>
</div>
<a class="foot-certs" href="certifications.html" aria-label="Our ISO certifications">{{BADGE_27001}}{{BADGE_9001}}</a>
<div class="foot-bottom"><span>© <span data-year>2026</span> Pursync Technologies Pvt Ltd</span>
<span><a href="privacy.html">Privacy</a> · <a href="privacy.html#accessibility">Accessibility</a></span></div>
</div>
</footer>
<script src="assets/js/site.js" defer></script>
</body>
</html>
"""

def page_sources():
    """Every page as (file name, meta, body): the files in _src/pages plus one page per industry."""
    out = []
    for f in sorted(f for f in os.listdir(os.path.join(SRC, "pages")) if f.endswith(".html")):
        raw = open(os.path.join(SRC, "pages", f), encoding="utf-8").read()
        m = re.match(r"\s*<!--(.*?)-->\s*", raw, re.S)
        meta = dict(re.findall(r"^\s*(\w+):\s*(.*?)\s*$", m.group(1), re.M)) if m else {}
        out.append((f, meta, raw[m.end():] if m else raw))
    return out + industry_pages()

def build():
    pages = page_sources()
    for f, meta, body in pages:
        title = meta.get("title", "Pursync")
        url = SITE + "/" + ("" if f == "index.html" else f)
        page = HEAD.format(title=html.escape(title), desc=html.escape(meta.get("description", "")), url=url, site=SITE)
        foot = FOOTER.replace("{company_links}", "".join(f'<li><a href="{h}">{t}</a></li>' for h, t, _ in COMPANY))
        page += header(meta.get("nav", "")) + '<main id="main">\n' + body.strip() + "\n</main>\n" + foot
        page = page.replace("{{SUBNAV}}", subnav(meta.get("sub", ""))).replace("{{LEADERS}}", leaders()).replace("{{INDUSTRY_CARDS}}", industry_cards()).replace("{{INDUSTRY_FILTERS}}", industry_filters()).replace("{{INDUSTRY_COUNT}}", str(len(INDUSTRIES)))
        page = re.sub(r"\{\{(BADGE_\w+)\}\}", lambda b: BADGES[b.group(1)](), page)
        open(os.path.join(OUT, f), "w", encoding="utf-8").write(page)
    urls = "".join(f"  <url><loc>{SITE}/{'' if f == 'index.html' else f}</loc></url>\n" for f, _, _ in pages if f != "404.html")
    open(os.path.join(OUT, "sitemap.xml"), "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + "</urlset>\n")
    open(os.path.join(OUT, "robots.txt"), "w").write(f"User-agent: *\nAllow: /\nDisallow: /_src/\nSitemap: {SITE}/sitemap.xml\n")
    print("built", len(pages), "pages:", ", ".join(f for f, _, _ in pages))

if __name__ == "__main__":
    build()
