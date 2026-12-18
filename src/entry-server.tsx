/* eslint-disable react/only-export-components -- build-time entry, never hot-reloaded */
/* Build-time rendering. scripts/prerender.mjs loads the SSR build of this file and writes static HTML. */
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import App from "./App";
import { CaseStudyPage } from "./components/CaseStudy";
import { caseDescription, caseJsonLd, casePath, caseStudies, caseTitle, home, homeJsonLd, jsonForScript, keywords, OLD_HOSTS, SITE_URL } from "./seo";

export { caseDescription, caseJsonLd, casePath, caseTitle, home, homeJsonLd, jsonForScript, keywords, OLD_HOSTS, SITE_URL };
export const cases = caseStudies.map((p) => ({ id: p.id, path: casePath(p), title: caseTitle(p), description: caseDescription(p), project: p }));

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
