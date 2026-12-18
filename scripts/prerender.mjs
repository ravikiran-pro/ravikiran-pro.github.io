/*
 * Runs after `vite build` and `vite build --ssr`. Writes into dist/:
 *   index.html          full home page markup, head metadata and JSON-LD
 *   work/<id>/index.html one static page per case study
 *   404.html, sitemap.xml, robots.txt
 * SITE_URL (env) overrides the canonical origin, for example for a staging domain.
 */
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(rootDir, "dist");
const ssrDir = join(rootDir, "dist-ssr");
const ssr = await import(pathToFileURL(join(ssrDir, "entry-server.js")).href);

const SITE = (process.env.SITE_URL || ssr.SITE_URL).replace(/\/$/, "");
const today = new Date().toISOString().slice(0, 10);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const builtHtml = readFileSync(join(dist, "index.html"), "utf8");
/* Preload the one font file the page uses, so the headline does not wait for the stylesheet to find it. */
const font = readdirSync(join(dist, "assets")).find((f) => /^archivo-latin-wdth-normal-.*\.woff2$/.test(f));
const assetBase = builtHtml.includes('href="./assets/') || builtHtml.includes('src="./assets/') ? "./" : "/";
const template = font
  ? builtHtml.replace("<!--seo-->", `<link rel="preload" href="${assetBase}assets/${font}" as="font" type="font/woff2" crossorigin />\n    <!--seo-->`)
  : builtHtml;
if (!template.includes('<div id="root"></div>')) throw new Error("dist/index.html has no empty #root: run vite build first");

/* Visits on the old hosts move to the domain, but only once the domain serves this build (the probe file loads).
   Until then nothing happens, so the old hosts keep working. */
const redirectScript = `<script>(function(){var o=${JSON.stringify(ssr.OLD_HOSTS)};if(o.indexOf(location.hostname)<0)return;var i=new Image();i.onload=function(){location.replace(${JSON.stringify(SITE)}+location.pathname+location.search+location.hash)};i.src=${JSON.stringify(SITE + "/redirect-probe.svg")}+"?"+Date.now()})();</script>`;

function head({ title, description, path, ogTitle, ogDescription, type, jsonLd, noindex }) {
  const url = SITE + path;
  const image = SITE + ssr.home.image;
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    noindex ? `<meta name="robots" content="noindex, follow" />` : `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />`,
    noindex ? "" : `<link rel="canonical" href="${esc(url)}" />`,
    `<meta name="keywords" content="${esc(ssr.keywords.join(", "))}" />`,
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:site_name" content="Arka Labs" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:title" content="${esc(ogTitle || title)}" />`,
    `<meta property="og:description" content="${esc(ogDescription || description)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta property="og:image:type" content="image/png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(ssr.home.imageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(ogTitle || title)}" />`,
    `<meta name="twitter:description" content="${esc(ogDescription || description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    jsonLd ? `<script type="application/ld+json">${ssr.jsonForScript(jsonLd)}</script>` : "",
    redirectScript,
  ]
    .filter(Boolean)
    .map((l) => `    ${l}`)
    .join("\n");
}

function withHead(html, block) {
  const out = html.replace(/<title>[\s\S]*?<\/title>/, "").replace("<!--seo-->", block.trimStart());
  if (out === html || !out.includes(block.trimStart())) throw new Error("index.html needs a <!--seo--> placeholder");
  return out;
}

/* Static pages keep the stylesheet but drop the app script, and point asset URLs back to the site root. */
function staticShell(html, root) {
  return html
    .replace(/\s*<script type="module"[^>]*><\/script>/g, "")
    .replace(/\s*<link rel="modulepreload"[^>]*>/g, "")
    .replace(/(href|src)="\.?\/(assets\/|favicon|logo|apple-touch)/g, `$1="${root}$2`);
}

// Home
const homeHtml = withHead(
  template,
  head({ ...ssr.home, path: "/", type: "profile", jsonLd: ssr.homeJsonLd(SITE) }),
).replace('<div id="root"></div>', `<div id="root">${ssr.render()}</div>`);
writeFileSync(join(dist, "index.html"), homeHtml);

// Case studies
rmSync(join(dist, "work"), { recursive: true, force: true });
mkdirSync(join(dist, "work"), { recursive: true });
for (const c of ssr.cases) {
  const root = "../../";
  const page = staticShell(
    withHead(template, head({ title: c.title, description: c.description, path: c.path, type: "article", jsonLd: ssr.caseJsonLd(c.project, SITE) })),
    root,
  ).replace('<div id="root"></div>', `<div id="root" class="case-root">${ssr.renderCase(c.id, root)}</div>`);
  mkdirSync(join(dist, c.path), { recursive: true });
  writeFileSync(join(dist, c.path, "index.html"), page);
}
// The product screenshot lives in public/work, which the clean above removed.
mkdirSync(join(dist, "work"), { recursive: true });
for (const f of readdirSync(join(rootDir, "public", "work"))) writeFileSync(join(dist, "work", f), readFileSync(join(rootDir, "public", "work", f)));

// 404
const notFound = staticShell(
  withHead(template, head({ title: "Page not found | Arka Labs", description: "This page does not exist. The home page lists every project and service.", path: "/404", type: "website", noindex: true })),
  "/",
).replace(
  '<div id="root"></div>',
  `<div id="root"><main id="main" class="case"><p class="case-kicker">404</p><h1 class="case-title">This page does not exist</h1><p class="case-summary">The link may be old. Everything on the site starts from the home page.</p><p class="case-cta-actions" style="margin-top:2rem"><a class="hero-action hero-action-primary" href="/">Go to the home page</a><a class="hero-action" href="/#contact">Write a brief</a></p></main></div>`,
);
writeFileSync(join(dist, "404.html"), notFound);

// Sitemap and robots
const urls = [{ loc: "/", priority: "1.0" }, ...ssr.cases.map((c) => ({ loc: c.path, priority: "0.7" }))];
writeFileSync(
  join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${SITE}${u.loc}</loc><lastmod>${today}</lastmod><priority>${u.priority}</priority></url>`)
    .join("\n")}\n</urlset>\n`,
);
writeFileSync(join(dist, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

rmSync(ssrDir, { recursive: true, force: true });
console.log(`prerendered: home, ${ssr.cases.length} case studies, 404, sitemap (${urls.length} URLs), robots.txt for ${SITE}`);
