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
<meta property="og:image:alt" content="Pursync logo. AI solutions for public offices and businesses.">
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
<p>AI solutions for public offices and businesses</p>
<p>Pursync Technologies Private Limited<br>Flat 202, Sai Nirmansh Hi-Dreams, Pragathi Nagar, Hyderabad, Telangana 500090</p>
</div>
<div><h4>Product</h4><ul><li><a href="product.html">AI call receptionist</a></li><li><a href="product.html#languages">Languages</a></li><li><a href="index.html#story">Try a sample call</a></li><li><a href="trust.html">Trust and data</a></li></ul></div>
<div><h4>Services</h4><ul><li><a href="enterprise.html">Enterprise IT</a></li><li><a href="use-cases.html">Use cases</a></li></ul></div>
<div><h4>Company</h4><ul>{company_links}<li><a href="trust.html#disclosure">Report a security issue</a></li></ul></div>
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

def build():
    pages = sorted(f for f in os.listdir(os.path.join(SRC, "pages")) if f.endswith(".html"))
    for f in pages:
        raw = open(os.path.join(SRC, "pages", f), encoding="utf-8").read()
        m = re.match(r"\s*<!--(.*?)-->\s*", raw, re.S)
        meta = dict(re.findall(r"^\s*(\w+):\s*(.*?)\s*$", m.group(1), re.M)) if m else {}
        body = raw[m.end():] if m else raw
        title = meta.get("title", "Pursync")
        url = SITE + "/" + ("" if f == "index.html" else f)
        page = HEAD.format(title=html.escape(title), desc=html.escape(meta.get("description", "")), url=url, site=SITE)
        foot = FOOTER.replace("{company_links}", "".join(f'<li><a href="{h}">{t}</a></li>' for h, t, _ in COMPANY))
        page += header(meta.get("nav", "")) + '<main id="main">\n' + body.strip() + "\n</main>\n" + foot
        page = page.replace("{{SUBNAV}}", subnav(meta.get("sub", ""))).replace("{{LEADERS}}", leaders())
        page = re.sub(r"\{\{(BADGE_\w+)\}\}", lambda b: BADGES[b.group(1)](), page)
        open(os.path.join(OUT, f), "w", encoding="utf-8").write(page)
    urls = "".join(f"  <url><loc>{SITE}/{'' if f == 'index.html' else f}</loc></url>\n" for f in pages if f != "404.html")
    open(os.path.join(OUT, "sitemap.xml"), "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + "</urlset>\n")
    open(os.path.join(OUT, "robots.txt"), "w").write(f"User-agent: *\nAllow: /\nDisallow: /_src/\nSitemap: {SITE}/sitemap.xml\n")
    print("built", len(pages), "pages:", ", ".join(pages))

if __name__ == "__main__":
    build()
