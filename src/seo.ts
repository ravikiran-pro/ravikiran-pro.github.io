/*
 * Search and sharing metadata. Every title, description and JSON-LD block the build writes comes from here,
 * built from the same content the page shows, so the two never disagree.
 */
import { about, engagements, offerings, person } from "./content";
import education from "./data/education.json";
import { projects, type Project } from "./work";

export const SITE_URL = "https://arkalabs.xyz";
/* Hosts that served the site before the domain. A visit there moves to SITE_URL once the domain answers. */
export const OLD_HOSTS = ["ravikiran-portfolio.onrender.com", "ravikiran-pro.github.io"];

export const home = {
  path: "/",
  title: "Arka Labs | M S Ravikiran, Freelance React, Node.js & AI Developer",
  description:
    "Freelance React, Node.js and PostgreSQL developer in Chennai, India. M S Ravikiran builds SaaS products, marketplaces and AI integrations through Arka Labs.",
  ogTitle: "M S Ravikiran, freelance full-stack and AI developer at Arka Labs",
  ogDescription: "SaaS products, marketplaces, APIs and AI integrations, built with React, Node.js and PostgreSQL. Remote contracts for clients worldwide.",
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
  "Retrieval-augmented generation",
  "AI agents and tool calling",
  "Structured output and schema validation",
  "Workflow automation",
  "n8n",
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
        itemOffered: { "@type": "Service", name: o.title, description: o.body, provider: { "@id": `${base}/#organization` } },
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

/* JSON for a <script> tag: no "</script>" can close the tag early. */
export const jsonForScript = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
