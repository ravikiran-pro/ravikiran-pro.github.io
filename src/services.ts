/*
 * One page per service, each aimed at the search a client would type for it.
 * Every claim here comes from the projects, experience and terms elsewhere on the site. Do not add
 * results, prices or clients that are not on record.
 */
export type ServiceFaq = { q: string; a: string };
export type ServicePage = {
  slug: string;
  offering: string; // the matching title in content.ts offerings
  title: string; // <title>, 15 to 70 characters
  description: string; // meta description, 70 to 165 characters
  h1: string;
  intro: string[];
  points: string[];
  stack: string[];
  projects: string[]; // project ids from work.ts, most relevant first
  faqs: ServiceFaq[];
  example?: string; // slug of a page in examples.ts that shows this work's written output
};

const pricing: ServiceFaq = {
  q: "How is the work priced?",
  a: "Fixed price per milestone. A written scope is split into milestones of typically 2 to 8 weeks, and each one is paid when you receive something you can use. After launch, a monthly retainer of 40 hours covers new features and fixes.",
};
const ownership: ServiceFaq = {
  q: "Who owns the code?",
  a: "You do, on payment for each milestone. It lives in your repository, with setup notes and docs a new engineer can follow, and 30 days of support follow each delivery.",
};

export const servicePages: ServicePage[] = [
  {
    slug: "saas-development",
    example: "mvp-scope",
    offering: "SaaS development",
    title: "PostgreSQL SaaS Developer, React & Node.js | Arka Labs",
    description:
      "Multi-tenant SaaS on PostgreSQL, Node.js and React: sign-in, roles, subscriptions and admin dashboards. Freelance developer M S Ravikiran, remote worldwide.",
    h1: "SaaS development on PostgreSQL, Node.js and React",
    intro: [
      "I build multi-tenant SaaS products: one codebase serving many customer organisations, each with its own users, roles and data. React or Next.js runs in the browser, Node.js and Prisma run the API, and PostgreSQL holds the data.",
      "At Programming.com I converted Audio Digest's continuing-education platform to multi-tenant and built its admin dashboard with role-based access. At Crayon'd I worked on a multi-tenant SaaS framework covering service architecture, subscriptions, identity and a shared component library.",
    ],
    points: [
      "A tenant-aware PostgreSQL schema with versioned Prisma migrations",
      "Sign-in, roles and permissions per organisation",
      "Subscriptions and an admin dashboard for your own team",
      "Metadata-driven forms, calculations and rules where the product needs them",
      "A staging link to working software every week",
    ],
    stack: ["React", "Next.js", "TypeScript", "Node.js", "Prisma", "PostgreSQL", "GraphQL"],
    projects: ["clinicians", "lending", "nocode", "learning"],
    faqs: [
      {
        q: "Can you take over an existing SaaS codebase?",
        a: "Yes. Most takeovers start with a one-week audit: I read the code, list the risks in order of cost and quote each fix separately. On Rquest, the first milestone included a monorepo modernisation.",
      },
      {
        q: "Do you use Next.js or plain React?",
        a: "Both. The AI course platform runs on the Next.js App Router with Prisma and PostgreSQL. Rquest uses React and Vite on an Express and Sequelize API.",
      },
      pricing,
      ownership,
    ],
  },
  {
    slug: "marketplace-development",
    example: "mvp-scope",
    offering: "Marketplaces",
    title: "Marketplace Developer for Multi-Vendor Platforms | Arka Labs",
    description:
      "Buyer and seller marketplaces with catalogues, bulk CSV import, location search, chat and checkout. Built by M S Ravikiran, freelance full-stack developer.",
    h1: "Marketplace development, from catalogue to checkout",
    intro: [
      "Rquest, a marketplace for neighbourhood shops, runs in production with me as its sole engineer. Shops list products, customers within a 150 km radius find them, and a chat between the two turns into a quotation and then an order.",
      "The same parts carry over to other marketplaces: a catalogue sellers can fill from a spreadsheet, search by distance, chat that becomes a quote, and a dashboard where merchants run their store.",
    ],
    points: [
      "Passwordless sign-in with WhatsApp or SMS one-time codes, rate limiting and JWT sessions",
      "Multi-variant catalogues with a bulk CSV import that checks columns before anything is saved",
      "Radius search in PostgreSQL with address autocomplete",
      "Socket.IO chat that carries quotations into the cart and checkout",
      "A merchant hub for storefront links, open and closed status, and order processing",
    ],
    stack: ["React", "Vite", "Express", "Sequelize", "PostgreSQL", "Socket.IO", "Cloudflare R2"],
    projects: ["rquest", "caratlane"],
    faqs: [
      {
        q: "Can a marketplace launch in stages?",
        a: "Yes, and that is how Rquest is built. The first milestone, delivered on 28 Oct 2026, covered the schema, merchant hub, geocoding and CSV import. The next milestone is in build.",
      },
      {
        q: "Can sellers upload products from a spreadsheet?",
        a: "Yes. Rquest has a bulk CSV endpoint that validates the columns first, so a bad file is rejected before it reaches the catalogue.",
      },
      {
        q: "Have you worked on e-commerce at a larger scale?",
        a: "For five years at Crayon'd I built modules for CaratLane, the jewellery brand in Tata's Titan group: digital gold, refunds, store appointments, analytics and vendor reporting on AWS Lambda and Kafka.",
      },
      pricing,
    ],
  },
  {
    slug: "api-backend-development",
    offering: "APIs and backend",
    title: "Node.js API & Backend Developer: GraphQL, Kafka | Arka Labs",
    description:
      "REST and GraphQL APIs on Node.js and PostgreSQL, Kafka event streaming and rule engines. Freelance backend developer M S Ravikiran, Chennai, India.",
    h1: "API and backend development with Node.js",
    intro: [
      "I build REST and GraphQL APIs on Node.js, with Express or Fastify in front of PostgreSQL. Each one ships with versioned migrations, sign-in, roles and rate limits.",
      "When several services have to react to the same events, I use Kafka. The CaratLane modules for digital gold, refunds and store appointments ran on AWS Lambda and Kafka, and my open-source rule engine evaluates alert conditions over Kafka streams.",
    ],
    points: [
      "REST and GraphQL APIs on Express or Fastify",
      "PostgreSQL with Prisma or Sequelize migrations",
      "Sign-in, roles and rate limits",
      "Kafka events between services, with retries and replays",
      "Rule engines, so pricing, eligibility, alerts and approvals change without a release",
      "Edge services on Cloudflare Workers",
    ],
    stack: ["Node.js", "Express", "Fastify", "GraphQL", "PostgreSQL", "Prisma", "Kafka", "AWS Lambda", "Cloudflare Workers"],
    projects: ["caratlane", "lending", "proxy", "rquest"],
    faqs: [
      {
        q: "Which databases do you work with?",
        a: "PostgreSQL most often, through Prisma or Sequelize. Past projects also used MongoDB and MySQL at CaratLane and ArangoDB on the QDM platform.",
      },
      {
        q: "Can you work inside an existing team?",
        a: "Yes. At Programming.com I joined a six-person team on a lending platform and refactored a legacy React, Node and PostgreSQL codebase into modular services.",
      },
      {
        q: "Is any of your backend code public?",
        a: "Yes: the Kafka alert rule engine, a Fastify API starter, an image CDN and an edge CORS proxy on Cloudflare Workers are on GitHub under ravikiran-pro.",
      },
      pricing,
    ],
  },
  {
    slug: "ai-integration",
    offering: "AI integrations",
    title: "AI Integration Developer, India: OpenAI, RAG | Arka Labs",
    description:
      "AI chat over your documents, tool calling, and pipelines for drafting and extraction, with schema checks on every output. M S Ravikiran, Chennai, India.",
    h1: "AI integration for products and internal tools",
    intro: [
      "I add AI to products and internal tools: chat that answers from your own documents, assistants that call your tools, and pipelines that draft, extract or generate tests on a schedule.",
      "I treat model output like user input. It is checked against a schema or real data before it is stored or shown, and anything that changes data waits for a person to approve it.",
    ],
    points: [
      "Chat over your documents with retrieval, streaming replies and history",
      "Agents that call your tools, built with LangChain, CrewAI or Mastra, with an approval step before anything changes",
      "Drafting, extraction and test-generation pipelines with typed output, retries and a cost ceiling",
      "Search where the database returns real results and the model only ranks them",
      "AI code generation inside existing products",
    ],
    stack: ["OpenAI API", "Google Gemini", "Vercel AI SDK", "LangChain", "CrewAI", "Mastra", "n8n", "Playwright", "Node.js", "PostgreSQL"],
    projects: ["assistants", "learning", "testgen", "nocode"],
    faqs: [
      {
        q: "Which models and frameworks do you use?",
        a: "OpenAI and Google Gemini models through their APIs and the Vercel AI SDK. For agents and multi-step workflows I use LangChain, CrewAI or Mastra, and n8n when your team wants to edit the flow themselves.",
      },
      {
        q: "How do you keep the model from inventing answers?",
        a: "The facts come from your database or documents, and output is checked against a schema before it is stored or shown. In marketplace search, PostgreSQL returns the listings inside the radius and the model only ranks them, so a shop that is not in the table never appears.",
      },
      {
        q: "Can a person approve what the AI does?",
        a: "Yes. The Colabo assistant waits for approval before it acts, and the test generator stops for review before any test runs.",
      },
      {
        q: "Do you work with clients outside India?",
        a: "Yes. I work remotely with clients worldwide through Arka Labs, 11am to 9pm IST and flexible, which covers the working day in the Gulf, UK and Europe and mornings on the US East Coast.",
      },
    ],
  },
  {
    slug: "workflow-automation",
    offering: "Workflow automation",
    title: "Workflow Automation Developer: n8n, Make, Zapier | Arka Labs",
    description:
      "Automations that connect your CRM, inbox, sheets, WhatsApp and AI agents, on n8n, Make, Zapier, Temporal or Inngest. Self-hosted when the data must stay with you.",
    h1: "Workflow automation with n8n, Make and code-first tools",
    intro: [
      "I build flows that join your CRM, inbox, spreadsheets, WhatsApp and AI agents, so leads, invoices and follow-ups move without someone copying them across.",
      "Flows your team will edit go on low-code tools such as n8n, Make or Zapier. Flows that must not fail go on code-first tools such as Temporal, Inngest or Trigger.dev. Either can be self-hosted if the data must stay with you.",
    ],
    points: [
      "Lead capture and follow-ups across CRM, email and WhatsApp",
      "AI steps for drafting, sorting and extraction, with checks on the output",
      "Low-code flows your team can change themselves",
      "Code-first workflows with retries for steps that must complete",
      "Self-hosted setups for data that must stay on your servers",
    ],
    stack: ["n8n", "Make", "Zapier", "Activepieces", "Temporal", "Inngest", "Trigger.dev", "Mastra"],
    projects: ["learning", "assistants"],
    faqs: [
      {
        q: "Should we use n8n or Zapier?",
        a: "It depends on who maintains the flow. If your team will edit it, a low-code tool such as n8n, Make or Zapier fits. If a failed step costs money, a code-first tool such as Temporal or Inngest gives you retries and a full history.",
      },
      {
        q: "Can the automation be self-hosted?",
        a: "Yes. n8n, Activepieces and Temporal can all run on your own servers when the data must stay with you.",
      },
      {
        q: "Have you built AI workflows before?",
        a: "Yes. I build n8n and Make workflows with AI steps, and the AI course platform uses a Mastra workflow that drafts module content into a typed database field, with schema checks, retries and a person reviewing the draft.",
      },
      pricing,
    ],
  },
  {
    slug: "codebase-audit",
    example: "code-audit",
    offering: "Audit and rescue",
    title: "Codebase Audit & Rescue, Fixed Price in One Week | Arka Labs",
    description:
      "A one-week, fixed-price audit of a codebase you inherited: risks ranked by cost, CI and a test floor, and a separate quote for each fix. No lock-in.",
    h1: "Codebase audit and rescue",
    intro: [
      "For a codebase you inherited: I read it end to end in one week, for a fixed price, and write down the risks in order of cost. Each fix gets its own quote, so you choose what to do and when.",
      "Rquest started this way. Its first milestone modernised the monorepo and added a schema with a self-healing migration engine before new features went in.",
    ],
    points: [
      "A written audit with the risks ranked by cost",
      "CI and a test floor, so later changes are checked",
      "A ranked fix list with a separate quote for each item",
      "No lock-in: you can take the list to any developer",
      "Security findings go to you privately, before anything else is written up",
    ],
    stack: ["React", "Node.js", "TypeScript", "PostgreSQL", "GitHub Actions", "Docker"],
    projects: ["rquest", "lending"],
    faqs: [
      {
        q: "What does the audit cost?",
        a: "It is one week at a fixed price, agreed before I start. Fixes are quoted separately once you have read the audit.",
      },
      {
        q: "Do we have to hire you for the fixes?",
        a: "No. The audit and the ranked fix list are yours to take to any developer.",
      },
      {
        q: "Which stacks can you audit?",
        a: "React, Next.js, Node.js, TypeScript and PostgreSQL codebases most of all, which is where my seven years of work sit.",
      },
      ownership,
    ],
  },
  {
    slug: "technical-consulting",
    offering: "Research and consulting",
    title: "Technical Consulting & Research for Startups | Arka Labs",
    description:
      "Technical research and discussion for teams deciding what to build: architecture, stack choices, AI feasibility and build-or-buy calls. Quoted per engagement.",
    h1: "Technical research and consulting",
    intro: [
      "For founders and teams deciding what to build or how. We talk through the problem, I research the options against your constraints, and you get a written recommendation you can act on with or without me.",
      "It draws on seven years of building SaaS products, marketplaces, APIs and AI features, at Crayon'd, at Programming.com and through Arka Labs.",
    ],
    points: [
      "Architecture and stack choices for a new product or MVP",
      "AI feasibility: whether a model, an agent or a plain workflow fits the job",
      "Build, buy or automate decisions, with the trade-offs written down",
      "A second opinion on an existing codebase or a vendor's plan",
      "A written summary after each call",
    ],
    stack: ["React", "Next.js", "Node.js", "PostgreSQL", "OpenAI", "LangChain", "CrewAI", "Mastra", "n8n"],
    projects: ["rquest", "assistants", "learning", "nocode"],
    faqs: [
      {
        q: "How is consulting priced?",
        a: "It is quoted per engagement, after a short first call about what you need. The quote covers the calls, the research and the written recommendation.",
      },
      {
        q: "What do we get at the end?",
        a: "A written recommendation: the options considered, the one I would pick and why, the risks, and a rough plan for the build.",
      },
      {
        q: "Do we have to hire you for the build?",
        a: "No. The recommendation is yours to take to any team. If you want me to build it, it becomes a milestone build with a written scope.",
      },
      {
        q: "When are you available for calls?",
        a: "11am to 9pm IST, flexible. That covers the working day in the Gulf, UK and Europe, and mornings on the US East Coast.",
      },
    ],
  },
];

export const servicePath = (s: ServicePage) => `/services/${s.slug}/`;
export const serviceFor = (offeringTitle: string) => servicePages.find((s) => s.offering === offeringTitle);
