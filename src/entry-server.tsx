/* eslint-disable react/only-export-components -- build-time entry, never hot-reloaded */
/* Build-time rendering. scripts/prerender.mjs loads the SSR build of this file and writes static HTML. */
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import App from "./App";
import { CaseStudyPage } from "./components/CaseStudy";
import { ExamplePageView } from "./components/ExamplePage";
import { ServicePageView } from "./components/ServicePage";
import { caseDescription, caseJsonLd, exampleJsonLd, examplePath, examples as examplePages, casePath, caseStudies, caseTitle, home, homeJsonLd, jsonForScript, keywords, serviceJsonLd, servicePages, servicePath, SITE_URL } from "./seo";

export { caseDescription, caseJsonLd, exampleJsonLd, casePath, caseTitle, home, homeJsonLd, jsonForScript, keywords, serviceJsonLd, SITE_URL };
export const cases = caseStudies.map((p) => ({ id: p.id, path: casePath(p), title: caseTitle(p), description: caseDescription(p), project: p }));

export const services = servicePages.map((s) => ({ slug: s.slug, path: servicePath(s), title: s.title, description: s.description, page: s }));

export const examples = examplePages.map((e) => ({ slug: e.slug, path: examplePath(e), title: e.title, description: e.description, page: e }));

/* The home page, so crawlers and readers without JavaScript get the full text. */
export function render() {
  return renderToString(<App />);
}

/* A case study page. root is the relative path back to the site root, such as "../../". */
export function renderCase(id: string, root: string) {
  const p = caseStudies.find((c) => c.id === id);
  if (!p) throw new Error(`No case study ${id}`);
  return renderToStaticMarkup(<CaseStudyPage p={p} root={root} />);
}

/* A service page. */
export function renderService(slug: string, root: string) {
  const s = servicePages.find((x) => x.slug === slug);
  if (!s) throw new Error(`No service ${slug}`);
  return renderToStaticMarkup(<ServicePageView s={s} root={root} />);
}

/* An example page (audit report or MVP scope). */
export function renderExample(slug: string, root: string) {
  const e = examplePages.find((x) => x.slug === slug);
  if (!e) throw new Error(`No example ${slug}`);
  return renderToStaticMarkup(<ExamplePageView e={e} root={root} />);
}
