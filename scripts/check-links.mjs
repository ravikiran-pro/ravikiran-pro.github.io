/*
 * HTTP status check for every external link on the built site: `npm run check:links` after a build.
 * Pass a base URL to check a deployed site instead: `npm run check:links -- https://arkalabs.xyz`.
 * Uses curl, so it follows the same proxy settings as the shell. Exits 1 if any link returns 4xx/5xx
 * or cannot be reached. Some sites refuse automated requests (403/429/999); those are reported, not failed.
 */
import { execFile } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);
const dist = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
const live = process.argv[2]?.replace(/\/$/, "");

async function status(url, method = "HEAD") {
  const args = ["-s", "-o", "/dev/null", "-w", "%{http_code}", "-L", "--max-redirs", "8", "-m", "25", "-A", "Mozilla/5.0 (compatible; arkalabs-link-check)"];
  if (method === "HEAD") args.push("-I");
  try {
    const { stdout } = await run("curl", [...args, url]);
    return Number(stdout.trim()) || 0;
  } catch (e) {
    return Number(String(e.stdout || "").trim()) || 0;
  }
}

async function pages() {
  if (!live) {
    const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
    return walk(dist)
      .filter((f) => f.endsWith(".html"))
      .map((f) => ({ name: f.replace(dist, ""), html: readFileSync(f, "utf8") }));
  }
  // Live mode: the home page plus every URL in the sitemap.
  const get = async (u) => (await run("curl", ["-s", "-L", "-m", "25", u], { maxBuffer: 1 << 24 })).stdout;
  const sitemap = await get(`${live}/sitemap.xml`);
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(/^https?:\/\/[^/]+/, live));
  const list = urls.length ? urls : [`${live}/`];
  const out = [];
  for (const u of list) {
    const code = await status(u, "GET");
    if (code !== 200) console.log(`  page ${u} -> ${code}`);
    out.push({ name: u, html: await get(u) });
  }
  return out;
}

const found = new Map();
for (const { name, html } of await pages()) {
  for (const m of html.matchAll(/<a\s[^>]*?href="(https?:\/\/[^"]+)"/g)) {
    const url = m[1].replace(/&amp;/g, "&");
    if (!found.has(url)) found.set(url, new Set());
    found.get(url).add(name);
  }
}

const results = [];
const queue = [...found.keys()];
await Promise.all(
  Array.from({ length: 6 }, async () => {
    while (queue.length) {
      const url = queue.shift();
      let code = await status(url);
      if (code === 0 || code === 405 || code >= 400) code = await status(url, "GET"); // some servers reject HEAD
      results.push({ url, code, on: [...found.get(url)] });
    }
  }),
);

const blocked = (c) => c === 403 || c === 429 || c === 999;
results.sort((a, b) => a.url.localeCompare(b.url));
for (const r of results) console.log(`${r.code === 0 ? "ERR" : r.code}  ${r.url}`);
const broken = results.filter((r) => r.code === 0 || (r.code >= 400 && !blocked(r.code)));
const refused = results.filter((r) => blocked(r.code));
if (refused.length) console.log(`\n${refused.length} link(s) refused the automated request (check by hand): ${refused.map((r) => r.url).join(", ")}`);
if (broken.length) {
  console.error(`\n${broken.length} broken or unreachable link(s):\n` + broken.map((r) => `  ${r.code || "no response"}  ${r.url}  (on ${r.on.join(", ")})`).join("\n"));
  process.exit(1);
}
console.log(`\nAll ${results.length} external links answered.`);
