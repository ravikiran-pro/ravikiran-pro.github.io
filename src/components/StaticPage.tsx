/* eslint-disable react/only-export-components -- build-time static pages, never hot-reloaded */
/* Shared parts of the static pages (case studies and services), rendered at build time without JavaScript. */
import { person } from "../content";
import { examplePath, examples } from "../examples";
import { caseStudies, casePath } from "../seo";
import { servicePages, servicePath } from "../services";
import { SunMark } from "./Chrome";

const year = new Date().getFullYear();
export const ext = { target: "_blank", rel: "noopener noreferrer" } as const;
/* Links between static pages are relative, so the same files work from any folder depth. */
export const to = (root: string, path: string) => `${root}${path.replace(/^\//, "")}`;

export function PageTop({ root }: { root: string }) {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="case-top">
        <a className="case-brand" href={root}>
          <SunMark />
          {person.studio}
        </a>
        <a className="hero-action hero-action-primary" href={`${root}#contact`}>
          Discuss a project
        </a>
      </header>
    </>
  );
}

export function Crumbs({ root, trail }: { root: string; trail: { label: string; href?: string }[] }) {
  return (
    <nav className="case-crumbs" aria-label="Breadcrumb">
      <ol>
        <li>
          <a href={root}>Home</a>
        </li>
        {trail.map((t) => (
          <li key={t.label} aria-current={t.href ? undefined : "page"}>
            {t.href ? <a href={t.href}>{t.label}</a> : t.label}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Cta({ root, heading }: { root: string; heading: string }) {
  return (
    <section className="case-cta" aria-labelledby="c-cta">
      <h2 id="c-cta">{heading}</h2>
      <p>
        I take on remote contracts and fixed-price milestones through {person.studio}, for clients worldwide. I reply within {person.reply}.
      </p>
      <p className="case-cta-actions">
        <a className="hero-action hero-action-primary" href={`${root}#contact`}>
          Start a project
        </a>
        <a className="hero-action" href={`mailto:${person.email}`}>
          {person.email}
        </a>
      </p>
    </section>
  );
}

export function PageFoot({ root }: { root: string }) {
  return (
    <footer className="case-foot">
      <nav className="case-foot-nav" aria-label="Services, case studies and examples">
        <div>
          <h2>Services</h2>
          <ul>
            {servicePages.map((s) => (
              <li key={s.slug}>
                <a href={to(root, servicePath(s))}>{s.offering}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2>Case studies</h2>
          <ul>
            {caseStudies.map((p) => (
              <li key={p.id}>
                <a href={to(root, casePath(p))}>{p.title.split(", ")[0]}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2>Examples</h2>
          <ul>
            {examples.map((x) => (
              <li key={x.slug}>
                <a href={to(root, examplePath(x))}>{x.nav}</a>
              </li>
            ))}
          </ul>
        </div>
      </nav>
      <div className="case-foot-bar">
        <p>
          © {year} {person.studio}, {person.name}. Udyam {person.udyam}. Chennai, Tamil Nadu.
        </p>
        <a href={root}>Back to the home page</a>
      </div>
    </footer>
  );
}
