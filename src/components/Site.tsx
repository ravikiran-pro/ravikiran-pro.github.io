import { useState, type CSSProperties, type FormEvent } from "react";
import experienceData from "../data/experience.json";
import projectsData from "../data/projects.json";
import skillsData from "../data/skills.json";
import educationData from "../data/education.json";

export const person = {
  name: "M S Ravikiran",
  email: "proraviki@gmail.com",
  whatsapp: "917806918248",
  phone: "+91 78069 18248",
  github: "https://github.com/ravikiran-pro",
  gitlab: "https://gitlab.com/Ravikiran412",
  studio: { name: "Arka Labs", href: "https://github.com/ravikiran-pro/arka-labs-site" },
};

const headline = ["Products", "that", "ship,", "and", "the", "AI", "inside", "them."];
const marquee = ["React", "Next.js", "TypeScript", "Node.js", "PostgreSQL", "Prisma", "OpenAI", "Mastra", "Playwright", "GraphQL", "Socket.IO", "Cloudflare Workers"];

export function Header() {
  return (
    <header className="top">
      <div className="wrap">
        <a href="#top" className="brand">
          Ravi<span>.</span>
        </a>
        <nav className="nav" aria-label="Sections">
          <a href="#work">Work</a>
          <a href="#ai">AI</a>
          <a href="#experience">Experience</a>
          <a href="#skills">Skills</a>
          <a href="#contact">Contact</a>
        </nav>
        <a href="#contact" className="btn btn-solid" style={{ padding: "0.55rem 1rem" }}>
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
        <p className="kicker">Chennai · Full-stack and AI engineer</p>
        <h1 className="display">
          <span className="line">
            {headline.slice(0, 3).map((w, i) => (
              <span key={w + i} className="word" style={{ "--d": `${i * 90}ms` } as CSSProperties}>
                {w}
              </span>
            ))}
          </span>
          <span className="line band">
            {headline.slice(3).map((w, i) => (
              <span key={w + i} className="word" style={{ "--d": `${(i + 3) * 90}ms` } as CSSProperties}>
                {w}
              </span>
            ))}
          </span>
        </h1>
        <p className="lede">
          I'm {person.name}. I work across the whole product, from the React screens to the Postgres behind them, and I add the LLM features that have to hold up outside a demo.
        </p>
        <div className="doors">
          <a className="door" href="#work">
            <strong>See the work</strong>
            <span>Products I built or led, and the open-source code behind them.</span>
          </a>
          <a className="door" href="#contact">
            <strong>Start a conversation</strong>
            <span>Freelance builds, AI features, or a full-time role on your team.</span>
          </a>
        </div>
        <dl className="facts">
          <div>
            <dt>Based in</dt>
            <dd>Chennai</dd>
          </div>
          <div>
            <dt>Working since</dt>
            <dd>2019</dd>
          </div>
          <div>
            <dt>Now</dt>
            <dd>Founder, {person.studio.name}</dd>
          </div>
          <div>
            <dt>Focus</dt>
            <dd>Web apps and AI</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

export function Marquee() {
  const row = [...marquee, ...marquee];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {row.map((item, i) => (
          <span key={item + i}>{item}</span>
        ))}
      </div>
    </div>
  );
}

type Project = (typeof projectsData.projects)[number];

export function Work() {
  const projects: Project[] = projectsData.projects;
  return (
    <section id="work" className="section">
      <div className="wrap">
        <div className="section-head">
          <div>
            <p className="kicker">Selected work</p>
            <h2 className="display">Built, shipped, or open.</h2>
          </div>
          <p className="lede">
            Client names are withheld. Where the code is public, the link goes to the repository.
          </p>
        </div>
        <div className="work">
          {projects.map((p) => (
            <article key={p.id} className="proj">
              <div>
                <h3>{p.title}</h3>
                <p className="meta">
                  {p.role} · {p.year} · {p.client}
                </p>
              </div>
              <div>
                <p>{p.description}</p>
                <p className="chips">
                  {p.techStack.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </p>
                {p.link && (
                  <a className="link" href={p.link} target="_blank" rel="noopener noreferrer">
                    View the code
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const aiPoints = [
  {
    title: "Content pipelines, not chat boxes",
    body: "A course platform where a workflow drafts module content into a typed database field, and a person reviews it before a learner sees it.",
  },
  {
    title: "Search that cannot invent results",
    body: "A marketplace search endpoint ranks real listings returned by Postgres. The model can reorder what exists, but it cannot make up a shop.",
  },
  {
    title: "Generation with a person in the loop",
    body: "A no-code builder that generates app code with OpenAI, and a test generator that turns user stories into Playwright end-to-end tests.",
  },
];

export function AI() {
  return (
    <section id="ai" className="section dark">
      <div className="wrap">
        <div className="section-head">
          <div>
            <p className="kicker">AI in products</p>
            <h2 className="display">Built to be checked, not just demoed.</h2>
          </div>
          <p className="lede">Model output goes through schemas, limits and storage before a user sees it.</p>
        </div>
        <ul className="ai-list">
          {aiPoints.map((a) => (
            <li key={a.title}>
              <h3>{a.title}</h3>
              <p>{a.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

type Job = (typeof experienceData.experience)[number];

export function Experience() {
  const jobs: Job[] = experienceData.experience;
  return (
    <section id="experience" className="section">
      <div className="wrap">
        <div className="section-head">
          <div>
            <p className="kicker">Experience</p>
            <h2 className="display">Seven years of product work.</h2>
          </div>
          <p className="lede">From a front-end role in 2019 to founding my own studio in 2026.</p>
        </div>
        <ol className="timeline">
          {jobs.map((j) => (
            <li key={j.company + j.period}>
              <p className="period">{j.period}</p>
              <h3>{j.role}</h3>
              <p className="org">{j.company}</p>
              <ul>
                {j.responsibilities.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Skills() {
  const groups = Object.entries(skillsData) as [string, string[]][];
  return (
    <section id="skills" className="section">
      <div className="wrap">
        <div className="section-head">
          <div>
            <p className="kicker">Tools</p>
            <h2 className="display">What I reach for.</h2>
          </div>
          <p className="lede">The stack I use day to day. Each name appears in a project or a repository.</p>
        </div>
        <div className="skills">
          {groups.map(([group, items]) => (
            <div key={group}>
              <h3>{group}</h3>
              <ul>
                {items.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Education() {
  return (
    <section id="education" className="section" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="section-head">
          <div>
            <p className="kicker">Education</p>
            <h2 className="display">Engineering first.</h2>
          </div>
        </div>
        <div className="edu">
          {educationData.education.map((e) => (
            <div key={e.degree}>
              <h3>{e.degree}</h3>
              <p>{e.institution}</p>
              <p>
                {e.year} · {e.location}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

type Fields = { name: string; email: string; need: string; message: string };
type Errors = Partial<Record<keyof Fields, string>>;
const needs = ["Product build", "AI feature", "Codebase audit", "Hiring a developer", "Something else"];

export function Contact() {
  const [f, setF] = useState<Fields>({ name: "", email: "", need: needs[0], message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  function set<K extends keyof Fields>(k: K, v: Fields[K]) {
    setF((x) => ({ ...x, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
    setSent(false);
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next: Errors = {};
    if (f.name.trim().length < 2) next.name = "Add your name.";
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) next.email = "Add an email I can reply to.";
    if (f.message.trim().length < 20) next.message = "Say a sentence or two about the work.";
    setErrors(next);
    if (Object.keys(next).length) return;
    const subject = `[${f.need}] ${f.name.trim()}`;
    const body = `Name: ${f.name.trim()}\nEmail: ${f.email.trim()}\nNeed: ${f.need}\n\n${f.message.trim()}`;
    setSent(true);
    window.location.href = `mailto:${person.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <section id="contact" className="section contact">
      <div className="wrap contact-grid">
        <div>
          <p className="kicker">Contact</p>
          <h2 className="display">Tell me what you're building.</h2>
          <p className="lede">Product builds, AI features, a codebase that needs rescuing, or a role on your team.</p>
          <p style={{ marginTop: "1.5rem", fontWeight: 700 }}>
            <a href={`mailto:${person.email}`}>{person.email}</a>
            <br />
            <a href={`https://wa.me/${person.whatsapp}`} target="_blank" rel="noopener noreferrer">
              WhatsApp {person.phone}
            </a>
            <br />
            <a href={person.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            {" · "}
            <a href={person.gitlab} target="_blank" rel="noopener noreferrer">
              GitLab
            </a>
          </p>
        </div>
        <form className="form" onSubmit={onSubmit} noValidate>
          <div className="row">
            <label>
              Name
              <input value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" aria-invalid={Boolean(errors.name)} />
              {errors.name && <span className="error">{errors.name}</span>}
            </label>
            <label>
              Email
              <input type="email" value={f.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" aria-invalid={Boolean(errors.email)} />
              {errors.email && <span className="error">{errors.email}</span>}
            </label>
          </div>
          <label>
            What do you need?
            <select value={f.need} onChange={(e) => set("need", e.target.value)}>
              {needs.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label>
            The work, in your words
            <textarea value={f.message} onChange={(e) => set("message", e.target.value)} aria-invalid={Boolean(errors.message)} />
            {errors.message && <span className="error">{errors.message}</span>}
          </label>
          <div>
            <button type="submit" className="btn btn-solid">
              Send by email
            </button>
          </div>
          <p className="note" role="status" aria-live="polite">
            {sent ? "Your email app should open with the message filled in." : "Opens your own email app. Nothing is stored on this site."}
          </p>
        </form>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <span>
          {person.name} · {person.studio.name}, Chennai
        </span>
        <span>
          <a href={person.github} target="_blank" rel="noopener noreferrer">
            github.com/ravikiran-pro
          </a>
        </span>
      </div>
    </footer>
  );
}
