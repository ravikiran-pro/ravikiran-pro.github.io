/* A one-page example (audit report or MVP scope), rendered at build time without JavaScript. */
import { examplePath, examples, type Example } from "../examples";
import { servicePages, servicePath } from "../services";
import { Crumbs, Cta, PageFoot, PageTop, to } from "./StaticPage";

export function ExamplePageView({ e, root }: { e: Example; root: string }) {
  const service = servicePages.find((s) => s.slug === e.service.slug);
  const others = examples.filter((o) => o.slug !== e.slug);
  return (
    <>
      <PageTop root={root} />
      <main id="main" className="case">
        <Crumbs root={root} trail={[{ label: e.nav }]} />
        <p className="case-kicker">Example</p>
        <h1 className="case-title">{e.h1}</h1>
        <p className="case-summary">{e.summary}</p>
        <p className="case-lead">{e.lead}</p>

        {e.sections.map((sec, i) => (
          <section className="case-part" aria-labelledby={`x-${i}`} key={sec.heading}>
            <h2 id={`x-${i}`}>{sec.heading}</h2>
            {sec.text?.map((t) => (
              <p key={t}>{t}</p>
            ))}
            {sec.list && (
              <ul className="d-list ex-list">
                {sec.list.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            )}
            {sec.findings && (
              <ol className="ex-findings">
                {sec.findings.map((f) => (
                  <li key={f.title}>
                    <h3>{f.title}</h3>
                    <dl className="ex-rate">
                      <div>
                        <dt>Severity</dt>
                        <dd>{f.severity}</dd>
                      </div>
                      <div>
                        <dt>Effort</dt>
                        <dd>{f.effort}</dd>
                      </div>
                    </dl>
                    <p>{f.found}</p>
                    <p>
                      <strong>What to do:</strong> {f.fix}
                    </p>
                  </li>
                ))}
              </ol>
            )}
            {sec.steps && (
              <dl className="ex-steps">
                {sec.steps.map((s) => (
                  <div key={s.label}>
                    <dt>{s.label}</dt>
                    <dd>{s.text}</dd>
                  </div>
                ))}
              </dl>
            )}
          </section>
        ))}

        {service && (
          <p className="case-lead ex-service">
            More on the <a href={to(root, servicePath(service))}>{e.service.label}</a> service.
          </p>
        )}

        <Cta root={root} heading={e.cta} />

        <nav className="case-more" aria-labelledby="x-more">
          <h2 id="x-more">Another example</h2>
          <ul>
            {others.map((o) => (
              <li key={o.slug}>
                <a href={to(root, examplePath(o))}>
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
