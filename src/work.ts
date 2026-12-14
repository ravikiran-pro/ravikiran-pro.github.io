/*
 * Projects, reusable code, the open-source record and references.
 * Sources: resume versions, the ARKA Labs site, and the GitHub audit of 13 Dec 2026.
 * Client names are shown, with a link only where the product or code is public.
 * Agreement and invoice numbers never appear.
 */

export type Link = { label: string; href: string };

export type CaseStudy = { challenge: string; build: string; outcome: string };
export type Project = {
  id: string;
  title: string;
  year: string;
  role: string;
  context: string;
  open: boolean;
  summary: string;
  stack: string[];
  highlights?: string[];
  facts?: { k: string; v: string }[];
  study?: CaseStudy;
  client?: Link;
  links?: Link[];
};

const projectList: Project[] = [
  {
    id: "rquest",
    title: "Rquest, a marketplace for local shops",
    year: "2026",
    role: "Sole engineer",
    context: "Client engagement through Arka Labs, fixed milestones",
    client: { label: "Rquest", href: "https://rquest.onrender.com" },
    open: false,
    summary:
      "A hyper-local marketplace where neighbourhood shops sell to customers within 150 km. Passwordless sign-in, a multi-variant catalogue with bulk CSV import, merchant storefronts, live chat that carries quotations into checkout, and a merchant dashboard.",
    stack: ["React", "Vite", "Express", "Sequelize", "PostgreSQL", "Socket.IO", "AI SDK", "Cloudflare R2"],
    highlights: [
      "WhatsApp and SMS one-time-code sign-in, with rate limiting, SMS fallback and JWT sessions",
      "Bulk CSV catalogue endpoint that validates columns before import",
      "Merchant hub: store open and closed toggles, storefront links, order processing",
      "Address autocomplete and radius search across a 150 km area",
    ],
    facts: [
      { k: "Lines of code", v: "65,369" },
      { k: "Files", v: "246" },
      { k: "Migrations", v: "19" },
      { k: "Commits in 90 days", v: "146" },
    ],
    study: {
      challenge:
        "Neighbourhood shops sold over phone and WhatsApp, with no catalogue and no order trail. They needed a marketplace they could run from a browser: sign-in without passwords, a catalogue pasted in from a spreadsheet, and delivery limited to a 150 km radius.",
      build:
        "React and Vite on an Express and Sequelize API. Distance search runs in Postgres, with address autocomplete in front of it. Socket.IO chat carries quotations into the cart and checkout. Product media is stored on Cloudflare R2.",
      outcome:
        "Running in production at rquest.onrender.com. The first milestone (monorepo modernisation, schema with a self-healing migration engine, merchant hub, geocoding and CSV import) was delivered on 28 Oct 2026. The next milestone is in build. Figures are from the code audit of 13 Dec 2026.",
    },
    links: [
      { label: "Open the live site", href: "https://rquest.onrender.com" },
      { label: "Read the code on GitHub", href: "https://github.com/ravikiran-pro/rquest" },
    ],
  },
  {
    id: "learning",
    title: "AI course platform with in-browser code runner",
    year: "2026",
    role: "Owner",
    context: "Self-built product, open source",
    open: true,
    summary:
      "Structured learning tracks where AI drafts module content and a person reviews it before a learner sees it. Guest and GitHub sign-in, progress per section, and a code runner in the browser.",
    stack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "MongoDB", "Mastra", "OpenAI"],
    study: {
      challenge:
        "Course content goes stale quickly, and AI-written text is hard to trust. The aim was a platform where tracks, modules and sections are structured data, and AI drafts land in a typed database field for review.",
      build:
        "Next.js App Router in TypeScript on Prisma. A Mastra workflow, kept in its own repository, chains OpenAI drafting with schema checks and storage.",
      outcome:
        "Deployed on Vercel and open source. It is also where I prove out the AI pattern I offer clients: a content pipeline, not a chatbot.",
    },
    links: [
      { label: "Open the live site", href: "https://learning-platform-ecru-alpha.vercel.app" },
      { label: "Read the code on GitHub", href: "https://github.com/ravikiran-pro/learning-platform" },
      { label: "Read the Mastra workflow", href: "https://github.com/ravikiran-pro/learning-platform-mastra" },
    ],
  },
  {
    id: "lending",
    title: "Lending platform for a financial client",
    year: "2026",
    role: "Senior Software Developer, Programming.com",
    context: "Financial services, six-person team",
    open: false,
    summary:
      "A metadata-driven platform: dynamic forms, field mapping, calculations, a rule engine and legal document generation. Part of the work was refactoring a legacy React, Node and PostgreSQL codebase into modular services.",
    stack: ["React", "Node.js", "TypeScript", "PostgreSQL", "GraphQL"],
  },
  {
    id: "clinicians",
    title: "Audio Digest, continuing education for clinicians",
    year: "2025 to 2026",
    role: "Senior Software Developer, Programming.com",
    context: "Healthcare education (CME), two-person team",
    client: { label: "Audio Digest", href: "https://www.audio-digest.org" },
    open: false,
    summary:
      "Audio Digest runs CME lectures that clinicians listen to for credits. I converted its content platform to multi-tenant, built the admin dashboard with role-based access, and wrote the Prisma database setup scripts.",
    stack: ["React", "Node.js", "Prisma", "PostgreSQL"],
    links: [{ label: "Visit Audio Digest", href: "https://www.audio-digest.org" }],
  },
  {
    id: "assistants",
    title: "Colabo, AI assistants for team collaboration",
    year: "2025",
    role: "Senior Full Stack Engineer, Crayon'd",
    context: "Enterprise collaboration product",
    client: { label: "Colabo", href: "https://gitlab.com/Ravikiran412/colabo-ia" },
    open: false,
    summary:
      "Real-time collaboration and workspace automation. The OpenAI assistant calls tools to create actions, filter work, break tasks down, take notes and run brainstorms, and it waits for approval before it acts. Slack integration brings it into the team's channels.",
    stack: ["React", "Redux", "Node.js", "Go", "GraphQL", "WebSockets", "OpenAI", "Slack API", "Firebase"],
    links: [{ label: "Read the AI code on GitLab", href: "https://gitlab.com/Ravikiran412/colabo-ia" }],
  },
  {
    id: "nocode",
    title: "QDM, a no-code platform for AINQA",
    year: "2020 to 2024",
    role: "Senior Full Stack Engineer, Crayon'd",
    context: "Digital health platform for AINQA",
    client: { label: "AINQA", href: "https://ainqa.com" },
    open: false,
    summary:
      "A drag-and-drop UI builder with an entity designer, form configurator, rule builder and a UI compiler that turns JSON metadata into React or React Native code. Later versions added AI code generation with OpenAI and the Vercel AI SDK. The shared component library is published on npm. I also built the AINQA website in one week with a team of three.",
    stack: ["React", "TypeScript", "MUI", "Redux", "Express", "ArangoDB", "OpenAI"],
    highlights: [
      "Reusable React and TypeScript component library, published as qdm-component-library",
      "UI compiler from JSON metadata to React and React Native",
      "Schemas stored in ArangoDB, shipped as a PWA",
    ],
    links: [
      { label: "See the component library on npm", href: "https://www.npmjs.com/package/qdm-component-library" },
      { label: "Visit AINQA", href: "https://ainqa.com" },
    ],
  },
  {
    id: "testgen",
    title: "AI test generator for an automotive testing platform",
    year: "2024",
    role: "Senior Full Stack Engineer, Crayon'd",
    context: "Automotive testing",
    open: false,
    summary: "Generates end-to-end test cases from user stories and UI mockups, with reporting and an execution pipeline.",
    stack: ["React", "Node.js", "OpenAI", "Playwright"],
  },
  {
    id: "caratlane",
    title: "CaratLane, digital gold and store operations",
    year: "2020 to 2025",
    role: "Full Stack Engineer, Crayon'd",
    context: "Jewellery e-commerce, part of Tata's Titan group",
    client: { label: "CaratLane", href: "https://www.caratlane.com" },
    open: false,
    summary:
      "Modules for CaratLane, the jewellery brand: digital gold buying and selling, refund management, store appointments, analytics and vendor reporting, running on AWS Lambda and Kafka.",
    stack: ["Node.js", "MongoDB", "MySQL", "AWS ECS", "AWS Lambda", "Kafka"],
    links: [{ label: "Visit CaratLane", href: "https://www.caratlane.com" }],
  },
  {
    id: "csk",
    title: "Auction room app for Chennai Super Kings",
    year: "2021",
    role: "Front-end developer, Crayon'd",
    context: "IPL 2021 player auction",
    open: false,
    summary:
      "The app the Chennai Super Kings team used during the IPL 2021 auction. I built the UI on my own, with Firebase realtime chat between team members and live socket updates as bids came in.",
    stack: ["React", "Firebase", "Socket.IO"],
  },
  {
    id: "creditnirvana",
    title: "Credit Nirvana, legal notices for unpaid loans",
    year: "2019 to 2021",
    role: "Developer",
    context: "Debt collection platform for lenders",
    client: { label: "Credit Nirvana", href: "https://www.creditnirvana.ai" },
    open: false,
    summary: "The module that generates legal notices for unpaid loans, used by lenders on Credit Nirvana's debt management platform.",
    stack: ["React", "Bootstrap"],
    links: [{ label: "Visit Credit Nirvana", href: "https://www.creditnirvana.ai" }],
  },
  {
    id: "emtax",
    title: "Emtax, VAT software for the Gulf",
    year: "2019 to 2021",
    role: "Developer",
    context: "Tax software used in Saudi Arabia, Bahrain and the UAE",
    client: { label: "Emtax", href: "https://emtaxtech.com" },
    open: false,
    summary: "Features, bug fixes and client support on a VAT calculation product used by businesses in Saudi Arabia, Bahrain and the UAE.",
    stack: ["JavaScript", "jQuery", "Node.js", "PostgreSQL"],
    links: [{ label: "Visit Emtax", href: "https://emtaxtech.com" }],
  },
  {
    id: "docs",
    title: "Real-time collaborative editor",
    year: "2025",
    role: "Owner",
    context: "Open source",
    open: true,
    summary: "Shared document editing with live multi-cursor presence, versioning and conflict-safe updates over a socket layer.",
    stack: ["Tiptap", "React", "WebSockets", "Node.js"],
    study: {
      challenge:
        "Shared drafts are where most in-house editors fail: two people typing in one document, and the last save wins. The goal was a versioned document with presence and conflict-safe updates.",
      build: "Tiptap as the editor core in React, with versioning, live presence and multi-cursor updates carried over WebSockets on a Node service.",
      outcome: "Open source. It is the real-time editing pattern I reuse when collaboration is the feature.",
    },
    links: [{ label: "Read the code on GitHub", href: "https://github.com/ravikiran-pro/docs-collab" }],
  },
  {
    id: "proxy",
    title: "Edge CORS proxy",
    year: "2025",
    role: "Owner and maintainer",
    context: "Open source, MIT licence",
    open: true,
    summary: "A reverse proxy on Cloudflare Workers that fixes CORS, adds Turnstile checks and handles m3u8 media streams.",
    stack: ["Nitro", "Cloudflare Workers", "TypeScript", "Turnstile"],
    study: {
      challenge:
        "Client integrations kept hitting the same problems: CORS on third-party APIs, and media streams that break in a plain fetch. The fix had to run at the edge, cost almost nothing per request, and stay out of the client's own auth.",
      build: "A Nitro app on Cloudflare Workers: header rewrites, Turnstile checks in front of the pass-through, and m3u8 manifest handling.",
      outcome: "MIT-licensed. Its workflow is also the CI reference for my other repositories.",
    },
    links: [{ label: "Read the code on GitHub", href: "https://github.com/ravikiran-pro/simple-proxy" }],
  },
];

const order = ["rquest", "caratlane", "clinicians", "csk", "nocode", "assistants", "learning", "lending", "testgen", "creditnirvana", "emtax", "docs", "proxy"];
export const projects: Project[] = order.map((id) => projectList.find((p) => p.id === id)!);

/* Public repositories I reuse on client work. */
export const toolkit = [
  { name: "rquest", what: "Marketplace platform for local shops", kind: "Product", href: "https://github.com/ravikiran-pro/rquest" },
  { name: "rquest-catalogue", what: "Catalogue extraction service", kind: "Service", href: "https://github.com/ravikiran-pro/rquest-catalogue" },
  { name: "learning-platform", what: "AI course platform with a code runner", kind: "Product", href: "https://github.com/ravikiran-pro/learning-platform" },
  { name: "learning-platform-mastra", what: "Mastra workflow that drafts course content", kind: "AI workflow", href: "https://github.com/ravikiran-pro/learning-platform-mastra" },
  { name: "docs-collab", what: "Real-time Tiptap editor", kind: "App", href: "https://github.com/ravikiran-pro/docs-collab" },
  { name: "simple-proxy", what: "CORS reverse proxy on Cloudflare Workers", kind: "Tool, MIT", href: "https://github.com/ravikiran-pro/simple-proxy" },
  { name: "ImageCDN", what: "Serves and resizes images on request", kind: "Service", href: "https://github.com/ravikiran-pro/ImageCDN" },
  { name: "kafka-alert-rule-engine", what: "Rule engine over Kafka event streams", kind: "Service", href: "https://github.com/ravikiran-pro/kafka-alert-rule-engine" },
  { name: "node-fastify-boilerplate", what: "Fastify API starter with env config", kind: "Starter", href: "https://github.com/ravikiran-pro/node-fastify-boilerplate" },
];

/* The open-source record, alongside the jobs. */
export const openRecord = [
  {
    period: "Nov 2026",
    title: "AI course platform",
    body: "Designed and shipped the platform on Next.js and Prisma, plus the Mastra workflow repository behind its content. Deployed on Vercel with guest sign-in, progress tracking and an in-browser code runner.",
    href: "https://github.com/ravikiran-pro/learning-platform",
  },
  {
    period: "2025",
    title: "Real-time and tooling",
    body: "A Tiptap collaboration editor, an edge CORS proxy with Turnstile, and a Fastify API starter with structured routes and env config. Each one later shortened client work.",
    href: "https://github.com/ravikiran-pro/docs-collab",
  },
  {
    period: "2023",
    title: "Backend services",
    body: "An image CDN that resizes on request, and a rule engine that evaluates alert conditions over Kafka event streams.",
    href: "https://github.com/ravikiran-pro/kafka-alert-rule-engine",
  },
  {
    period: "2019 to 2022",
    title: "Foundations",
    body: "Python and C++ utilities, data-structure implementations, GoSafe, and covid19hires: a hiring board and its Flask API built during the pandemic.",
    href: "https://github.com/ravikiran-pro?tab=repositories",
  },
];

export const references = [
  {
    title: "Client reference: Rquest",
    body: "Sole engineer on Rquest, a fixed-milestone marketplace build: a written scope split into milestones, each accepted and invoiced on delivery. Ask, and I'll arrange a call with the client.",
  },
  {
    title: "Verified registration",
    body: "Arka Labs, proprietor M S Ravikiran, registered on 24 Sep 2026 under Udyam UDYAM-TN-34-0125177 as an MSME (Micro, NIC 62011). You can check it on the Udyam register.",
  },
  {
    title: "Public engineering record",
    body: "47 public repositories under github.com/ravikiran-pro. The Rquest codebase is 65,369 lines, with 146 commits in the 90 days to 13 Dec 2026. The audit snapshot is available on request.",
  },
];

export const studioFacts = [
  { k: "Registered", v: "24 Sep 2026" },
  { k: "Udyam number", v: "UDYAM-TN-34-0125177" },
  { k: "Classification", v: "MSME, Micro, computer programming (NIC 62011)" },
  { k: "Based in", v: "Chennai, Tamil Nadu" },
  { k: "Works with", v: "Clients across India remotely, and on site in Chennai on request" },
];

/* Products and brands I have built for. Linked where there is a public site. */
export const clients: Link[] = [
  { label: "Rquest", href: "https://rquest.onrender.com" },
  { label: "CaratLane", href: "https://www.caratlane.com" },
  { label: "Audio Digest", href: "https://www.audio-digest.org" },
  { label: "Chennai Super Kings", href: "" },
  { label: "AINQA", href: "https://ainqa.com" },
  { label: "Credit Nirvana", href: "https://www.creditnirvana.ai" },
  { label: "Emtax", href: "https://emtaxtech.com" },
  { label: "Colabo", href: "https://gitlab.com/Ravikiran412/colabo-ia" },
];
