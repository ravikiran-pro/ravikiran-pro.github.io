/* A project's own page, rendered to static HTML at build time. It needs no JavaScript. */
import { caseStudies, casePath } from "../seo";
import { servicePages, servicePath } from "../services";
import type { Project } from "../work";
import { Crumbs, Cta, ext, PageFoot, PageTop, to } from "./StaticPage";

const shots: Record<string, { src: string; alt: string }> = {
  rquest: { src: "work/rquest.webp", alt: "Rquest storefront: local shops listed with search and location" },
};

export function CaseStudyPage({ p, root }: { p: Project; root: string }) {
  const others = caseStudies.filter((o) => o.id !== p.id);
  const shot = shots[p.id];
  const related = servicePages.filter((s) => s.projects.includes(p.id));
  return (
    <>
      <PageTop root={root} />
      <main id="main" className="case">
        <Crumbs root={root} trail={[{ label: "Work", href: `${root}#work` }, { label: p.title }]} />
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
        {related.length > 0 && (
          <section className="case-part" aria-labelledby="c-services">
            <h2 id="c-services">Related services</h2>
            <ul className="d-list">
              {related.map((r) => (
                <li key={r.slug}>
                  <a href={to(root, servicePath(r))}>{r.h1}</a>
                </li>
              ))}
            </ul>
          </section>
        )}
        <Cta root={root} heading="Need something like this built?" />
        <nav className="case-more" aria-labelledby="c-more">
          <h2 id="c-more">More case studies</h2>
          <ul>
            {others.map((o) => (
              <li key={o.id}>
                <a href={to(root, casePath(o))}>
                  <span>{o.title}</span>
                  <span className="case-more-year">{o.year}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </main>
      <PageFoot root={root} />
    </>
  );
}
