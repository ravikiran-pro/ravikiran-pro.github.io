/*
 * Search and sharing metadata. Every title, description and JSON-LD block the build writes comes from here,
 * built from the same content the page shows, so the two never disagree.
 */
import { about, engagements, offerings, person } from "./content";
import education from "./data/education.json";
import { serviceFor, servicePages, servicePath, type ServicePage } from "./services";
import { examplePath, examples, type Example } from "./examples";
import { projects, type Project } from "./work";

export const SITE_URL = "https://arkalabs.xyz";

export const home = {
  path: "/",
  title: "Arka Labs | M S Ravikiran, Freelance React, Node.js & AI Developer",
  description:
    "Freelance React, Node.js and AI developer in Chennai, India. M S Ravikiran builds MVPs, AI workflow integrations and agents, and audits codebases through Arka Labs.",
  ogTitle: "M S Ravikiran, freelance full-stack and AI developer at Arka Labs",
  ogDescription: "MVPs, AI workflow integrations, code audits and technical research, built with React, Node.js and PostgreSQL. Remote for clients worldwide.",
  image: "/og.png",
  imageAlt: "Arka Labs sun mark with the text M S Ravikiran, freelance full-stack and AI developer",
};

/* Topics for knowsAbout. Each one is backed by a project, a repository or a service on the site. */
export const topics = [
  "SaaS development",
  "Multi-tenant architecture",
  "Marketplace development",
  "React",
  "Next.js",
  "TypeScript",
  "Node.js",
  "Express",
  "Fastify",
  "GraphQL",
  "REST APIs",
  "PostgreSQL",
  "Prisma",
  "MongoDB",
  "Apache Kafka",
  "Event-driven architecture",
  "Rule engines",
  "AWS Lambda",
  "Cloudflare Workers",
  "Docker",
  "AI integration",
  "LLM applications",
  "OpenAI API",
  "Vercel AI SDK",
  "Mastra",
  "LangChain",
  "CrewAI",
  "Google Gemini",
  "Retrieval-augmented generation",
  "AI agents and tool calling",
  "Structured output and schema validation",
  "Workflow automation",
  "n8n",
  "MVP development",
  "Technical consulting",
  "Playwright test automation",
  "Real-time collaboration with WebSockets",
  "Component libraries and design systems",
];

/* Short, specific keyword list. Search engines mostly ignore this tag; it is kept honest and small. */
export const keywords = [
  "Arka Labs",
  "M S Ravikiran",
  "freelance full-stack developer",
  "freelance React developer",
  "freelance Node.js developer",
  "PostgreSQL SaaS developer",
  "AI integration developer India",
  "contract software developer",
  "remote Next.js developer",
  "marketplace developer",
  "MVP developer",
  "AI agent developer",
];

/* Projects with enough written detail to stand as their own page. The rest stay in the list on the home page. */
export const caseStudies: Project[] = projects.filter((p) => p.study || (p.highlights && p.highlights.length) || p.summary.length > 220);
export const casePath = (p: Project) => `/work/${p.id}/`;

export function caseTitle(p: Project) {
  return `${p.title} | Arka Labs`;
}

export function caseDescription(p: Project) {
  const text = `${p.summary} Built with ${p.stack.slice(0, 4).join(", ")}.`;
  if (text.length <= 158) return text;
  const cut = text.slice(0, 155);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,.;:]$/, "")}…`;
}

const abs = (path: string, base = SITE_URL) => new URL(path, base + "/").href;

function personNode(base: string) {
  return {
    "@type": "Person",
    "@id": `${base}/#person`,
    name: person.name,
    alternateName: ["Ravikiran", "M. S. Ravikiran"],
    jobTitle: "Freelance full-stack and AI developer",
    description: `${about.background} ${about.ai}`,
    url: abs("/", base),
    image: abs(home.image, base),
    email: `mailto:${person.email}`,
    telephone: person.phone.replace(/\s/g, ""),
    address: { "@type": "PostalAddress", addressLocality: "Chennai", addressRegion: "Tamil Nadu", addressCountry: "IN" },
    worksFor: { "@id": `${base}/#organization` },
    alumniOf: education.education.map((e) => ({ "@type": "CollegeOrUniversity", name: e.institution })),
    knowsAbout: topics,
    sameAs: [person.github, person.gitlab],
  };
}

function orgNode(base: string) {
  return {
    "@type": ["Organization", "ProfessionalService"],
    "@id": `${base}/#organization`,
    name: person.studio,
    alternateName: "ARKA Labs",
    url: abs("/", base),
    logo: { "@type": "ImageObject", url: abs("/logo.png", base), width: 512, height: 512 },
    image: abs(home.image, base),
    description:
      "Registered software studio in Chennai, India. SaaS products, marketplaces, APIs, AI integrations and workflow automation for clients worldwide, on fixed-price milestones or a monthly retainer.",
    founder: { "@id": `${base}/#person` },
    foundingDate: "2026-09-24",
    email: person.email,
    telephone: person.phone.replace(/\s/g, ""),
    address: { "@type": "PostalAddress", addressLocality: "Chennai", addressRegion: "Tamil Nadu", addressCountry: "IN" },
    areaServed: "Worldwide",
    identifier: { "@type": "PropertyValue", propertyID: "Udyam registration number", value: person.udyam },
    knowsAbout: topics,
    sameAs: [person.github],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Software development services",
      itemListElement: offerings.map((o) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: o.title,
          description: o.body,
          provider: { "@id": `${base}/#organization` },
          ...(serviceFor(o.title) ? { url: abs(servicePath(serviceFor(o.title)!), base), "@id": `${abs(servicePath(serviceFor(o.title)!), base)}#service` } : {}),
        },
      })),
    },
    makesOffer: engagements.map((e) => ({ "@type": "Offer", name: e.title, description: `${e.price}. ${e.body}` })),
  };
}

function websiteNode(base: string) {
  return {
    "@type": "WebSite",
    "@id": `${base}/#website`,
    url: abs("/", base),
    name: person.studio,
    alternateName: `${person.name}, Arka Labs`,
    inLanguage: "en",
    publisher: { "@id": `${base}/#organization` },
  };
}

export function homeJsonLd(base = SITE_URL) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteNode(base),
      orgNode(base),
      personNode(base),
      {
        "@type": "ProfilePage",
        "@id": `${base}/#webpage`,
        url: abs("/", base),
        name: home.title,
        description: home.description,
        isPartOf: { "@id": `${base}/#website` },
        mainEntity: { "@id": `${base}/#person` },
        about: { "@id": `${base}/#organization` },
        dateModified: new Date().toISOString().slice(0, 10),
        inLanguage: "en",
      },
    ],
  };
}

export function caseJsonLd(p: Project, base = SITE_URL) {
  const url = abs(casePath(p), base);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${url}#work`,
        name: p.title,
        headline: p.title,
        description: caseDescription(p),
        url,
        author: { "@id": `${base}/#person` },
        publisher: { "@id": `${base}/#organization` },
        temporalCoverage: p.year.replace(" to ", "/"),
        keywords: p.stack.join(", "),
        ...(p.client?.href ? { about: { "@type": "Thing", name: p.client.label, url: p.client.href } } : {}),
        isPartOf: { "@id": `${base}/#website` },
        inLanguage: "en",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: abs("/", base) },
          { "@type": "ListItem", position: 2, name: "Work", item: abs("/#work", base) },
          { "@type": "ListItem", position: 3, name: p.title, item: url },
        ],
      },
      websiteNode(base),
      { ...personNode(base), knowsAbout: undefined, alumniOf: undefined, description: undefined },
      { "@id": `${base}/#organization`, "@type": ["Organization", "ProfessionalService"], name: person.studio, url: abs("/", base) },
    ],
  };
}

export function serviceJsonLd(s: ServicePage, base = SITE_URL) {
  const url = abs(servicePath(s), base);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: s.h1,
        serviceType: s.offering,
        description: s.description,
        url,
        provider: { "@id": `${base}/#organization` },
        areaServed: "Worldwide",
        availableChannel: { "@type": "ServiceChannel", serviceUrl: abs("/#contact", base), availableLanguage: "English" },
        offers: { "@type": "Offer", description: "Fixed price per milestone, or a 40-hour monthly retainer", url: abs("/#contact", base) },
      },
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: s.title,
        description: s.description,
        isPartOf: { "@id": `${base}/#website` },
        about: { "@id": `${url}#service` },
        author: { "@id": `${base}/#person` },
        inLanguage: "en",
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        url,
        mainEntity: s.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: abs("/", base) },
          { "@type": "ListItem", position: 2, name: "Services", item: abs("/#services", base) },
          { "@type": "ListItem", position: 3, name: s.offering, item: url },
        ],
      },
      websiteNode(base),
      { "@id": `${base}/#organization`, "@type": ["Organization", "ProfessionalService"], name: person.studio, url: abs("/", base), founder: { "@id": `${base}/#person` } },
      { "@type": "Person", "@id": `${base}/#person`, name: person.name, url: abs("/", base), sameAs: [person.github, person.gitlab] },
    ],
  };
}

export function exampleJsonLd(e: Example, base = SITE_URL) {
  const url = abs(examplePath(e), base);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: e.title,
        headline: e.h1,
        description: e.description,
        isPartOf: { "@id": `${base}/#website` },
        author: { "@id": `${base}/#person` },
        publisher: { "@id": `${base}/#organization` },
        inLanguage: "en",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: abs("/", base) },
          { "@type": "ListItem", position: 2, name: e.nav, item: url },
        ],
      },
      websiteNode(base),
      { "@id": `${base}/#organization`, "@type": ["Organization", "ProfessionalService"], name: person.studio, url: abs("/", base), founder: { "@id": `${base}/#person` } },
      { "@type": "Person", "@id": `${base}/#person`, name: person.name, url: abs("/", base), sameAs: [person.github, person.gitlab] },
    ],
  };
}

export { examplePath, examples, servicePages, servicePath };

/* JSON for a <script> tag: no "</script>" can close the tag early. */
export const jsonForScript = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
