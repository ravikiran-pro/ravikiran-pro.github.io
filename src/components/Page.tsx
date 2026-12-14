import { useEffect, useState, type FormEvent } from "react";
import experienceData from "../data/experience.json";
import skillsData from "../data/skills.json";
import educationData from "../data/education.json";
import { about, aiPatterns, budgets, engagements, needs, now, person, principles, services } from "../content";
import { openRecord, projects, references, studioFacts, toolkit, type Project } from "../work";
import { ChennaiTime } from "./ChennaiTime";
import { Kolam } from "./Kolam";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

const sections = [
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "studio", label: "Arka Labs" },
  { id: "contact", label: "Contact" },
];

/* Which section is being read: the last one whose top has passed a third of the way down the screen. */
function useActiveSection() {
  const [active, setActive] = useState(sections[0].id);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight / 3;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current = sections[0].id;
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= line) current = s.id;
      }
      setActive(atBottom ? sections[sections.length - 1].id : current);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);
  return active;
}

export function Side() {
  const active = useActiveSection();
  return (
    <header className="side">
      <div>
        <h1>
          <a href="#about">{person.name}</a>
        </h1>
        <p className="role">Full-stack and AI engineer in {person.city}</p>
        <p className="line">I build web products end to end, and the AI features inside them, with checks so they hold up in real use.</p>
        <p className="now">
          <span>Now:</span> {now.text} <span className="muted">({now.updated})</span>
        </p>
        <nav aria-label="Sections" className="menu">
          <ul>
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} aria-current={active === s.id ? "true" : undefined}>
                  <span className="bar" aria-hidden="true" />
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="side-foot">
        <Kolam />
        <ul className="elsewhere">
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
            ,{" "}
            <a href={person.gitlab} {...ext}>
              GitLab
            </a>
          </li>
        </ul>
      </div>
    </header>
  );
}

function About() {
  return (
    <section id="about" aria-labelledby="h-about">
      <h2 id="h-about">About</h2>
      {about.map((p) => (
        <p key={p.slice(0, 24)}>{p}</p>
      ))}
      <p>
        Outside client work I keep a public record: {person.studio} is registered under Udyam ({person.registered}), and there are 47 public repositories
        on my <a href={person.github} {...ext}>GitHub</a>. If you're hiring, the <a href="#experience">experience</a> section is the short version of my
        CV. If you have a project, <a href="#studio">here is how I work</a>.
      </p>
    </section>
  );
}

function ProjectItem({ p }: { p: Project }) {
  const hasMore = Boolean(p.study || p.highlights || p.facts);
  return (
    <li className="item">
      <p className="when">{p.year}</p>
      <div>
        <h3>
          {p.client ? (
            <a href={p.client.href} {...ext}>
              {p.title}
            </a>
          ) : (
            p.title
          )}
        </h3>
        <p className="sub">
          {p.role}. {p.context}.
        </p>
        <p>{p.summary}</p>
        {hasMore && (
          <details>
            <summary>{p.study ? "Read the case study" : "More detail"}</summary>
            <div className="more">
              {p.facts && <p className="facts">{p.facts.map((f) => `${f.v} ${f.k.toLowerCase()}`).join(", ")}, from the code audit of 13 Dec 2026.</p>}
              {p.highlights && (
                <ul className="dashes">
                  {p.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              )}
              {p.study && (
                <>
                  <h4>The problem</h4>
                  <p>{p.study.challenge}</p>
                  <h4>What I built</h4>
                  <p>{p.study.build}</p>
                  <h4>Where it is now</h4>
                  <p>{p.study.outcome}</p>
                </>
              )}
            </div>
          </details>
        )}
        <p className="stack">{p.stack.join(", ")}</p>
        {p.links && (
          <p className="links">
            {p.links.map((l) => (
              <a key={l.href} href={l.href} {...ext}>
                {l.label}
              </a>
            ))}
          </p>
        )}
      </div>
    </li>
  );
}

function Work() {
  return (
    <section id="work" aria-labelledby="h-work">
      <h2 id="h-work">Work</h2>
      <p className="intro">
        Products I built or helped build, newest client work first. Names link to the live product where there is one; the code links go to repositories
        I can share.
      </p>
      <ol className="list">
        {projects.map((p) => (
          <ProjectItem key={p.id} p={p} />
        ))}
      </ol>

      <h3 className="minor">How I build the AI parts</h3>
      <ul className="plain">
        {aiPatterns.map((a) => (
          <li key={a.title}>
            <strong>{a.title}.</strong> {a.body}{" "}
            {a.href && (
              <a href={a.href} {...ext}>
                See the code.
              </a>
            )}
          </li>
        ))}
      </ul>

      <h3 className="minor">Code I reuse</h3>
      <ul className="repos">
        {toolkit.map((t) => (
          <li key={t.name}>
            <a href={t.href} {...ext}>
              {t.name}
            </a>
            <span>{t.what}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Experience() {
  const jobs = experienceData.experience;
  const skills = Object.entries(skillsData) as [string, string[]][];
  return (
    <section id="experience" aria-labelledby="h-exp">
      <h2 id="h-exp">Experience</h2>
      <ol className="list">
        {jobs.map((j) => (
          <li key={j.company + j.period} className="item">
            <p className="when">{j.period.replace(" - ", " to ")}</p>
            <div>
              <h3>
                {j.role}, {j.company}
              </h3>
              <ul className="dashes">
                {j.responsibilities.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>

      <h3 className="minor">On my own time</h3>
      <ol className="list compact">
        {openRecord.map((r) => (
          <li key={r.period} className="item">
            <p className="when">{r.period}</p>
            <div>
              <h3>
                <a href={r.href} {...ext}>
                  {r.title}
                </a>
              </h3>
              <p>{r.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <h3 className="minor">Tools</h3>
      <dl className="pairs">
        {skills.map(([group, items]) => (
          <div key={group}>
            <dt>{group}</dt>
            <dd>{items.join(", ")}</dd>
          </div>
        ))}
      </dl>

      <h3 className="minor">Education</h3>
      <dl className="pairs">
        {educationData.education.map((e) => (
          <div key={e.degree}>
            <dt>{e.year.replace(" - ", " to ")}</dt>
            <dd>
              {e.degree}, {e.institution}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Studio() {
  return (
    <section id="studio" aria-labelledby="h-studio">
      <h2 id="h-studio">Arka Labs</h2>
      <p className="intro">
        {person.studio} is my registered studio in {person.city}. You work with me directly, from the first call to the last deploy. Right now I'm{" "}
        {person.availability.charAt(0).toLowerCase() + person.availability.slice(1)}.
      </p>

      <h3 className="minor">What I take on</h3>
      <ul className="plain">
        {services.map((s) => (
          <li key={s.title}>
            <strong>{s.title}.</strong> {s.body} You get {s.deliverables.join(", ")}.
          </li>
        ))}
      </ul>

      <h3 className="minor">How I work</h3>
      <ul className="plain">
        {principles.map((p) => (
          <li key={p.title}>
            <strong>{p.title}.</strong> {p.body}
          </li>
        ))}
      </ul>

      <h3 className="minor">Ways to work together</h3>
      <ol className="list compact">
        {engagements.map((e) => (
          <li key={e.title} className="item">
            <p className="when">{e.price}</p>
            <div>
              <h3>{e.title}</h3>
              <p>{e.body}</p>
              <p className="stack">{e.terms.join(", ")}.</p>
            </div>
          </li>
        ))}
      </ol>
      <p>
        Rates depend on scope. Send a short brief and I'll reply within {person.reply} with a written estimate.
      </p>

      <h3 className="minor">Records you can check</h3>
      <ul className="plain">
        {references.map((r) => (
          <li key={r.title}>
            <strong>{r.title}.</strong> {r.body}
          </li>
        ))}
      </ul>
      <dl className="pairs">
        {studioFacts.map((f) => (
          <div key={f.k}>
            <dt>{f.k}</dt>
            <dd>{f.v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

type Fields = { name: string; email: string; need: string; budget: string; message: string };
type Errors = Partial<Record<keyof Fields, string>>;

function Contact() {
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
    <section id="contact" aria-labelledby="h-contact">
      <h2 id="h-contact">Contact</h2>
      <p className="intro">
        Tell me what you're building, or about the role. I'll tell you honestly whether I'm the right person, and I reply within {person.reply}. You can
        also write to <a href={`mailto:${person.email}`}>{person.email}</a> or message me on{" "}
        <a href={`https://wa.me/${person.whatsapp}`} {...ext}>
          WhatsApp
        </a>{" "}
        ({person.phone}).
      </p>
      <ChennaiTime />
      <form className="form" onSubmit={onSubmit} noValidate>
        <div className="two">
          <label htmlFor="f-name">
            Your name
            <input {...field("name")} value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" />
            {errors.name && (
              <span className="error" id="e-name">
                {errors.name}
              </span>
            )}
          </label>
          <label htmlFor="f-email">
            Your email
            <input {...field("email")} type="email" value={f.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" />
            {errors.email && (
              <span className="error" id="e-email">
                {errors.email}
              </span>
            )}
          </label>
        </div>
        <div className="two">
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
          <textarea {...field("message")} value={f.message} onChange={(e) => set("message", e.target.value)} rows={6} />
          {errors.message && (
            <span className="error" id="e-message">
              {errors.message}
            </span>
          )}
        </label>
        <p className="form-foot">
          <button type="submit">Write the email</button>
          <span role="status">
            {opened ? "Your email app should now be open with the message filled in. Press send there." : "This opens your own email app. Nothing is stored here."}
          </span>
        </p>
      </form>
    </section>
  );
}

export function Main() {
  return (
    <main id="main" className="main">
      <About />
      <Work />
      <Experience />
      <Studio />
      <Contact />
      <footer className="colophon">
        <p>
          {person.name}, {person.studio}, {person.city}. Udyam {person.udyam}.
        </p>
        <p>Built with React and Vite, set in IBM Plex Sans. The kolam is drawn in SVG from a diamond of 13 dots.</p>
      </footer>
    </main>
  );
}
