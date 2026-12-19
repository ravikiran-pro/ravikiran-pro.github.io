/* A service's own page, aimed at the search a client would type for it. Rendered at build time. */
import { caseStudies, casePath } from "../seo";
import { servicePages, servicePath, type ServicePage as Service } from "../services";
import { projects } from "../work";
import { Crumbs, Cta, ext, PageFoot, PageTop, to } from "./StaticPage";

const steps = [
  "You send a short brief from the contact form. It comes straight to my inbox.",
  "We talk for 30 minutes about scope, timeline and budget.",
  "You get a written scope with milestones and a fixed price.",
];

export function ServicePageView({ s, root }: { s: Service; root: string }) {
  const work = s.projects.map((id) => projects.find((p) => p.id === id)!).filter(Boolean);
  const others = servicePages.filter((o) => o.slug !== s.slug);
  return (
    <>
      <PageTop root={root} />
      <main id="main" className="case">
        <Crumbs root={root} trail={[{ label: "Services", href: `${root}#services` }, { label: s.offering }]} />
        <p className="case-kicker">Service</p>
        <h1 className="case-title">{s.h1}</h1>
        <p className="case-summary">{s.intro[0]}</p>
        {s.intro.slice(1).map((t) => (
          <p className="case-lead" key={t}>
            {t}
          </p>
        ))}

        <section className="case-part" aria-labelledby="s-get">
          <h2 id="s-get">What you get</h2>
          <ul className="d-list">
            {s.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </section>

        <section className="case-part" aria-labelledby="s-work">
          <h2 id="s-work">Work behind it</h2>
          <ul className="svc-work">
            {work.map((p) => {
              const page = caseStudies.includes(p) ? to(root, casePath(p)) : undefined;
              return (
                <li key={p.id}>
                  <h3>
                    {page ? (
                      <a href={page}>{p.title}</a>
                    ) : p.client?.href ? (
                      <a href={p.client.href} {...ext}>
                        {p.title} <span aria-hidden="true">↗</span>
                      </a>
                    ) : (
                      p.title
                    )}
                  </h3>
                  <p className="svc-work-meta">
                    {p.year}, {p.role}
                  </p>
                  <p>{p.summary}</p>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="case-part" aria-labelledby="s-stack">
          <h2 id="s-stack">Stack</h2>
          <ul className="d-stack">
            {s.stack.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>

        <section className="case-part" aria-labelledby="s-how">
          <h2 id="s-how">How a project starts</h2>
          <ol className="svc-steps">
            {steps.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
        </section>

        <section className="case-part" aria-labelledby="s-faq">
          <h2 id="s-faq">Questions clients ask</h2>
          <div className="svc-faq">
            {s.faqs.map((f) => (
              <div key={f.q}>
                <h3>{f.q}</h3>
                <p>{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <Cta root={root} heading="Have a project in mind?" />

        <nav className="case-more" aria-labelledby="c-more">
          <h2 id="c-more">Other services</h2>
          <ul>
            {others.map((o) => (
              <li key={o.slug}>
                <a href={to(root, servicePath(o))}>
                  <span>{o.h1}</span>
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
