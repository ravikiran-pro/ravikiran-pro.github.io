"""Builds the site from content/ into plain HTML.

    pip install markdown pygments
    python3 build.py

Edit content/*.md for the guides and content/projects.json for the project list, then run this and commit.
"""
import html, json, pathlib, re
import markdown

ROOT = pathlib.Path(__file__).parent
SITE = "https://opensource.arkalabs.xyz"
GH = "https://github.com/ravikiran-pro"
projects = json.loads((ROOT / "content/projects.json").read_text())

SUN = '<svg viewBox="0 0 28 20" width="34" height="24" aria-hidden="true" fill="currentColor"><path d="M6.5 15a7.5 7.5 0 0 1 15 0Z"/><path d="M14 4.6V1.2M6.6 7.6 4.2 5.2M21.4 7.6l2.4-2.4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/><rect y="17" width="28" height="3" rx="1"/></svg>'


def page(path, title, desc, body, cls=""):
    full = title if path == "/" else f"{title} | Arka Labs open source"
    out = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(full)}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{SITE}{path}">
<meta property="og:type" content="website">
<meta property="og:title" content="{html.escape(full)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{SITE}{path}">
<meta property="og:image" content="{SITE}/assets/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffd400">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/assets/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css">
</head>
<body class="{cls}">
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap">
<a class="brand" href="/">{SUN}<span>Arka Labs open source</span></a>
<nav aria-label="Main"><a href="/#projects">Projects</a><a href="/docs/">Docs</a><a href="{GH}">GitHub</a><a href="https://arkalabs.xyz">Studio</a></nav>
</div></header>
<main id="main">
{body}
</main>
<footer><div class="wrap">
<p class="big">Need something like this built for you?</p>
<p><a class="btn" href="https://arkalabs.xyz/#contact">Contact Arka Labs</a></p>
<p class="small">Arka Labs is the software studio of M S Ravikiran in Chennai, India. <a href="{GH}">GitHub</a> <a href="https://www.linkedin.com/in/rav1K">LinkedIn</a></p>
</div></footer>
</body>
</html>
"""
    dest = ROOT / path.strip("/") / "index.html" if not path.endswith(".html") else ROOT / path.strip("/")
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(out)


def links(p, docs=True):
    out = [f'<a href="/docs/{p["id"]}/">Read the docs</a>'] if docs else []
    out.append(f'<a href="{GH}/{p["repo"]}">View the code</a>')
    if p["live"]:
        out.append(f'<a href="{p["live"][1]}">{p["live"][0]}</a>')
    return '<p class="links">' + "".join(out) + "</p>"


# Home
lab, rest = projects[0], projects[1:]
rows = "".join(
    f'<li><img src="/assets/icons/{p["id"]}.svg" width="56" height="56" alt=""><div class="what"><h3><a href="/docs/{p["id"]}/">{p["name"]}</a></h3><p>{p["summary"]}</p>{links(p)}</div>'
    f'<dl><dt>Built with</dt><dd>{p["stack"]}</dd><dt>Last updated</dt><dd>{p["updated"]}</dd></dl></li>'
    for p in rest
)
home = f"""<section class="hero"><div class="wrap">
<h1>Code we build in the open</h1>
<p>Video tools, learning software and backend experiments by M S Ravikiran and Arka Labs. Read the guides and run the projects yourself.</p>
<p><a class="btn dark" href="#projects">Browse projects</a> <a class="btn line" href="/docs/">Read the docs</a></p>
</div></section>
<section class="lab" id="projects"><div class="wrap">
<div class="films">
<a href="/wan2.2-lab/#demos"><img src="/assets/img/return.webp" width="1120" height="630" alt="Frame from the film Return: Earth's atmosphere against the stars"></a>
</div>
<div class="about">
<h2>{lab["name"]}</h2>
<p>{lab["summary"]}</p>
<p>The frame here is from <i>Return</i>, a film of just over a minute made with it.</p>
{links(lab)}
<dl><dt>Built with</dt><dd>{lab["stack"]}</dd><dt>Licence</dt><dd>{lab["licence"]}</dd></dl>
</div>
</div></section>
<section class="list"><div class="wrap">
<h2>More projects</h2>
<ul>{rows}</ul>
</div></section>
<section class="contrib"><div class="wrap">
<h2>Work in other projects</h2>
<p>We also send fixes upstream. The latest is <a href="https://github.com/saadkamal/opensky/pull/826">a pull request to opensky</a>, a desktop assistant, that adds support for the COSMIC desktop on Linux.</p>
</div></section>
<section class="activity"><div class="wrap">
<h2>A year on GitHub</h2>
<div class="scroll"><img src="/assets/snake.svg" width="840" height="196" alt="A snake eating a year of GitHub contributions, 507 in total" loading="lazy"></div>
<p>Counted on 27 December 2026.</p>
</div></section>"""
page("/", "Arka Labs open source", "Open-source projects and guides by M S Ravikiran and Arka Labs: an AI video lab, a course platform, agent workflows and backend tools.", home, "home")

# Guides
nav = [("index", "Getting started")] + [(p["id"], p["name"]) for p in projects]
byid = {p["id"]: p for p in projects}
urls = ["/"]
for slug, name in nav:
    raw = (ROOT / f"content/{slug}.md").read_text()
    head, text = raw.split("\n\n", 1)
    meta = dict(l.split(": ", 1) for l in head.splitlines())
    md = markdown.Markdown(extensions=["fenced_code", "tables", "toc", "codehilite", "sane_lists"], extension_configs={"codehilite": {"guess_lang": False}})
    body = md.convert(text)
    body = body.replace("<table>", '<div class="scroll"><table>').replace("</table>", "</table></div>")
    body = re.sub(r"<pre>", '<pre tabindex="0">', body)
    path = "/docs/" if slug == "index" else f"/docs/{slug}/"
    urls.append(path)
    side = "".join(
        f'<li><a href="/docs/{"" if s == "index" else s + "/"}"{" aria-current=page" if s == slug else ""}>{n}</a></li>' for s, n in nav
    )
    toc = "".join(f'<li><a href="#{t["id"]}">{t["name"]}</a></li>' for t in md.toc_tokens)
    top = links(byid[slug], docs=False) if slug in byid else ""
    page(path, meta["title"], meta["description"],
         f'<div class="wrap docs"><nav class="side" aria-label="Guides"><ul>{side}</ul></nav>'
         f'<article><h1>{meta["title"]}</h1>{top}{body}</article>'
         f'<nav class="toc" aria-label="On this page"><p>On this page</p><ul>{toc}</ul></nav></div>', "doc")

page("/404.html", "Page not found", "This page does not exist.", '<div class="wrap missing"><h1>This page does not exist</h1><p>The link may be old or mistyped. <a href="/">See all projects</a> or <a href="/docs/">open the docs</a>.</p></div>', "doc")
(ROOT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + "".join(f"<url><loc>{SITE}{u}</loc></url>" for u in urls + ["/wan2.2-lab/"]) + "</urlset>\n")
(ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n")
print("built", len(urls) + 1, "pages")
