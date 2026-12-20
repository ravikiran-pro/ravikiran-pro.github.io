/*
 * Two one-page examples: an audit report and an MVP scope.
 * Both are written from real code that M S Ravikiran wrote, checked line by line:
 *   - the audit reads his open-source AI course platform (github.com/ravikiran-pro/learning-platform)
 *   - the scope uses only Rquest features present in the code
 * Security findings are never described here. Do not add claims, numbers or features that the code does not show.
 */
export type Finding = { title: string; severity: "High" | "Medium" | "Low"; effort: string; found: string; fix: string };
export type ExampleSection = { heading: string; text?: string[]; list?: string[]; findings?: Finding[]; steps?: { label: string; text: string }[] };
export type Example = {
  slug: string;
  nav: string; // short name for links and breadcrumbs
  title: string; // <title>, 15 to 70 characters
  description: string; // meta description, 70 to 165 characters
  h1: string;
  summary: string;
  lead: string;
  sections: ExampleSection[];
  service: { slug: string; label: string };
  cta: string;
};

export const examples: Example[] = [
  {
    slug: "code-audit",
    nav: "Code audit example",
    title: "Code Audit Report Example: Findings, Severity, Fixes | Arka Labs",
    description:
      "A code audit report example for a real Next.js and Prisma app: what was checked, findings ranked by severity and effort, and the fix order. By M S Ravikiran.",
    h1: "Example: a one-week code audit",
    summary:
      "This is the report the Audit and rescue engagement produces. Here it covers my own open-source AI course platform, built with Next.js, Prisma and MongoDB.",
    lead: "I read the code on 20 December 2026; its last commit is from 22 November 2026. The report fits on one page: a summary for the person paying, then the detail an engineer needs to act on it.",
    sections: [
      {
        heading: "Summary",
        list: [
          "About 3,200 lines of TypeScript in 62 files: one Next.js app with two databases.",
          "Six findings below, on testing, data, dependencies, configuration and code quality.",
          "Fix first: add CI, so every later change is checked. The dependency and configuration fixes are quick and can follow the same week.",
        ],
      },
      {
        heading: "What I checked",
        list: [
          "Structure and dependencies",
          "Data, schemas and migrations",
          "AI calls and what they cost",
          "Tests, CI and deploys",
          "Error handling and logging",
        ],
      },
      {
        heading: "Findings",
        text: ["Ordered by severity. Effort is my estimate for one engineer who knows the stack."],
        findings: [
          {
            title: "No automated tests or CI",
            severity: "Medium",
            effort: "1 day for CI and first tests",
            found: "There are no test files and no CI workflow, so nothing checks a change before it ships.",
            fix: "Add a CI run for lint and type checks on every push, then tests for the main user flows.",
          },
          {
            title: "Two databases for one small app",
            severity: "Medium",
            effort: "2 to 4 days",
            found:
              "Users and courses are in PostgreSQL, with 5 Prisma migrations. Coding problems and AI-generated lesson content are in MongoDB, with no migrations at all.",
            fix: "Move that content into PostgreSQL, or write down why both stay and back up both.",
          },
          {
            title: "Two UI packages that do not support React 19",
            severity: "Medium",
            effort: "Half a day",
            found: "react-json-view 1.21.3 declares support for React 15 to 17, and react-split-pane 0.1.92 for React 16 only. The app runs React 19.",
            fix: "Replace both.",
          },
          {
            title: "Configuration that hides mistakes",
            severity: "Low",
            effort: "2 hours",
            found:
              "Two PostCSS config files, of which only one is used. An ID written into the code that belongs in the data. A service address that falls back to localhost when its setting is missing.",
            fix: "Keep one config file, read the ID from data, and stop at start-up when the address is missing.",
          },
          {
            title: "Loose types and logging",
            severity: "Low",
            effort: "1 day",
            found: "42 uses of any, and console.log standing in for server logging.",
            fix: "Replace any with real types and use one logger on the server.",
          },
          {
            title: "Packages that do not belong",
            severity: "Low",
            effort: "1 hour",
            found: "install and npm are listed as runtime dependencies, probably from a mistyped install command.",
            fix: "Remove both.",
          },
        ],
      },
      {
        heading: "Fix order",
        steps: [
          { label: "Week 1", text: "CI with lint and type checks, then the stray packages and the configuration fixes." },
          { label: "Week 2", text: "Tests for the main user flows, the two UI packages, and types and logging." },
          { label: "Later", text: "Decide on one database, once the tests are there to catch what the move breaks." },
        ],
      },
      {
        heading: "Pricing",
        text: [
          "One week at a fixed price, agreed before I start. Each fix is quoted on its own, and the report is yours to take to any developer.",
        ],
      },
    ],
    service: { slug: "codebase-audit", label: "Codebase audit and rescue" },
    cta: "Have a codebase you want checked?",
  },
  {
    slug: "mvp-scope",
    nav: "MVP scope example",
    title: "MVP Scope Document Example with Acceptance Criteria | Arka Labs",
    description:
      "A one-page MVP scope for a local-shop marketplace: the problem, what is in and out, milestones and testable acceptance criteria, from the Rquest build.",
    h1: "Example: a one-page MVP scope",
    summary:
      "Before I build anything, you get one page like this to agree on. This one is written from Rquest, a marketplace for neighbourhood shops that I am building for a client through Arka Labs.",
    lead: "It lists only features that are in the code today. Prices, dates and contract terms are left out.",
    sections: [
      {
        heading: "The problem",
        text: [
          "Neighbourhood shops sold over phone and WhatsApp, with no catalogue and no order trail.",
          "The first release is for shop owners who run their store from a phone, and for customers nearby. It works if a shop can put its catalogue online and take an order without a phone call.",
        ],
      },
      {
        heading: "In scope",
        steps: [
          {
            label: "Milestone 1",
            text: "One repository for the app and the API. A database schema with versioned migrations. Sign-in with a one-time code. A storefront page for each shop. Address autocomplete with geocoding. Catalogue import from a spreadsheet.",
          },
          {
            label: "Milestone 2",
            text: "Search that lists the nearest shops first. Live chat between a customer and a shop. Quote requests. Cart, checkout and order handling for the shop.",
          },
        ],
      },
      {
        heading: "Out of scope for now",
        text: ["Written down so they do not creep back in mid-build."],
        list: [
          "Card payments inside the app. Customers pay the shop directly by UPI.",
          "A native mobile app. The web app works on phones.",
          "More than one language.",
        ],
      },
      {
        heading: "Acceptance criteria",
        text: ["Each one can be checked on the staging link before the milestone is paid."],
        list: [
          "A user signs in with a one-time code sent by SMS, WhatsApp, email or Telegram. Codes expire, wrong attempts are capped, and a new code has a short wait.",
          "A shop imports a CSV catalogue of up to 500 rows. Unknown columns are not stored, rows with invalid values are skipped, and the result says how many were imported and which row failed.",
          "Search lists shops nearest to the customer first.",
          "A customer asks a shop for a quote. The shop accepts or declines it, and only an accepted quote can be marked completed.",
          "An order moves only through allowed steps, for example from ready for pickup to out for delivery to completed.",
          "Every schema change is a versioned migration. There are 19 so far.",
        ],
      },
      {
        heading: "How it runs",
        text: [
          "A staging link every week. Each milestone is paid when it is delivered and passes its criteria. The client owns the code on payment for each milestone.",
        ],
      },
    ],
    service: { slug: "marketplace-development", label: "Marketplace development" },
    cta: "Have an MVP you want scoped?",
  },
];

export const examplePath = (e: Example) => `/examples/${e.slug}/`;
