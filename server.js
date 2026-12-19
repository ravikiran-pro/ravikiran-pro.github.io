/**
 * One process for the whole site, the same way Rquest runs: the prerendered pages in dist/ and the
 * contact endpoint share one Render web service. No dependencies, Node 18+ (global fetch).
 *
 * Env:
 *   PORT                    set by Render
 *   EMAIL_PROVIDER          brevo | resend (default brevo)
 *   EMAIL_FROM              "Arka Labs <sender@verified-domain>", a sender the provider has verified
 *   BREVO_API_KEY           when EMAIL_PROVIDER=brevo
 *   RESEND_API_KEY          when EMAIL_PROVIDER=resend
 *   CONTACT_TO              where messages go (default proraviki@gmail.com)
 */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { brotliCompressSync, gzipSync } from "node:zlib";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "dist");
const PORT = Number(process.env.PORT) || 3000;
const PROVIDER = (process.env.EMAIL_PROVIDER || "brevo").toLowerCase();
const EMAIL_FROM = process.env.EMAIL_FROM || "";
const CONTACT_TO = process.env.CONTACT_TO || "proraviki@gmail.com";
const ORIGINS = new Set(["https://arkalabs.xyz", "https://www.arkalabs.xyz"]);
const DEV = process.env.NODE_ENV === "development";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
};
const COMPRESS = new Set([".html", ".js", ".css", ".json", ".xml", ".txt", ".svg"]);
const SECURITY = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "SAMEORIGIN",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
};

/* ---------- static files ---------- */

const cache = new Map(); // path -> { body, br, gz, type }

async function load(file) {
  if (!DEV && cache.has(file)) return cache.get(file);
  const body = await readFile(file);
  const ext = extname(file);
  const entry = { body, type: TYPES[ext] || "application/octet-stream" };
  if (COMPRESS.has(ext) && body.length > 1024) {
    entry.br = brotliCompressSync(body);
    entry.gz = gzipSync(body);
  }
  if (!DEV) cache.set(file, entry);
  return entry;
}

async function isFile(p) {
  try {
    return (await stat(p)).isFile();
  } catch {
    return false;
  }
}

async function resolve(pathname) {
  let rel;
  try {
    rel = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const abs = normalize(join(ROOT, rel));
  if (abs !== ROOT && !abs.startsWith(ROOT + sep)) return null;
  if (rel.endsWith("/")) return (await isFile(join(abs, "index.html"))) ? { file: join(abs, "index.html") } : null;
  if (await isFile(abs)) return { file: abs };
  // /services/ai-integration -> /services/ai-integration/
  if (await isFile(join(abs, "index.html"))) return { redirect: `${pathname}/` };
  return null;
}

function cacheControl(file) {
  if (file.includes(`${sep}assets${sep}`)) return "public, max-age=31536000, immutable";
  if (file.endsWith(".html") || file.endsWith(".xml") || file.endsWith(".txt")) return "public, max-age=0, must-revalidate";
  return "public, max-age=86400";
}

async function sendFile(req, res, file, status = 200) {
  const f = await load(file);
  const accept = String(req.headers["accept-encoding"] || "");
  const headers = { ...SECURITY, "Content-Type": f.type, "Cache-Control": cacheControl(file), Vary: "Accept-Encoding" };
  let body = f.body;
  if (f.br && /\bbr\b/.test(accept)) [body, headers["Content-Encoding"]] = [f.br, "br"];
  else if (f.gz && /\bgzip\b/.test(accept)) [body, headers["Content-Encoding"]] = [f.gz, "gzip"];
  headers["Content-Length"] = body.length;
  res.writeHead(status, headers);
  res.end(req.method === "HEAD" ? undefined : body);
}

async function serveStatic(req, res, url) {
  if (req.method !== "GET" && req.method !== "HEAD") return json(res, 405, { error: "Method not allowed" });
  if (url.pathname === "/index.html") return redirect(res, "/" + url.search);
  const hit = await resolve(url.pathname);
  if (hit?.redirect) return redirect(res, hit.redirect + url.search);
  if (hit?.file) return sendFile(req, res, hit.file);
  return sendFile(req, res, join(ROOT, "404.html"), 404);
}

function redirect(res, location) {
  res.writeHead(301, { ...SECURITY, Location: location, "Cache-Control": "public, max-age=3600" });
  res.end();
}

function json(res, status, data) {
  res.writeHead(status, { ...SECURITY, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(data));
}

/* ---------- contact endpoint ---------- */

const hits = new Map(); // ip -> timestamps in the last window
const WINDOW = 10 * 60 * 1000;
const LIMIT = 5;

function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > WINDOW) hits.delete(k);
  return recent.length > LIMIT;
}

function readBody(req, max = 20_000) {
  return new Promise((ok, fail) => {
    let size = 0;
    const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > max) {
        fail(Object.assign(new Error("Too large"), { status: 413 }));
        req.destroy();
      } else chunks.push(c);
    });
    req.on("end", () => ok(Buffer.concat(chunks).toString("utf8")));
    req.on("error", fail);
  });
}

const clean = (v, max) => (typeof v === "string" ? v.replace(/\r\n?/g, "\n").trim().slice(0, max) : "");
const oneLine = (v) => v.replace(/\s+/g, " ");
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function validate(raw) {
  const b = {
    name: oneLine(clean(raw.name, 120)),
    email: oneLine(clean(raw.email, 200)),
    company: oneLine(clean(raw.company, 200)),
    need: oneLine(clean(raw.need, 80)),
    budget: oneLine(clean(raw.budget, 80)),
    when: oneLine(clean(raw.when, 80)),
    message: clean(raw.message, 5000),
    page: oneLine(clean(raw.page, 200)),
  };
  if (b.name.length < 2) return { error: "Add your name." };
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(b.email)) return { error: "Add an email address I can reply to." };
  if (b.message.length < 20) return { error: "Add a sentence or two about the work." };
  return { enquiry: b };
}

function compose(b) {
  const given = (v) => v || "Not given";
  const sentAt = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
  // Every field of the form, under the labels the visitor saw, in the order they answered.
  const rows = [
    ["Looking for", given(b.need)],
    ["Budget", given(b.budget)],
    ["Start", given(b.when)],
    ["Name", given(b.name)],
    ["Email", given(b.email)],
    ["Company or website", given(b.company)],
  ];
  const meta = [
    ["Sent from page", `https://arkalabs.xyz${b.page || "/"}`],
    ["Sent at", `${sentAt} IST`],
  ];
  const subject = `New enquiry from ${b.name}${b.need ? `: ${b.need}` : ""}`;
  const line = (k, v) => `${k}: ${v}`;
  const text = [
    "New enquiry from arkalabs.xyz",
    "",
    ...rows.map(([k, v]) => line(k, v)),
    "",
    "Project details:",
    b.message,
    "",
    ...meta.map(([k, v]) => line(k, v)),
    "",
    `Reply to this email to answer ${b.name} at ${b.email}.`,
  ].join("\n");
  const tr = ([k, v]) =>
    `<tr><td style="width:170px;padding:8px 16px 8px 0;color:#666;white-space:nowrap;vertical-align:top;border-bottom:1px solid #eee">${esc(k)}</td><td style="padding:8px 0;border-bottom:1px solid #eee;font-weight:600">${esc(v)}</td></tr>`;
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:auto;color:#111;font-size:15px">
  <h2 style="margin:0 0 16px;font-size:20px">New enquiry from arkalabs.xyz</h2>
  <table role="presentation" style="border-collapse:collapse;width:100%;margin-bottom:20px">${rows.map(tr).join("")}</table>
  <p style="margin:0 0 8px;color:#666">Project details</p>
  <div style="white-space:pre-wrap;line-height:1.55;padding:14px 16px;background:#f5f5f5;border-radius:6px;margin-bottom:20px">${esc(b.message)}</div>
  <table role="presentation" style="border-collapse:collapse;width:100%;font-size:13px;color:#666">${meta
    .map(([k, v]) => `<tr><td style="width:170px;padding:3px 16px 3px 0;white-space:nowrap">${esc(k)}</td><td style="padding:3px 0">${esc(v)}</td></tr>`)
    .join("")}</table>
  <p style="color:#888;font-size:13px;margin-top:20px">Reply to this email to answer ${esc(b.name)} at ${esc(b.email)}.</p>
</div>`;
  return { subject, text, html };
}

const parseFrom = (from) => {
  const m = from.match(/^\s*(.*?)\s*<\s*(.+?)\s*>\s*$/);
  return m ? { name: m[1] || "Arka Labs", email: m[2] } : { name: "Arka Labs", email: from.trim() };
};

async function deliver(b) {
  const { subject, text, html } = compose(b);
  const replyTo = { name: b.name, email: b.email };
  if (PROVIDER === "resend") {
    const key = process.env.RESEND_API_KEY;
    if (!key || !EMAIL_FROM) throw new Error("Resend is not configured");
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: EMAIL_FROM, to: [CONTACT_TO], reply_to: b.email, subject, text, html }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!r.ok) throw new Error(`Resend send failed (${r.status}): ${(await r.text()).slice(0, 300)}`);
    return;
  }
  const key = process.env.BREVO_API_KEY;
  if (!key || !EMAIL_FROM) throw new Error("Brevo is not configured");
  const r = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": key, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ sender: parseFrom(EMAIL_FROM), to: [{ email: CONTACT_TO }], replyTo, subject, textContent: text, htmlContent: html }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!r.ok) throw new Error(`Brevo send failed (${r.status}): ${(await r.text()).slice(0, 300)}`);
}

function sameSite(req) {
  const origin = req.headers.origin;
  if (!origin) return true; // non-browser clients; the honeypot and rate limit still apply
  if (ORIGINS.has(origin)) return true;
  try {
    const { hostname } = new URL(origin);
    return hostname === req.headers.host?.split(":")[0] || (DEV && (hostname === "localhost" || hostname === "127.0.0.1"));
  } catch {
    return false;
  }
}

async function handleContact(req, res) {
  if (req.method !== "POST") return json(res, 405, { error: "Method not allowed" });
  if (!sameSite(req)) return json(res, 403, { error: "Forbidden" });
  if (!String(req.headers["content-type"] || "").includes("application/json")) return json(res, 415, { error: "Send JSON" });
  const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim();
  if (limited(ip)) return json(res, 429, { error: "Too many messages from here in a short time." });
  let raw;
  try {
    raw = JSON.parse(await readBody(req));
  } catch (e) {
    return json(res, e.status || 400, { error: "That message could not be read." });
  }
  if (!raw || typeof raw !== "object") return json(res, 400, { error: "That message could not be read." });
  // Bots fill every field; people never see this one.
  if (clean(raw.website, 200)) return json(res, 200, { ok: true });
  const { enquiry, error } = validate(raw);
  if (error) return json(res, 422, { error });
  try {
    await deliver(enquiry);
    return json(res, 200, { ok: true });
  } catch (e) {
    console.error("contact delivery failed:", e.message);
    return json(res, 502, { error: "Your message could not be sent right now." });
  }
}

/* ---------- server ---------- */

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", "http://localhost");
    if (url.pathname === "/api/contact") return await handleContact(req, res);
    if (url.pathname === "/api/health") return json(res, 200, { ok: true });
    if (url.pathname.startsWith("/api/")) return json(res, 404, { error: "Not found" });
    return await serveStatic(req, res, url);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) json(res, 500, { error: "Server error" });
    else res.end();
  }
});

server.listen(PORT, () => console.log(`arkalabs.xyz listening on http://localhost:${PORT} (mail: ${PROVIDER}${EMAIL_FROM ? "" : ", EMAIL_FROM not set"})`));
