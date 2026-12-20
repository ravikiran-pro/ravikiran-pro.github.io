/*
 * SEO checks on the built site in dist/. Run after `npm run build`: `npm test`.
 * Checks every HTML page for title, description, canonical, social tags, one h1, image alt text and
 * valid JSON-LD; that every internal link and #anchor resolves; and that sitemap.xml and robots.txt agree.
 * Exits 1 on any failure.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const dist = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
const SITE = (process.env.SITE_URL || "https://arkalabs.xyz").replace(/\/$/, "");
const OLD_HOSTS = ["ravikiran-portfolio.onrender.com", "ravikiran-pro.github.io"];
const failures = [];
const fail = (page, msg) => failures.push(`${page}: ${msg}`);
let checks = 0;
const ok = (cond, page, msg) => {
  checks++;
  if (!cond) fail(page, msg);
};

if (!existsSync(join(dist, "index.html"))) {
  console.error("dist/index.html is missing. Run `npm run build` first.");
  process.exit(1);
}

const walk = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));
const pages = walk(dist).filter((f) => f.endsWith(".html"));
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
const metas = (html) => [...html.matchAll(/<meta\s[^>]*>/g)].map((m) => m[0]);
const meta = (html, key) => metas(html).find((t) => attr(t, "name") === key || attr(t, "property") === key);
const content = (html, key) => {
  const t = meta(html, key);
  return t ? attr(t, "content").replace(/&amp;/g, "&").replace(/&quot;/g, '"') : undefined;
};
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const text = (html) => decode(html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ");
const urlPath = (page) => {
  const rel = "/" + relative(dist, page).replace(/\\/g, "/");
  return rel.endsWith("/index.html") ? rel.slice(0, -"index.html".length) : rel;
};

const titles = new Map();
const descriptions = new Map();
const canonicals = new Map();

for (const page of pages) {
  const html = readFileSync(page, "utf8");
  const name = urlPath(page);
  const is404 = name === "/404.html";

  ok(/<html lang="en">/.test(html), name, "html element needs lang");
  ok(/<meta name="viewport"/.test(html), name, "missing viewport meta");
  ok(/<link rel="icon"/.test(html), name, "missing favicon link");
  ok((html.match(/redirect-probe\.svg/g) || []).length === 1, name, "needs the old-host redirect script exactly once");

  const titleTags = html.match(/<title>[\s\S]*?<\/title>/g) || [];
  ok(titleTags.length === 1, name, `expected 1 <title>, found ${titleTags.length}`);
  const title = decode((titleTags[0] || "").replace(/<\/?title>/g, "").trim());
  ok(title.length >= 15 && title.length <= 70, name, `title length ${title.length} (want 15 to 70): ${title}`);
  if (!is404) {
    ok(!titles.has(title), name, `title duplicates ${titles.get(title)}`);
    titles.set(title, name);
  }

  const desc = content(html, "description");
  ok(desc && desc.length >= 70 && desc.length <= 165, name, `description length ${desc?.length} (want 70 to 165)`);
  if (!is404 && desc) {
    ok(!descriptions.has(desc), name, `description duplicates ${descriptions.get(desc)}`);
    descriptions.set(desc, name);
  }

  const robots = content(html, "robots") || "";
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (is404) {
    ok(/noindex/.test(robots), name, "404 page must be noindex");
  } else {
    ok(!/noindex/.test(robots), name, "indexable page is marked noindex");
    ok(canonical === SITE + name, name, `canonical ${canonical} should be ${SITE + name}`);
    canonicals.set(name, canonical);
    ok(content(html, "og:url") === canonical, name, "og:url must equal canonical");
  }
  ok(!OLD_HOSTS.some((h) => (canonical || "").includes(h) || (content(html, "og:url") || "").includes(h)), name, "canonical or og:url points at an old host");

  for (const key of ["og:title", "og:description", "og:image", "og:type", "og:site_name", "twitter:card", "twitter:image"]) ok(!!content(html, key), name, `missing ${key}`);
  const ogImage = content(html, "og:image") || "";
  ok(ogImage.startsWith(SITE + "/"), name, `og:image must be an absolute URL on ${SITE}`);
  ok(existsSync(join(dist, ogImage.replace(SITE, ""))), name, `og:image file missing: ${ogImage}`);

  // Headings: exactly one h1, no skipped levels going down.
  const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
  ok(levels.filter((l) => l === 1).length === 1, name, `expected one h1, found ${levels.filter((l) => l === 1).length}`);
  levels.forEach((l, i) => {
    if (i > 0 && l > levels[i - 1] + 1) fail(name, `heading jumps from h${levels[i - 1]} to h${l}`);
  });
  checks++;

  // Images need alt text (empty alt is allowed for decorative images).
  for (const img of html.match(/<img\s[^>]*>/g) || []) ok(attr(img, "alt") !== undefined, name, `img without alt: ${img.slice(0, 80)}`);

  // Structured data must parse.
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  if (!is404) ok(blocks.length === 1, name, `expected 1 JSON-LD block, found ${blocks.length}`);
  for (const b of blocks) {
    let data;
    try {
      data = JSON.parse(b);
    } catch (e) {
      fail(name, `JSON-LD does not parse: ${e.message}`);
      continue;
    }
    ok(data["@context"] === "https://schema.org", name, "JSON-LD needs @context https://schema.org");
    const types = (data["@graph"] || [data]).flatMap((n) => [].concat(n["@type"] || []));
    const want =
      name === "/" ? ["WebSite", "Organization", "Person", "ProfilePage"]
      : name.startsWith("/services/") ? ["Service", "FAQPage", "BreadcrumbList", "WebPage"]
      : name.startsWith("/examples/") ? ["WebPage", "BreadcrumbList", "Person"]
      : ["CreativeWork", "BreadcrumbList", "Person"];
    // Structured data may only describe what the reader can see: every FAQ question and answer must be on the page.
    const visible = text(html);
    for (const n of data["@graph"] || []) {
      if (n["@type"] !== "FAQPage") continue;
      ok(n.mainEntity.length >= 3, name, "FAQPage needs at least 3 questions");
      for (const q of n.mainEntity) {
        ok(visible.includes(q.name), name, `FAQ question not visible on the page: ${q.name}`);
        ok(visible.includes(q.acceptedAnswer.text), name, `FAQ answer not visible on the page: ${q.name}`);
      }
    }
    for (const t of want) ok(types.includes(t), name, `JSON-LD is missing ${t}`);
    const ids = JSON.stringify(data).match(/"@id":"([^"]+)"/g) || [];
    ok(ids.every((i) => i.includes(SITE)), name, "every JSON-LD @id should sit on the site URL");
  }

  // Internal links and anchors resolve.
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const raw = decode(m[1]);
    if (/^(https?:|mailto:|tel:|data:|\/\/)/.test(raw)) continue;
    checks++;
    const [pathPart, hash] = raw.split("#");
    if (!pathPart) {
      if (hash && !ids.has(hash)) fail(name, `anchor #${hash} has no target`);
      continue;
    }
    const base = pathPart.startsWith("/") ? dist : dirname(page);
    let target = join(base, pathPart.split("?")[0]);
    if (pathPart.endsWith("/") || (existsSync(target) && statSync(target).isDirectory())) target = join(target, "index.html");
    if (!existsSync(target)) fail(name, `broken link ${raw}`);
    else if (hash && target.endsWith(".html")) {
      const other = readFileSync(target, "utf8");
      if (!new RegExp(`\\sid="${hash}"`).test(other)) fail(name, `link ${raw}: #${hash} not found in target`);
    }
  }

  // The words a searcher would use must be in the HTML itself, not only after JavaScript runs.
  if (name === "/") {
    const body = text(html);
    for (const phrase of ["M S Ravikiran", "Arka Labs", "React", "Node.js", "PostgreSQL", "SaaS development", "Marketplaces", "AI integrations", "Rquest", "CaratLane", "Audio Digest", "Freelance"])
      ok(body.toLowerCase().includes(phrase.toLowerCase()), name, `prerendered text is missing "${phrase}"`);
    ok(body.length > 8000, name, `prerendered text is thin (${body.length} chars)`);
    ok(/<a [^>]*href="work\/[a-z]+\/"/.test(html), name, "home page should link to case study pages");
    ok(/<a [^>]*href="services\/[a-z-]+\/"/.test(html), name, "home page should link to service pages");
    ok(/<a [^>]*href="examples\/[a-z-]+\/"/.test(html), name, "home page should link to the example pages");
  }
}

// sitemap.xml and robots.txt
const sitemap = existsSync(join(dist, "sitemap.xml")) ? readFileSync(join(dist, "sitemap.xml"), "utf8") : "";
ok(sitemap.startsWith("<?xml") && sitemap.includes("http://www.sitemaps.org/schemas/sitemap/0.9"), "sitemap.xml", "missing or not a sitemap");
ok(sitemap.includes("/services/"), "sitemap.xml", "lists no service pages");
ok(sitemap.includes("/examples/"), "sitemap.xml", "lists no example pages");
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
ok(locs.length >= 2, "sitemap.xml", "lists fewer than 2 URLs");
for (const loc of locs) {
  const path = loc.replace(SITE, "");
  ok(loc.startsWith(SITE + "/"), "sitemap.xml", `${loc} is not on ${SITE}`);
  ok(canonicals.get(path) === loc, "sitemap.xml", `${loc} has no page whose canonical matches`);
}
for (const [path, c] of canonicals) ok(locs.includes(c), "sitemap.xml", `indexable page ${path} is not in the sitemap`);
const robots = existsSync(join(dist, "robots.txt")) ? readFileSync(join(dist, "robots.txt"), "utf8") : "";
ok(/^User-agent: \*/m.test(robots), "robots.txt", "missing User-agent line");
ok(!/^Disallow: \/\s*$/m.test(robots), "robots.txt", "blocks the whole site");
ok(robots.includes(`Sitemap: ${SITE}/sitemap.xml`), "robots.txt", "must point at the sitemap");

// Share image size
const png = existsSync(join(dist, "og.png")) ? readFileSync(join(dist, "og.png")) : Buffer.alloc(0);
ok(png.length > 24 && png.readUInt32BE(16) === 1200 && png.readUInt32BE(20) === 630, "og.png", "must be a 1200 x 630 PNG");
ok(existsSync(join(dist, "llms.txt")) && readFileSync(join(dist, "llms.txt"), "utf8").startsWith("# Arka Labs"), "llms.txt", "missing or malformed");
ok(existsSync(join(dist, "redirect-probe.svg")), "redirect-probe.svg", "missing: the old-host redirect depends on it");

if (failures.length) {
  console.error(`SEO check failed: ${failures.length} problem(s) in ${checks} checks\n` + failures.map((f) => `  - ${f}`).join("\n"));
  process.exit(1);
}
console.log(`SEO check passed: ${checks} checks across ${pages.length} pages and ${locs.length} sitemap URLs`);
