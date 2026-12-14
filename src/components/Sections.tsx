import { useState, type FormEvent } from "react";
import experienceData from "../data/experience.json";
import projectsData from "../data/projects.json";
import skillsData from "../data/skills.json";
import educationData from "../data/education.json";
import { aiPatterns, engagements, nav, needs, person, services } from "../content";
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
          <p className="hero-lede">
            I'm {person.name}, a full-stack engineer in {person.city}. I build the whole product, from React screens to the Postgres behind them, and the
            AI features inside it. I run {person.studio}, a one-person studio, and I'm open to the right full-time role.
          </p>
          <div className="hero-actions">
            <a className="btn btn-sun" href="#services">
              Start a project
            </a>
            <a className="btn btn-ghost" href="#record">
              See my record
            </a>
          </div>
        </div>
        <Demo />
        </div>
      </div>
    </section>
  );
}

type Project = (typeof projectsData.projects)[number];
const filters = [
  { id: "all", label: "Everything", test: () => true },
  { id: "team", label: "Client and team work", test: (p: Project) => !p.client.startsWith("Open source") },
  { id: "open", label: "Open source", test: (p: Project) => p.client.startsWith("Open source") },
];

export function Work() {
  const [filter, setFilter] = useState("all");
  const test = filters.find((f) => f.id === filter)!.test;
  const projects = projectsData.projects.filter(test);
  return (
    <section id="work" className="section">
      <div className="wrap">
        <div className="head">
          <h2>Selected work</h2>
          <p>{projectsData.projects.length} products I built or helped build since 2021. Client names are withheld. Open-source work links to its repository.</p>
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
            <li key={p.id}>
              <details>
                <summary>
                  <span className="w-year">{p.year}</span>
                  <span className="w-title">{p.title}</span>
                  <span className="w-role">{p.role}</span>
                  <span className="w-toggle" aria-hidden="true" />
                </summary>
                <div className="w-body">
                  <p>{p.description}</p>
                  <p className="w-meta">
                    <span>{p.client}</span>
                    <span>{p.techStack.join(", ")}</span>
                  </p>
                  {p.link && (
                    <a className="text-link" href={p.link} {...ext}>
                      Read the code on GitHub
                    </a>
                  )}
                </div>
              </details>
            </li>
          ))}
        </ul>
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
            </div>
          ))}
        </div>
        <h3 className="sub">How we can work together</h3>
        <div className="engage">
          {engagements.map((e) => (
            <div key={e.title}>
              <h4>{e.title}</h4>
              <p>{e.body}</p>
            </div>
          ))}
        </div>
        <p className="engage-note">
          Rates depend on scope. Send a short brief and I'll reply with a written estimate.{" "}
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
          <p>For teams hiring: my roles since 2019, newest first.</p>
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

type Fields = { name: string; email: string; need: string; message: string };
type Errors = Partial<Record<keyof Fields, string>>;

export function Contact() {
  const [f, setF] = useState<Fields>({ name: "", email: "", need: needs[0], message: "" });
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
    const body = `Name: ${f.name.trim()}\nEmail: ${f.email.trim()}\nLooking for: ${f.need}\n\n${f.message.trim()}`;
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
          <p className="contact-lede">A product to build, an AI feature to add, a codebase to rescue, or a role on your team.</p>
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
          <label htmlFor="f-need">
            You're looking for
            <select id="f-need" value={f.need} onChange={(e) => set("need", e.target.value)}>
              {needs.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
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
          {person.name}, {person.studio}, {person.city}
        </span>
        <a href={person.github} {...ext}>
          github.com/ravikiran-pro
        </a>
      </div>
    </footer>
  );
}
