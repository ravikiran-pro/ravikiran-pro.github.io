# M S Ravikiran

Personal site of M S Ravikiran, full-stack and AI engineer in Chennai, and of Arka Labs, his registered studio.

Canonical address: https://arkalabs.xyz (also served at https://ravikiran-portfolio.onrender.com until the domain is live).

## Run it

```bash
npm ci
npm run dev
```

## Build and check

```bash
npm run build
```

`npm run build` type-checks, builds the app, builds `src/entry-server.tsx` for Node, and runs `scripts/prerender.mjs`, which writes into `dist/`:

- `index.html` with the full home page markup, so search engines and readers without JavaScript get every word; the browser hydrates it
- `work/<id>/index.html`, a static page for each project with a written case study
- the head metadata for every page: title, description, canonical URL, Open Graph, Twitter and JSON-LD (`Person`, `Organization`, `WebSite`, `ProfilePage`; `CreativeWork` and `BreadcrumbList` on case pages)
- `sitemap.xml`, `robots.txt` and `404.html`

All titles, descriptions and structured data come from `src/seo.ts`. Set `SITE_URL` to build for another origin.

```bash
npm run lint
```

```bash
npm test
```

`npm test` runs `scripts/seo-check.mjs` against `dist/`: titles, descriptions, canonicals, social tags, one h1 per page, heading order, image alt text, JSON-LD, internal links and anchors, and that the sitemap and robots.txt agree with the pages.

```bash
npm run check:links
```

`npm run check:links` checks the HTTP status of every external link (pass a URL, such as `https://arkalabs.xyz`, to check a deployed site).

## Server and the brief form

`server.js` runs the whole site as one Node process (no dependencies): it serves the prerendered
pages in `dist/` with cache headers and compression, and `POST /api/brief` emails the contact form
to `BRIEF_TO`. Build with `npm run build`, then `npm start`.

On Render this is one web service: build `npm ci && npm run build`, start `npm start`.

| Variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `EMAIL_PROVIDER` | `brevo` or `resend` |
| `EMAIL_FROM` | a sender the provider has verified, e.g. `Arka Labs <sender@domain>` |
| `BREVO_API_KEY` or `RESEND_API_KEY` | the provider key |
| `BRIEF_TO` | optional, defaults to proraviki@gmail.com |

The endpoint only ever mails `BRIEF_TO`, sets Reply-To to the visitor, accepts same-site requests,
limits each address to 5 briefs per 10 minutes and drops anything that fills the hidden field. If
sending fails, the form offers email and WhatsApp with the brief filled in.

## Old addresses

Pages served from `ravikiran-portfolio.onrender.com` or `ravikiran-pro.github.io` move visitors to the same path on https://arkalabs.xyz, but only once `https://arkalabs.xyz/redirect-probe.svg` loads, so nothing redirects before the domain serves this site. Every page also names the arkalabs.xyz address as canonical.

Content lives in `src/content.ts`, `src/work.ts` and `src/data/`. Built with React, TypeScript and Vite, set in Archivo Variable. Every push to `main` deploys to Render and, through `.github/workflows/deploy.yml`, to GitHub Pages.
