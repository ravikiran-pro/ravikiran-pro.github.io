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

export const services = [
  {
    title: "Platform builds",
    body: "A product for real users: accounts, catalogue, cart, orders and admin. One brief and one engineer, shipped in milestones you can click through.",
    deliverables: ["a written scope", "staging every week", "handover docs"],
  },
  {
    title: "AI features",
    body: "LLM features added to a product you already have: grounded search, content pipelines, assistants that call tools. Each one with output schemas and limits.",
    deliverables: ["OpenAI and AI SDK work", "Mastra workflows", "guarded endpoints"],
  },
  {
    title: "Backend and data",
    body: "Node and Express on PostgreSQL. Versioned migrations and parameterised SQL, with caching added only where a measured bottleneck needs it.",
    deliverables: ["schema and migrations", "a REST API", "auth and sessions"],
  },
  {
    title: "Audit and rescue",
    body: "A codebase you inherited. I read it, write down the real risks in order of cost, then fix what blocks shipping.",
    deliverables: ["a written audit", "CI and a test floor", "ranked fixes"],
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

export const needs = ["A product build", "An AI feature", "Backend or API work", "A codebase audit", "A full-time hire", "Something else"];
export const budgets = ["Under ₹1 lakh", "₹1 to 5 lakh", "₹5 to 15 lakh", "Not sure yet", "Not a project (hiring)"];
