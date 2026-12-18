/*
 * Every line on the site lives here or in src/data/*.json.
 * Rule: agreement numbers, invoice numbers and client contact names never appear.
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
  text: "Building the next Rquest milestone through Arka Labs.",
  updated: "18 Dec 2026",
};

export const hero = {
  offer: "I build full-stack products, AI features and workflow automation.",
  engagement: `Through ${person.studio}, I take on remote software contracts and freelance projects for clients worldwide.`,
};

export const about = {
  approach: "I agree on a written scope and milestones with you, then share working software on staging each week.",
  background: "I started on tax and debt-collection software in 2019, then spent five years at Crayon'd building products for teams such as AINQA, CaratLane and Chennai Super Kings.",
  ai: "I build assistants, test generators and content pipelines, and check model output against a schema or real data before it is stored or shown.",
};

export const principles = [
  { title: "Written scope first", body: "Before any code, you get a short written scope with milestones you can check. Changes are written down too." },
  { title: "Staging every week", body: "Each week you get a staging link to working software you can click through." },
  { title: "A straight answer on fit", body: "If the work is not a good fit for me, I say so and, where I can, point you to someone better suited." },
  { title: "Handover you can use", body: "The code lives in your repository, with setup notes and docs a new engineer can follow." },
];

export const aiPatterns = [
  {
    title: "Content pipelines with a review step",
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
    body: "A codebase you inherited. I read it, list the risks in order of cost, and quote each fix separately.",
    terms: ["Written audit", "CI and a test floor", "Ranked fix list", "No lock-in"],
  },
];

/* Services: six offers, led by the contracts I want most. Proof is shown only where there is real, checkable work behind it. */
export type Offering = { title: string; body: string; stack: string; need: string; proof?: { label: string; href?: string } };
export const offerings: Offering[] = [
  {
    title: "SaaS development",
    body: "Multi-tenant products with sign-in, roles, subscriptions and an admin dashboard, from a written scope to launch, with a staging link every week.",
    stack: "React, Next.js, Node, PostgreSQL, Prisma",
    need: "SaaS product",
    proof: { label: "Audio Digest, a multi-tenant CME platform", href: "https://www.audio-digest.org" },
  },
  {
    title: "Marketplaces",
    body: "Buyer and seller apps with catalogues, bulk import, search by location, chat that turns into quotes, checkout and a merchant dashboard.",
    stack: "React, Express, PostgreSQL, Socket.IO",
    need: "Marketplace",
    proof: { label: "Rquest, live in production", href: "https://rquest.onrender.com" },
  },
  {
    title: "APIs and backend",
    body: "REST and GraphQL APIs on Node and PostgreSQL, with migrations, sign-in, roles and rate limits. Kafka events and rule engines where several services have to agree.",
    stack: "Node, Fastify, GraphQL, Kafka, Prisma",
    need: "API or backend",
    proof: { label: "CaratLane modules on Lambda and Kafka" },
  },
  {
    title: "AI integrations",
    body: "Chat that answers from your documents and calls your tools, and pipelines for drafting, extraction and test generation. Model output is checked against a schema before it is stored or shown, and actions wait for approval.",
    stack: "OpenAI, AI SDK, Mastra, LangChain",
    need: "AI integration",
    proof: { label: "Colabo, a team assistant", href: "https://gitlab.com/Ravikiran412/colabo-ia" },
  },
  {
    title: "Workflow automation",
    body: "Flows that join your CRM, inbox, sheets, WhatsApp and AI agents, so leads, invoices and follow-ups move on their own. Low-code tools for flows your team will edit, code-first tools for flows that must not fail. Self-hosted if the data must stay with you.",
    stack: "n8n, Make, Zapier, Activepieces, Temporal, Inngest, Trigger.dev",
    need: "Workflow automation",
  },
  {
    title: "Audit and rescue",
    body: "A codebase you inherited, read end to end. You get the risks ranked by cost, then the fixes that unblock shipping.",
    stack: "Written audit, CI, test floor",
    need: "Codebase audit",
    proof: { label: "Rquest monorepo modernisation" },
  },
];

export const needs = ["SaaS product", "Marketplace", "API or backend", "AI integration", "Workflow automation", "Codebase audit", "Full-time role", "Something else"];
export const timelines = ["This month", "In 1 to 3 months", "Later this year", "Just exploring"];
export const budgets = ["Under ₹1 lakh / $1k", "₹1 to 5 lakh / $1k to 6k", "₹5 to 15 lakh / $6k to 18k", "Not sure yet", "Not a project (hiring)"];
