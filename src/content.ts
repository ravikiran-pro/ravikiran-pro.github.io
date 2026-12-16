/*
 * Every line on the site lives here or in src/data/*.json.
 * Rule: client names, agreement numbers and invoice numbers never appear.
 */

export const person = {
  name: "M S Ravikiran",
  short: "Ravikiran",
  city: "Chennai",
  email: "proraviki@gmail.com",
  whatsapp: "917806918248",
  phone: "+91 78069 18248",
  github: "https://github.com/ravikiran-pro",
  gitlab: "https://gitlab.com/Ravikiran412",
  studio: "Arka Labs",
  udyam: "UDYAM-TN-34-0125177",
  registered: "24 Sep 2026",
  classification: "MSME, Micro, computer programming (NIC 62011)",
  reply: "1 business day",
  availability: "Taking two projects for Q1 2027",
};

/* The "Now" line. Update the date whenever the line changes. */
export const now = {
  text: "Building the next Rquest milestone through Arka Labs, and working as a senior developer at Programming.com.",
  updated: "14 Dec 2026",
};

export const about = [
  "I started in 2019 as a developer on tax and debt-collection software, then spent five years at Crayon'd, a Chennai product studio, on products for AINQA, CaratLane, Chennai Super Kings and others. That is where I learned to own a feature from the database to the screen.",
  "In the last few years most of my work has had a model somewhere inside it: assistants that call tools, test generators, content pipelines. I treat model output like user input. It gets checked against a schema or real data before it is stored or shown.",
  "In 2026 I registered Arka Labs so clients can hire me directly. I work best with small teams that want one engineer who can take a product from a written scope to a deployed handover.",
];

export const principles = [
  { title: "Written scope first", body: "Before any code, you get a short written scope with milestones you can check. Changes are written down too." },
  { title: "Staging every week", body: "You see working software on a staging link each week, not a status report." },
  { title: "Honest estimates", body: "If something is not a good fit for me, I say so and, where I can, point you to someone better suited." },
  { title: "Handover you can use", body: "The code lives in your repository, with setup notes and docs a new engineer can follow." },
];

export const aiPatterns = [
  {
    title: "Content pipelines, not chat boxes",
    body: "On a course platform, a workflow drafts module content into a typed database field. Schema checks and retries live in the workflow, and a person reviews the draft before a learner sees it.",
    stack: "Mastra, OpenAI, Prisma, PostgreSQL",
    href: "https://github.com/ravikiran-pro/learning-platform-mastra",
  },
  {
    title: "Search that cannot invent results",
    body: "On a marketplace, Postgres returns the listings inside the search radius and the model only ranks them. If a shop is not in the table, it never reaches the screen.",
    stack: "AI SDK, Express, PostgreSQL",
  },
  {
    title: "Generation with a person in the loop",
    body: "A no-code builder that generates app code, and a test generator that turns user stories and mockups into Playwright tests. Both stop for approval before anything runs.",
    stack: "OpenAI, React, Node.js, Playwright",
  },
];

export const engagements = [
  {
    title: "Milestone build",
    price: "Fixed price per milestone",
    body: "A written scope split into milestones. Each one is paid on delivery of something you can use. This is how Rquest runs today.",
    terms: ["2 to 8 weeks typical", "Staging every week", "You own the code on payment", "30 days of support"],
  },
  {
    title: "Monthly retainer",
    price: "40 hours a month",
    body: "For the months after launch: new features, AI additions and fixes. Rolling, and you can end it with notice.",
    terms: ["Weekly planning note", "Priority on fixes", "The same engineer", "Unused hours carry over one month"],
  },
  {
    title: "Audit and rescue",
    price: "One week, fixed price",
    body: "A codebase you inherited. I read it, write down the real risks in cost order, and quote each fix separately.",
    terms: ["Written audit", "CI and a test floor", "Ranked fix list", "No lock-in"],
  },
];

/* Services: what clients hire for now. Proof is shown only where there is real, checkable work behind it. */
export type Offering = { title: string; body: string; stack: string; need: string; proof?: { label: string; href?: string } };
export const offerings: Offering[] = [
  {
    title: "Product builds",
    body: "Marketplaces, portals and SaaS products, from a written scope to launch. Accounts, payments, admin and a staging link every week.",
    stack: "React, Next.js, Node, PostgreSQL",
    need: "Product build",
    proof: { label: "Rquest, a marketplace in build", href: "https://github.com/ravikiran-pro/rquest" },
  },
  {
    title: "AI chat and assistants",
    body: "Chat that answers from your own documents and calls your tools, with streaming replies, history and an approval step before anything changes.",
    stack: "OpenAI, AI SDK, retrieval, tool calling",
    need: "AI chat or AI tools",
    proof: { label: "Colabo, a team assistant, at Crayon'd" },
  },
  {
    title: "AI tools and pipelines",
    body: "Content drafting, data extraction and test generation that run on a schedule, with typed output, retries and a cost ceiling.",
    stack: "Mastra, LangChain, structured output",
    need: "AI chat or AI tools",
    proof: { label: "Course-writing workflow on Mastra", href: "https://github.com/ravikiran-pro/learning-platform-mastra" },
  },
  {
    title: "Workflow automation",
    body: "Flows that join your CRM, inbox, sheets, WhatsApp and AI agents, so leads, invoices and follow-ups move on their own. Low-code where your team wants to edit them, code-first where they must not fail. Self-hosted if the data must stay with you.",
    stack: "n8n, Make, Zapier, Activepieces, Temporal, Inngest, Trigger.dev",
    need: "Workflow automation",
  },
  {
    title: "Component libraries",
    body: "One set of React components and design tokens that every team and product uses, documented and versioned like any other package.",
    stack: "React, TypeScript, design tokens",
    need: "Component library or package",
    proof: { label: "QDM component library for AINQA" },
  },
  {
    title: "Rule engines",
    body: "Pricing, eligibility, alerts and approvals kept as rules your team can change, so a new policy doesn't wait for a release.",
    stack: "Node, JSON rules, Kafka",
    need: "Backend, events or rules",
    proof: { label: "kafka-alert-rule-engine", href: "https://github.com/ravikiran-pro/kafka-alert-rule-engine" },
  },
  {
    title: "Kafka and event streaming",
    body: "Orders, payments and alerts passed between services as events, with retries and replays, so a slow service never drops a message.",
    stack: "Kafka, AWS Lambda, Node",
    need: "Backend, events or rules",
    proof: { label: "CaratLane modules on Lambda and Kafka" },
  },
  {
    title: "CDN and media delivery",
    body: "Images resized on request and cached at the edge, long cache rules for static files, and small proxies on Cloudflare Workers.",
    stack: "Cloudflare Workers, caching, image resizing",
    need: "DevOps, CDN or speed",
    proof: { label: "ImageCDN and simple-proxy", href: "https://github.com/ravikiran-pro/ImageCDN" },
  },
  {
    title: "Plugins and npm packages",
    body: "Editor extensions, SDKs for your API and shared internal packages, typed and published so other teams can install them.",
    stack: "TypeScript, npm, Tiptap",
    need: "Component library or package",
    proof: { label: "Real-time Tiptap editor", href: "https://github.com/ravikiran-pro/docs-collab" },
  },
  {
    title: "DevOps and architecture",
    body: "Docker, CI and cloud set up so a deploy is one step and a rollback is another. Service boundaries drawn before the code makes them for you.",
    stack: "Docker, GitHub Actions, AWS, Vercel",
    need: "DevOps, CDN or speed",
  },
  {
    title: "Backend and APIs",
    body: "REST and GraphQL APIs on Node and PostgreSQL, with versioned migrations, sign-in, roles and rate limits.",
    stack: "Node, Fastify, GraphQL, Prisma",
    need: "Backend, events or rules",
    proof: { label: "Fastify API starter", href: "https://github.com/ravikiran-pro/node-fastify-boilerplate" },
  },
  {
    title: "Audit and rescue",
    body: "A codebase you inherited, read end to end. You get the real risks ranked by cost, then the fixes that unblock shipping.",
    stack: "Written audit, CI, test floor",
    need: "Codebase audit",
    proof: { label: "Rquest monorepo modernisation" },
  },
];

export const needs = ["Product build", "AI chat or AI tools", "Workflow automation", "Backend, events or rules", "Component library or package", "DevOps, CDN or speed", "Codebase audit", "Full-time role", "Something else"];
export const timelines = ["This month", "In 1 to 3 months", "Later this year", "Just exploring"];
export const budgets = ["Under ₹1 lakh", "₹1 to 5 lakh", "₹5 to 15 lakh", "Not sure yet", "Not a project (hiring)"];
