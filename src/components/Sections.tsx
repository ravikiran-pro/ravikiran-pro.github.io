import { useState, type FormEvent } from "react";
import experienceData from "../data/experience.json";
import skillsData from "../data/skills.json";
import educationData from "../data/education.json";
import { about, aiPatterns, budgets, engagements, heroFacts, nav, needs, now, person, principles, services } from "../content";
import { ChennaiTime } from "./ChennaiTime";
import { clients, openRecord, projects as allProjects, references, studioFacts, toolkit, type Project } from "../work";
import { Demo } from "./Demo";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

export function Header() {
  return (
    <header className="top">
      <div className="wrap top-row">
        <a href="#top" className="brand">
          {person.name}
        </a>
        <nav aria-label="Sections" className="nav">
          {nav.map((n) => (
            <a key={n.href} href={n.href}>
              {n.label}
            </a>
          ))}
        </nav>
        <a href="#contact" className="top-cta">
          Get in touch
        </a>
      </div>
    </header>
  );
}

export function Hero() {
  return (
    <section id="top" className="hero">
      <div className="wrap">
        <h1>
          <span className="rise" style={{ animationDelay: "0ms" }}>
            Products that ship,
          </span>{" "}
          <span className="rise" style={{ animationDelay: "160ms" }}>
            and AI you can check.
          </span>
        </h1>
        <div className="hero-grid">
        <div className="hero-copy">
          <p className="now">
            <span className="now-dot" aria-hidden="true" />
            <strong>Now</strong> {now.text} <span className="now-date">Updated {now.updated}</span>
          </p>
          <p className="hero-lede">
            I'm {person.name}, a full-stack engineer in {person.city}. I build the whole product, from React screens to the Postgres behind them, and the
            AI features inside it. I run {person.studio}, a one-person studio, and I'm open to the right full-time role.
          </p>
          <div className="hero-actions">
            <a className="btn btn-sun" href="#services">
              Hire Arka Labs for a project
            </a>
            <a className="btn btn-ghost" href="#record">
              Hire me for your team
            </a>
          </div>
          <dl className="hero-facts">
            {heroFacts.map((f) => (
              <div key={f.k}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <Demo />
        </div>
      </div>
    </section>
  );
}

const filters = [
  { id: "all", label: "Everything", test: () => true },
  { id: "team", label: "Client and team work", test: (p: Project) => !p.open },
  { id: "open", label: "Open source", test: (p: Project) => p.open },
];

function ProjectRow({ p }: { p: Project }) {
  return (
    <li>
      <details>
        <summary>
          <span className="w-year">{p.year}</span>
          <span className="w-title">
            {p.title}
            {p.study && <span className="w-tag">Case study</span>}
          </span>
          <span className="w-role">{p.role}</span>
          <span className="w-toggle" aria-hidden="true" />
        </summary>
        <div className="w-body">
          <p className="w-summary">{p.summary}</p>
          <p className="w-meta">
            <span>{p.context}</span>
            <span>{p.stack.join(", ")}</span>
          </p>
          {p.facts && (
            <dl className="w-facts">
              {p.facts.map((f) => (
                <div key={f.k}>
                  <dt>{f.k}</dt>
                  <dd>{f.v}</dd>
                </div>
              ))}
            </dl>
          )}
          {p.highlights && (
            <ul className="w-highlights">
              {p.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          )}
          {p.study && (
            <dl className="study">
              <div>
                <dt>The problem</dt>
                <dd>{p.study.challenge}</dd>
              </div>
              <div>
                <dt>What I built</dt>
                <dd>{p.study.build}</dd>
              </div>
              <div>
                <dt>Where it is now</dt>
                <dd>{p.study.outcome}</dd>
              </div>
            </dl>
          )}
          {p.links && (
            <p className="w-links">
              {p.links.map((l) => (
                <a key={l.href} className="text-link" href={l.href} {...ext}>
                  {l.label}
                </a>
              ))}
            </p>
          )}
        </div>
      </details>
    </li>
  );
}

export function Work() {
  const [filter, setFilter] = useState("all");
  const test = filters.find((f) => f.id === filter)!.test;
  const projects = allProjects.filter(test);
  return (
    <section id="work" className="section">
      <div className="wrap">
        <div className="head">
          <h2>Selected work</h2>
          <p>
            {allProjects.length} products I built or helped build since 2019. Open a row for the details, the links, and the full case study where there is
            one.
          </p>
        </div>
        <div className="clients">
          <p>Built for</p>
          <ul>
            {clients.map((c) => (
              <li key={c.label}>
                {c.href ? (
                  <a href={c.href} {...ext}>
                    {c.label}
                  </a>
                ) : (
                  <span>{c.label}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
        <div className="filters" role="group" aria-label="Filter projects">
          {filters.map((f) => (
            <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
        <ul className="work">
          {projects.map((p) => (
            <ProjectRow key={p.id} p={p} />
          ))}
        </ul>

        <div className="toolkit">
          <div>
            <h3>Code I reuse</h3>
            <p>Starters, services and tools from my public repositories. Client work starts from these, so it starts further along.</p>
          </div>
          <ul>
            {toolkit.map((t) => (
              <li key={t.name}>
                <a href={t.href} {...ext}>
                  {t.name}
                </a>
                <span>{t.what}</span>
                <span className="t-kind">{t.kind}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function AI() {
  return (
    <section id="ai" className="section blue">
      <div className="wrap">
        <div className="head">
          <h2>AI that holds up outside a demo</h2>
          <p>Model output goes through schemas, limits and real data before anyone sees it. Three patterns I have shipped:</p>
        </div>
        <ul className="patterns">
          {aiPatterns.map((a) => (
            <li key={a.title}>
              <h3>{a.title}</h3>
              <p>{a.body}</p>
              <p className="p-stack">{a.stack}</p>
              {a.href && (
                <a className="text-link" href={a.href} {...ext}>
                  See the repository
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Services() {
  return (
    <section id="services" className="section">
      <div className="wrap">
        <div className="head">
          <h2>Work with {person.studio}</h2>
          <p>
            {person.studio} is my registered studio in {person.city} (Udyam {person.udyam}). You work with me directly, from the first call to the last
            deploy.
          </p>
        </div>
        <div className="services">
          {services.map((s) => (
            <div key={s.title} className="service">
              <h3>{s.title}</h3>
              <p>{s.body}</p>
              <p className="deliver">You get: {s.deliverables.join(", ")}</p>
            </div>
          ))}
        </div>
        <h3 className="sub">How I work</h3>
        <ul className="principles">
          {principles.map((pr) => (
            <li key={pr.title}>
              <h4>{pr.title}</h4>
              <p>{pr.body}</p>
            </li>
          ))}
        </ul>
        <h3 className="sub">How we can work together</h3>
        <div className="engage">
          {engagements.map((e) => (
            <div key={e.title}>
              <h4>{e.title}</h4>
              <p className="e-price">{e.price}</p>
              <p>{e.body}</p>
              <ul>
                {e.terms.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="engage-note">
          Rates depend on scope. Send a short brief and I'll reply within {person.reply} with a written estimate.{" "}
          <a className="text-link" href="#contact">
            Write the brief
          </a>
        </p>
      </div>
    </section>
  );
}

export function Record() {
  const jobs = experienceData.experience;
  const skills = Object.entries(skillsData) as [string, string[]][];
  return (
    <section id="record" className="section record">
      <div className="wrap">
        <div className="head">
          <h2>Seven years of product work</h2>
          <p>For teams hiring: who I am, then my roles since 2019, newest first.</p>
        </div>
        <div className="about">
          {about.map((para) => (
            <p key={para.slice(0, 24)}>{para}</p>
          ))}
        </div>
        <div className="record-grid">
          <ol className="timeline">
            {jobs.map((j) => (
              <li key={j.company + j.period}>
                <p className="t-period">{j.period}</p>
                <h3>
                  {j.role}, <span>{j.company}</span>
                </h3>
                <ul>
                  {j.responsibilities.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          <aside className="side">
            <h3>Open-source record</h3>
            <ol className="open-rec">
              {openRecord.map((r) => (
                <li key={r.period}>
                  <p className="t-period">{r.period}</p>
                  <a href={r.href} {...ext}>
                    {r.title}
                  </a>
                  <p>{r.body}</p>
                </li>
              ))}
            </ol>
            <h3>Tools</h3>
            <dl className="skills">
              {skills.map(([group, items]) => (
                <div key={group}>
                  <dt>{group}</dt>
                  <dd>{items.join(", ")}</dd>
                </div>
              ))}
            </dl>
            <h3>Education</h3>
            <ul className="edu">
              {educationData.education.map((e) => (
                <li key={e.degree}>
                  <strong>{e.degree}</strong>
                  <span>
                    {e.institution}, {e.year}
                  </span>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </section>
  );
}

export function Reference() {
  return (
    <section id="reference" className="section blue reference">
      <div className="wrap">
        <div className="head">
          <h2>Checkable, not just claimed</h2>
          <p>Where each claim on this page comes from, and how you can check it.</p>
        </div>
        <div className="ref-grid">
          <ul className="refs">
            {references.map((r) => (
              <li key={r.title}>
                <h3>{r.title}</h3>
                <p>{r.body}</p>
              </li>
            ))}
          </ul>
          <dl className="studio-facts">
            {studioFacts.map((f) => (
              <div key={f.k}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

type Fields = { name: string; email: string; need: string; budget: string; message: string };
type Errors = Partial<Record<keyof Fields, string>>;

export function Contact() {
  const [f, setF] = useState<Fields>({ name: "", email: "", need: needs[0], budget: budgets[3], message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [opened, setOpened] = useState(false);

  function set<K extends keyof Fields>(k: K, v: Fields[K]) {
    setF((x) => ({ ...x, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
    setOpened(false);
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next: Errors = {};
    if (f.name.trim().length < 2) next.name = "Add your name.";
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) next.email = "Add an email address I can reply to.";
    if (f.message.trim().length < 20) next.message = "Add a sentence or two about the work (20 characters or more).";
    setErrors(next);
    if (Object.keys(next).length) {
      const first = (["name", "email", "message"] as const).find((k) => next[k]);
      if (first) document.getElementById(`f-${first}`)?.focus();
      return;
    }
    const subject = `${f.need}: ${f.name.trim()}`;
    const body = `Name: ${f.name.trim()}\nEmail: ${f.email.trim()}\nLooking for: ${f.need}\nBudget: ${f.budget}\n\n${f.message.trim()}`;
    setOpened(true);
    window.location.href = `mailto:${person.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  const field = (k: keyof Fields) => ({
    id: `f-${k}`,
    "aria-invalid": Boolean(errors[k]),
    "aria-describedby": errors[k] ? `e-${k}` : undefined,
  });

  return (
    <section id="contact" className="section contact">
      <div className="wrap contact-grid">
        <div>
          <h2>Tell me what you're building</h2>
          <p className="contact-lede">
            A product to build, an AI feature to add, a codebase to rescue, or a role on your team. Describe it, and I'll tell you honestly whether I'm
            the right person. I reply within {person.reply}.
          </p>
          <ChennaiTime />
          <ul className="direct">
            <li>
              <a href={`mailto:${person.email}`}>{person.email}</a>
            </li>
            <li>
              <a href={`https://wa.me/${person.whatsapp}`} {...ext}>
                WhatsApp {person.phone}
              </a>
            </li>
            <li>
              <a href={person.github} {...ext}>
                GitHub
              </a>
              {", "}
              <a href={person.gitlab} {...ext}>
                GitLab
              </a>
            </li>
          </ul>
        </div>
        <form className="form" onSubmit={onSubmit} noValidate>
          <div className="row">
            <label htmlFor="f-name">
              Name
              <input {...field("name")} value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" />
              {errors.name && (
                <span className="error" id="e-name">
                  {errors.name}
                </span>
              )}
            </label>
            <label htmlFor="f-email">
              Email
              <input {...field("email")} type="email" value={f.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" />
              {errors.email && (
                <span className="error" id="e-email">
                  {errors.email}
                </span>
              )}
            </label>
          </div>
          <div className="row">
            <label htmlFor="f-need">
              You're looking for
              <select id="f-need" value={f.need} onChange={(e) => set("need", e.target.value)}>
                {needs.map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            <label htmlFor="f-budget">
              Budget
              <select id="f-budget" value={f.budget} onChange={(e) => set("budget", e.target.value)}>
                {budgets.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </label>
          </div>
          <label htmlFor="f-message">
            The work, in your words
            <textarea {...field("message")} value={f.message} onChange={(e) => set("message", e.target.value)} rows={5} />
            {errors.message && (
              <span className="error" id="e-message">
                {errors.message}
              </span>
            )}
          </label>
          <div className="form-foot">
            <button type="submit" className="btn btn-ink">
              Open in my email app
            </button>
            <a className="btn btn-line" href={`https://wa.me/${person.whatsapp}`} {...ext}>
              Message on WhatsApp
            </a>
            <p className="note" role="status">
              {opened ? "Your email app should now be open with the message filled in. Press send there." : "Nothing is stored on this site."}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-row">
        <span>
          {person.name}, {person.studio}, {person.city}. Udyam {person.udyam}
        </span>
        <a href={person.github} {...ext}>
          github.com/ravikiran-pro
        </a>
      </div>
    </footer>
  );
}
