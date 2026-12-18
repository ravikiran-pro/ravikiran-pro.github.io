/* A project's own page, rendered to static HTML at build time. It needs no JavaScript. */
import { person } from "../content";
import { caseStudies, casePath } from "../seo";
import type { Project } from "../work";
import { SunMark } from "./Chrome";

const year = new Date().getFullYear();

const shots: Record<string, { src: string; alt: string }> = {
  rquest: { src: "work/rquest.webp", alt: "Rquest storefront: local shops listed with search and location" },
};

export function CaseStudyPage({ p, root }: { p: Project; root: string }) {
  const others = caseStudies.filter((o) => o.id !== p.id);
  const shot = shots[p.id];
  const ext = { target: "_blank", rel: "noopener noreferrer" } as const;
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
      <main id="main" className="case">
        <nav className="case-crumbs" aria-label="Breadcrumb">
          <ol>
            <li>
              <a href={root}>Home</a>
            </li>
            <li>
              <a href={`${root}#work`}>Work</a>
            </li>
            <li aria-current="page">{p.title}</li>
          </ol>
        </nav>
        <p className="case-kicker">
          Case study, {p.year}
        </p>
        <h1 className="case-title">{p.title}</h1>
        <dl className="case-meta">
          <div>
            <dt>Role</dt>
            <dd>{p.role}</dd>
          </div>
          <div>
            <dt>Context</dt>
            <dd>{p.context}</dd>
          </div>
          {p.client && (
            <div>
              <dt>Client</dt>
              <dd>
                {p.client.href ? (
                  <a href={p.client.href} {...ext}>
                    {p.client.label}
                  </a>
                ) : (
                  p.client.label
                )}
              </dd>
            </div>
          )}
        </dl>
        <p className="case-summary">{p.summary}</p>
        {shot && (
          <img
            className="case-shot"
            src={`${root}${shot.src}`}
            srcSet={`${root}${shot.src.replace(".webp", "-720.webp")} 720w, ${root}${shot.src} 1440w`}
            sizes="(max-width: 64rem) 100vw, 64rem"
            alt={shot.alt}
            width={1440}
            height={900}
            fetchPriority="high"
          />
        )}
        {p.facts && (
          <dl className="d-facts case-facts">
            {p.facts.map((f) => (
              <div key={f.k}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
        )}
        {p.study && (
          <>
            <section className="case-part" aria-labelledby="c-problem">
              <h2 id="c-problem">The problem</h2>
              <p>{p.study.challenge}</p>
            </section>
            <section className="case-part" aria-labelledby="c-build">
              <h2 id="c-build">What I built</h2>
              <p>{p.study.build}</p>
            </section>
            <section className="case-part" aria-labelledby="c-now">
              <h2 id="c-now">Where it is now</h2>
              <p>{p.study.outcome}</p>
            </section>
          </>
        )}
        {p.highlights && (
          <section className="case-part" aria-labelledby="c-high">
            <h2 id="c-high">What it does</h2>
            <ul className="d-list">
              {p.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </section>
        )}
        <section className="case-part" aria-labelledby="c-stack">
          <h2 id="c-stack">Stack</h2>
          <ul className="d-stack">
            {p.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </section>
        {p.links && (
          <p className="d-links case-links">
            {p.links.map((l) => (
              <a key={l.href} href={l.href} {...ext}>
                {l.label} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </p>
        )}
        <section className="case-cta" aria-labelledby="c-cta">
          <h2 id="c-cta">Need something like this built?</h2>
          <p>
            I take on remote contracts and fixed-price milestones through {person.studio}, for clients worldwide. I reply within {person.reply}.
          </p>
          <p className="case-cta-actions">
            <a className="hero-action hero-action-primary" href={`${root}#contact`}>
              Write a brief
            </a>
            <a className="hero-action" href={`mailto:${person.email}`}>
              {person.email}
            </a>
          </p>
        </section>
        <nav className="case-more" aria-labelledby="c-more">
          <h2 id="c-more">More case studies</h2>
          <ul>
            {others.map((o) => (
              <li key={o.id}>
                <a href={`${root}${casePath(o).slice(1)}`}>
                  <span>{o.title}</span>
                  <span className="case-more-year">{o.year}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </main>
      <footer className="case-foot">
        <p>
          © {year} {person.studio}, {person.name}. Udyam {person.udyam}. Chennai, Tamil Nadu.
        </p>
        <a href={root}>Back to the home page</a>
      </footer>
    </>
  );
}
