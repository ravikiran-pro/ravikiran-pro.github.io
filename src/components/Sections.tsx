import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import experienceData from "../data/experience.json";
import skillsData from "../data/skills.json";
import educationData from "../data/education.json";
import { about, aiPatterns, budgets, engagements, needs, now, person, principles, services } from "../content";
import { clients, openRecord, projects, references, studioFacts, toolkit, type Project } from "../work";
import { finePointer, getLenis, gsap, magnetic, reduced, ScrollTrigger, scrollToId } from "../motion";
import { ParticleName } from "./ParticleName";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

/* Projects with a real screenshot. The rest get a typographic poster. */
const shots: Record<string, string> = { rquest: "work/rquest.jpg" };

/* "CaratLane, digital gold and store operations" → name "CaratLane", line "digital gold and store operations". */
const posterNames: Record<string, { name: string; line: string }> = {
  learning: { name: "Code runner", line: "AI course platform with in-browser code runner" },
  lending: { name: "Lending", line: "Platform for a financial client" },
  testgen: { name: "Test generator", line: "AI tests for an automotive testing platform" },
  csk: { name: "Auction room", line: "For Chennai Super Kings" },
  docs: { name: "Live editor", line: "Real-time collaborative editor" },
  proxy: { name: "CORS proxy", line: "Edge proxy on Cloudflare Workers" },
};
function splitTitle(p: Project) {
  if (posterNames[p.id]) return posterNames[p.id];
  const at = p.title.indexOf(", ");
  if (at < 0) return { name: p.title, line: "" };
  return { name: p.title.slice(0, at), line: p.title.slice(at + 2) };
}

/* Scroll-driven reveal: the section's colour grows from a rounded panel to full bleed. */
function useSectionReveal(ref: React.RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    if (reduced() || !ref.current) return;
    const bg = ref.current.querySelector<HTMLElement>(":scope > .sect-bg");
    if (!bg) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        bg,
        { clipPath: "inset(0% 6% 0% 6% round 56px)" },
        { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "top 12%", scrub: true } },
      );
    }, ref);
    return () => ctx.revert();
  }, [ref]);
}

/* A labelled rule that opens each main section, so the page reads as chapters. */
function Rule({ label, note }: { label: string; note: string }) {
  return (
    <div className="sect-rule" aria-hidden="true">
      <span className="sect-label">{label}</span>
      <span className="sect-note">{note}</span>
    </div>
  );
}

/* Full-size view of a project visual. Escape or a tap outside closes it. Sits above the case-study panel. */
function Lightbox({ p, i, onClose }: { p: Project; i: number; onClose: () => void }) {
  useEffect(() => {
    // Capture phase, so Escape closes this view and not the case-study panel beneath it.
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      onClose();
    };
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, [onClose]);
  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={`${p.title}, full size`} onClick={onClose}>
      <button type="button" className="lb-close" onClick={onClose} autoFocus>
        Close <span aria-hidden="true">✕</span>
      </button>
      <div className="lb-body" onClick={(e) => e.stopPropagation()}>
        <Poster p={p} i={i} />
      </div>
    </div>,
    document.body,
  );
}

/* Split text into word spans, for the reveal animations. */
function Words({ text, className = "w" }: { text: string; className?: string }) {
  return (
    <>
      {text.split(" ").map((word, i) => (
        <span key={i} className={className}>
          {word}{" "}
        </span>
      ))}
    </>
  );
}

/* ---------- Hero ---------- */

export function Hero({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (!ready || reduced()) return;
    const ctx = gsap.context(() => {
      gsap.from(".hero-line > span", { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.08, delay: 0.5 });
      gsap.from(".hero-foot > *", { y: 30, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.1, delay: 0.9 });
      gsap.to(".badge svg", { rotate: 360, duration: 18, ease: "none", repeat: -1 });
    }, root);
    return () => ctx.revert();
  }, [ready]);

  return (
    <section className="hero" id="top" ref={root} aria-labelledby="h-name">
      <h1 id="h-name" className="sr-only">
        {person.name}, full-stack and AI engineer in {person.city}
      </h1>
      <div className="hero-name">
        <ParticleName start={ready} />
        <span className="name-fallback" aria-hidden="true">
          RAVI
          <br />
          KIRAN
        </span>
      </div>
      <div className="hero-foot">
        <p className="hero-line">
          <span>Full-stack and AI engineer.</span>
          <span>I build products end to end,</span>
          <span>and the AI features inside them.</span>
        </p>
        <p className="hero-now">
          <i aria-hidden="true" />
          {now.text}
        </p>
        <a
          className="badge"
          href="#work"
          onClick={(e) => {
            e.preventDefault();
            scrollToId("work");
          }}
          aria-label="Scroll to work"
        >
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <defs>
              <path id="circle" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1 -92 0" />
            </defs>
            <text>
              <textPath href="#circle" textLength="284" lengthAdjust="spacing">SEE THE WORK ✦ ARKA LABS ✦ CHENNAI ✦</textPath>
            </text>
          </svg>
          <span aria-hidden="true">↓</span>
        </a>
      </div>
    </section>
  );
}

/* ---------- Marquee ---------- */

export function Marquee({ items, tone = "yellow", reverse = false, label }: { items: string[]; tone?: "yellow" | "black" | "outline"; reverse?: boolean; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (reduced()) return;
    const el = ref.current!;
    const track = el.querySelector(".mq-track") as HTMLElement;
    const tween = gsap.fromTo(track, { xPercent: reverse ? -50 : 0 }, { xPercent: reverse ? 0 : -50, duration: 40, ease: "none", repeat: -1 });
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        const v = Math.min(Math.abs(self.getVelocity()) / 300, 6);
        gsap.to(tween, { timeScale: (self.direction === -1 ? -1 : 1) * (1 + v), duration: 0.2, overwrite: true });
        gsap.to(tween, { timeScale: self.direction === -1 ? -1 : 1, duration: 1.2, delay: 0.2 });
      },
    });
    return () => {
      tween.kill();
      st.kill();
    };
  }, [reverse]);
  const row = (
    <>
      {items.map((t, i) => (
        <span key={i} className="mq-item">
          {t}
          <b aria-hidden="true">✦</b>
        </span>
      ))}
    </>
  );
  return (
    <div className={`marquee mq-${tone}`} ref={ref} aria-label={label} role="region">
      <p className="sr-only">{items.join(", ")}</p>
      <div className="mq-track" aria-hidden="true">
        {row}
        {row}
      </div>
    </div>
  );
}

/* ---------- Statement: words light up as you scroll ---------- */

export function Statement() {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".statement .w",
        { opacity: 0.14 },
        { opacity: 1, stagger: 0.05, ease: "none", scrollTrigger: { trigger: ".statement p", start: "top 80%", end: "bottom 45%", scrub: true } },
      );
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <section className="statement" id="about" ref={ref} aria-label="About">
      <p>
        <Words text={about[0]} />
      </p>
      <p className="statement-two">
        <Words text={about[1]} />
      </p>
    </section>
  );
}

/* ---------- Numbers that count up ---------- */

const stats = [
  { v: 7, suffix: "+", label: "years shipping production software, since 2019" },
  { v: 13, suffix: "", label: "products built or co-built, listed below" },
  { v: 65369, suffix: "", label: "lines in the Rquest codebase, audited 13 Dec 2026" },
  { v: 47, suffix: "", label: "public repositories on GitHub" },
];

export function Stats() {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".stat-num").forEach((el) => {
        const end = Number(el.dataset.v);
        const fmt = (n: number) => Math.round(n).toLocaleString("en-IN");
        if (reduced()) {
          el.textContent = fmt(end);
          return;
        }
        const o = { n: 0 };
        gsap.to(o, {
          n: end,
          duration: 2,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
          onUpdate: () => (el.textContent = fmt(o.n)),
        });
      });
      if (!reduced()) gsap.from(".stat", { y: 60, opacity: 0, stagger: 0.12, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".stats", start: "top 80%" } });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <section className="stats" ref={ref} aria-label="In numbers">
      {stats.map((s) => (
        <div className="stat" key={s.label}>
          <p className="stat-big">
            <span className="stat-num" data-v={s.v}>
              0
            </span>
            {s.suffix}
          </p>
          <p className="stat-label">{s.label}</p>
        </div>
      ))}
    </section>
  );
}

/* ---------- Work ---------- */

function Poster({ p, i }: { p: Project; i: number }) {
  if (shots[p.id]) return <img src={shots[p.id]} alt="" loading="lazy" />;
  const tone = ["p-yellow", "p-black", "p-white"][i % 3];
  const { name, line } = splitTitle(p);
  const multi = name.includes(" ");
  const longest = Math.max(...name.split(" ").map((w) => w.length));
  return (
    <div className={`poster ${tone}`}>
      <span className="poster-year">{p.year}</span>
      <span className="poster-role">{p.role}</span>
      <span className="poster-name" style={{ "--n": Math.max(longest, 5), "--h": multi ? "24cqh" : "42cqh" } as React.CSSProperties}>
        {name}
      </span>
      <span className="poster-line">{line}</span>
      <span className="poster-stack">{p.stack.slice(0, 4).join("   ")}</span>
    </div>
  );
}

export function Work() {
  const ref = useRef<HTMLElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [open, setOpen] = useState<Project | null>(null);
  const [zoomed, setZoomed] = useState<{ p: Project; i: number } | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  useSectionReveal(ref);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      if (!reduced()) {
        gsap.from(".work-title .ch", { yPercent: 120, rotate: 6, stagger: 0.03, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".work-title", start: "top 85%" } });
        gsap.utils.toArray<HTMLElement>(".row").forEach((r) =>
          gsap.from(r, { y: 50, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: r, start: "top 92%" } }),
        );
      }
    }, ref);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!finePointer() || reduced() || !preview.current) return;
    const el = preview.current;
    const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3" });
    const move = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  const show = (p: Project, e: React.MouseEvent<HTMLElement>) => {
    opener.current = e.currentTarget;
    setOpen(p);
  };

  return (
    <section className="work" id="work" ref={ref} aria-labelledby="h-work">
      <div className="sect-bg" aria-hidden="true" />
      <Rule label="Work" note={`${projects.length} projects, newest first`} />
      <header className="work-head">
        <h2 id="h-work" className="work-title" aria-label="Selected work">
          {"Selected work".split(" ").map((word, w, words) => (
            <span key={w} className="word">
              {word.split("").map((c, i) => (
                <span key={i} className="ch-wrap" aria-hidden="true">
                  <span className="ch">{c}</span>
                </span>
              ))}
              {w < words.length - 1 ? " " : null}
            </span>
          ))}
        </h2>
        <p>
          {projects.length} products from 2019 to now, newest client work first. Open any row for the full story, the stack and the links.
        </p>
      </header>
      <ol className="rows" onPointerLeave={() => setHover(null)}>
        {projects.map((p, i) => (
          <li key={p.id} className={`row${hover === i ? " is-on" : ""}`} onPointerEnter={() => setHover(i)}>
            <button type="button" className="row-btn" data-cursor="Open" onClick={(e) => show(p, e)} aria-haspopup="dialog">
              <span className="row-year">{p.year}</span>
              <span className="row-title">{p.title}</span>
              <span className="row-meta">{p.role}</span>
              <span className="row-arrow" aria-hidden="true">
                ↗
              </span>
            </button>
            <button type="button" className="row-poster" onClick={() => setZoomed({ p, i })} aria-label={`View ${p.title} full size`}>
              <Poster p={p} i={i} />
            </button>
          </li>
        ))}
      </ol>
      {createPortal(<div className="preview" ref={preview} aria-hidden="true">
        <div className={`preview-in${hover !== null ? " is-on" : ""}`}>
          <div className="preview-reel" style={{ transform: `translateY(${-(hover ?? 0) * 100}%)` }}>
            {projects.map((p, i) => (
              <div className="preview-slide" key={p.id}>
                <Poster p={p} i={i} />
              </div>
            ))}
          </div>
        </div>
      </div>, document.body)}
      {zoomed && <Lightbox p={zoomed.p} i={zoomed.i} onClose={() => setZoomed(null)} />}
      <Drawer
        p={open}
        onClose={() => {
          setOpen(null);
          opener.current?.focus();
        }}
      />
    </section>
  );
}

function Drawer({ p, onClose }: { p: Project | null; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [shown, setShown] = useState<Project | null>(null);
  const [zoom, setZoom] = useState(false);
  // Keep the last project on screen while the panel animates out.
  if (p && p !== shown) setShown(p);

  useEffect(() => {
    if (p) {
      getLenis()?.stop();
      document.documentElement.classList.add("locked");
    }
  }, [p]);

  useLayoutEffect(() => {
    if (!shown || !panel.current) return;
    if (p) {
      closeBtn.current?.focus();
      if (!reduced()) {
        gsap.fromTo(".drawer-scrim", { opacity: 0 }, { opacity: 1, duration: 0.4 });
        gsap.fromTo(panel.current, { xPercent: 100 }, { xPercent: 0, duration: 0.8, ease: "expo.out" });
        gsap.from(".drawer-body > *", { y: 40, opacity: 0, stagger: 0.05, duration: 0.7, ease: "power3.out", delay: 0.2 });
      }
    } else {
      const done = () => {
        setShown(null);
        getLenis()?.start();
        document.documentElement.classList.remove("locked");
      };
      if (reduced()) done();
      else {
        gsap.to(".drawer-scrim", { opacity: 0, duration: 0.4 });
        gsap.to(panel.current, { xPercent: 100, duration: 0.6, ease: "expo.in", onComplete: done });
      }
    }
  }, [p, shown]);

  useEffect(() => {
    if (!p) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>("a, button");
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [p, onClose]);

  if (!shown) return null;
  const d = shown;
  const i = projects.indexOf(d);
  return createPortal(
    <div className="drawer" role="dialog" aria-modal="true" aria-labelledby="d-title">
      <div className="drawer-scrim" onClick={onClose} />
      {zoom && <Lightbox p={d} i={i} onClose={() => setZoom(false)} />}
      <div className="drawer-panel" ref={panel} data-lenis-prevent>
        <button type="button" className="drawer-close" ref={closeBtn} onClick={onClose} data-cursor="Close">
          Close <span aria-hidden="true">✕</span>
        </button>
        <div className="drawer-body">
          <p className="d-meta">
            {d.year}, {d.context}
          </p>
          <h3 id="d-title">{d.title}</h3>
          <p className="d-role">{d.role}</p>
          <button type="button" className="d-visual" onClick={() => setZoom(true)} aria-label={`View ${d.title} full size`}>
            <Poster p={d} i={i} />
          </button>
          <p className="d-summary">{d.summary}</p>
          {d.facts && (
            <dl className="d-facts">
              {d.facts.map((f) => (
                <div key={f.k}>
                  <dt>{f.k}</dt>
                  <dd>{f.v}</dd>
                </div>
              ))}
            </dl>
          )}
          {d.study && (
            <div className="d-study">
              <h4>The problem</h4>
              <p>{d.study.challenge}</p>
              <h4>What I built</h4>
              <p>{d.study.build}</p>
              <h4>Where it is now</h4>
              <p>{d.study.outcome}</p>
            </div>
          )}
          {d.highlights && (
            <ul className="d-list">
              {d.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          )}
          <ul className="d-stack">
            {d.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          {d.links && (
            <p className="d-links">
              {d.links.map((l) => (
                <a key={l.href} href={l.href} {...ext}>
                  {l.label} <span aria-hidden="true">↗</span>
                </a>
              ))}
            </p>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

/* ---------- AI patterns: cards that stack as you scroll ---------- */

export function AiPatterns() {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>(".ai-card");
      cards.forEach((c, i) => {
        if (i === cards.length - 1) return;
        gsap.to(c, {
          scale: 0.9 + i * 0.02,
          yPercent: -4,
          ease: "none",
          scrollTrigger: { trigger: cards[i + 1], start: "top bottom", end: "top 20%", scrub: true },
        });
      });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <section className="ai" ref={ref} aria-labelledby="h-ai">
      <Rule label="Approach" note="How I handle model output" />
      <div className="ai-intro">
        <h2 id="h-ai">How I build the AI parts</h2>
        <p>Model output is treated like user input. It gets checked against a schema or real data before it is stored or shown.</p>
      </div>
      <div className="ai-cards">
        {aiPatterns.map((a, i) => (
          <article className="ai-card" key={a.title} style={{ "--i": i, zIndex: i + 1 } as React.CSSProperties}>
            <p className="ai-stack">{a.stack}</p>
            <h3>{a.title}</h3>
            <p>{a.body}</p>
            {a.href && (
              <a href={a.href} {...ext}>
                See the code <span aria-hidden="true">↗</span>
              </a>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

/* ---------- Experience: a horizontal reel, pinned while you scroll ---------- */

export function Experience() {
  const ref = useRef<HTMLElement>(null);
  // Phone: the track is a swipeable carousel. Its progress bar follows the scroll, and cards grow as they reach the centre.
  useEffect(() => {
    const track = ref.current?.querySelector<HTMLElement>(".exp-track");
    const bar = ref.current?.querySelector<HTMLElement>(".exp-mbar span");
    if (!track || !bar) return;
    const phone = window.matchMedia("(max-width: 899px), (orientation: portrait)");
    let frame = 0;
    const paint = () => {
      frame = 0;
      const items = Array.from(track.children) as HTMLElement[];
      if (!phone.matches) {
        items.forEach((el) => {
          el.style.transform = "";
          el.style.opacity = "";
        });
        return;
      }
      const max = track.scrollWidth - track.clientWidth;
      bar.style.transform = `scaleX(${max > 0 ? track.scrollLeft / max : 0})`;
      if (reduced()) return;
      const mid = track.getBoundingClientRect().left + track.clientWidth / 2;
      for (const el of items) {
        const r = el.getBoundingClientRect();
        const d = Math.min(Math.abs(r.left + r.width / 2 - mid) / track.clientWidth, 1);
        el.style.transform = `scale(${1 - d * 0.06})`;
        el.style.opacity = String(1 - d * 0.4);
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    paint();
    return () => {
      track.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  useLayoutEffect(() => {
    if (reduced()) return;
    const mm = gsap.matchMedia();
    // Pin and scroll sideways only on wide landscape screens; portrait screens get the swipe carousel.
    mm.add("(min-width: 900px) and (orientation: landscape)", () => {
      const track = ref.current!.querySelector(".exp-track") as HTMLElement;
      const dist = () => track.scrollWidth - window.innerWidth;
      const t = gsap.to(track, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top top", end: () => `+=${dist()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true },
      });
      gsap.to(".exp-progress span", { scaleX: 1, ease: "none", scrollTrigger: { trigger: ref.current, start: "top top", end: () => `+=${dist()}`, scrub: true } });
      return () => t.kill();
    });
    return () => mm.revert();
  }, []);
  const jobs = experienceData.experience;
  return (
    <section className="exp" id="experience" ref={ref} aria-labelledby="h-exp">
      <div className="exp-track">
        <div className="exp-intro">
          <h2 id="h-exp">Seven years, four teams</h2>
          <p>From tax and debt-collection software to enterprise AI assistants, and now my own studio. Keep scrolling.</p>
          <div className="exp-progress" aria-hidden="true">
            <span />
          </div>
        </div>
        {jobs.map((j) => (
          <article className="exp-card" key={j.company + j.period}>
            <p className="exp-when">{j.period.replace(" - ", " to ")}</p>
            <h3 style={{ "--n": Math.max(j.company.length, 8) } as React.CSSProperties}>{j.company}</h3>
            <p className="exp-role">{j.role}</p>
            <ul>
              {j.responsibilities.slice(0, 5).map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </article>
        ))}
        <article className="exp-card exp-card-own">
          <p className="exp-when">On my own time</p>
          <h3>Open source</h3>
          <ul>
            {openRecord.map((r) => (
              <li key={r.period}>
                <a href={r.href} {...ext}>
                  {r.period}, {r.title}
                </a>
                . {r.body}
              </li>
            ))}
          </ul>
        </article>
        <article className="exp-card">
          <p className="exp-when">Education</p>
          <h3>Engineering, Chennai</h3>
          <ul>
            {educationData.education.map((e) => (
              <li key={e.degree}>
                {e.degree}, {e.institution}, {e.year.replace(" - ", " to ")}
              </li>
            ))}
          </ul>
        </article>
      </div>
      <div className="exp-mbar" aria-hidden="true">
        <span />
      </div>
    </section>
  );
}

/* ---------- Toolkit ---------- */

export function Toolkit() {
  const skills = Object.entries(skillsData) as [string, string[]][];
  return (
    <section className="toolkit" aria-labelledby="h-tools">
      <h2 id="h-tools" className="sr-only">
        Tools and reusable code
      </h2>
      <Rule label="Tools" note="What I build with" />
      <Marquee items={skills.flatMap(([, v]) => v).slice(0, 18)} tone="outline" label="Tools I use" />
      <Marquee items={skills.flatMap(([, v]) => v).slice(18)} tone="black" reverse label="More tools I use" />
      <div className="repos">
        <h3>Code I reuse on client work</h3>
        <ul>
          {toolkit.map((t) => (
            <li key={t.name}>
              <a href={t.href} {...ext} data-cursor="GitHub">
                <span className="repo-name">{t.name}</span>
                <span className="repo-what">{t.what}</span>
                <span className="repo-kind">{t.kind}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Arka Labs ---------- */

export function Studio() {
  const ref = useRef<HTMLElement>(null);
  const [openSvc, setOpenSvc] = useState(0);
  useSectionReveal(ref);
  useLayoutEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".studio-big", { xPercent: 8 }, { xPercent: -18, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true } });
      gsap.from(".eng", { y: 80, opacity: 0, stagger: 0.12, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".engs", start: "top 80%" } });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <section className="studio" id="studio" ref={ref} aria-labelledby="h-studio">
      <div className="sect-bg" aria-hidden="true" />
      <p className="studio-big" aria-hidden="true">
        ARKA LABS ARKA LABS
      </p>
      <Rule label="Arka Labs" note="Hire me directly" />
      <div className="studio-head">
        <h2 id="h-studio">Hire me through Arka Labs</h2>
        <p>
          {person.studio} is my registered studio in {person.city}, on the Udyam register since {person.registered}. You work with me directly, from the
          first call to the last deploy. Right now I'm {person.availability.charAt(0).toLowerCase() + person.availability.slice(1)}.
        </p>
      </div>

      <div className="svc">
        {services.map((s, i) => (
          <div className={`svc-row${openSvc === i ? " is-open" : ""}`} key={s.title}>
            <h3>
              <button type="button" aria-expanded={openSvc === i} onClick={() => setOpenSvc(openSvc === i ? -1 : i)}>
                <span>{s.title}</span>
                <i aria-hidden="true" />
              </button>
            </h3>
            <div className="svc-body">
              <div>
                <p>{s.body}</p>
                <p className="svc-get">You get {s.deliverables.join(", ")}.</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <h3 className="studio-sub">Ways to work together</h3>
      <div className="engs">
        {engagements.map((e) => (
          <article className="eng" key={e.title} tabIndex={0}>
            <p className="eng-price">{e.price}</p>
            <h4>{e.title}</h4>
            <p>{e.body}</p>
            <ul>
              {e.terms.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <h3 className="studio-sub">How I work</h3>
      <div className="principles">
        {principles.map((p) => (
          <div key={p.title}>
            <h4>{p.title}</h4>
            <p>{p.body}</p>
          </div>
        ))}
      </div>

      <h3 className="studio-sub">Records you can check</h3>
      <div className="records">
        {references.map((r) => (
          <div key={r.title}>
            <h4>{r.title}</h4>
            <p>{r.body}</p>
          </div>
        ))}
      </div>
      <dl className="facts">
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

/* ---------- Contact ---------- */

type Fields = { name: string; email: string; need: string; budget: string; message: string };
type Errors = Partial<Record<keyof Fields, string>>;

export function Contact() {
  const ref = useRef<HTMLElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const [f, setF] = useState<Fields>({ name: "", email: "", need: needs[0], budget: budgets[3], message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [opened, setOpened] = useState(false);

  useEffect(() => (btn.current ? magnetic(btn.current, 0.4) : undefined), []);
  useLayoutEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      gsap.from(".cta-big .ch", { yPercent: 110, stagger: 0.025, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".cta-big", start: "top 80%" } });
    }, ref);
    return () => ctx.revert();
  }, []);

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
    <section className="contact" id="contact" ref={ref} aria-labelledby="h-contact">
      <Rule label="Contact" note={`Reply within ${person.reply}`} />
      <h2 id="h-contact" className="cta-big" aria-label="Let's build it">
        {["Let's", "build it."].map((line) => (
          <span className="cta-line" key={line} aria-hidden="true">
            {line.split("").map((c, i) => (
              <span className="ch-wrap" key={i}>
                <span className="ch">{c === " " ? " " : c}</span>
              </span>
            ))}
          </span>
        ))}
      </h2>
      <div className="contact-grid">
        <div className="contact-side">
          <p>
            Tell me what you're building, or about the role. I'll tell you honestly whether I'm the right person, and I reply within {person.reply}.
          </p>
          <a className="big-link" href={`mailto:${person.email}`}>
            {person.email}
          </a>
          <a className="big-link" href={`https://wa.me/${person.whatsapp}`} {...ext}>
            WhatsApp {person.phone}
          </a>
          <p className="socials">
            <a href={person.github} {...ext}>
              GitHub
            </a>
            <a href={person.gitlab} {...ext}>
              GitLab
            </a>
          </p>
        </div>
        <form className="form" onSubmit={onSubmit} noValidate>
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
          <label htmlFor="f-message" className="full">
            The work, in your words
            <textarea {...field("message")} value={f.message} onChange={(e) => set("message", e.target.value)} rows={4} />
            {errors.message && (
              <span className="error" id="e-message">
                {errors.message}
              </span>
            )}
          </label>
          <div className="form-foot full">
            <button type="submit" ref={btn} data-cursor="Send">
              <span>Write the email</span>
            </button>
            <p role="status">
              {opened ? "Your email app should now be open with the message filled in. Press send there." : "This opens your own email app. Nothing is stored here."}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}

/* ---------- Footer: the name fills with yellow as you reach the end ---------- */

export function Footer() {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".foot-name", { backgroundSize: "0% 100%" }, { backgroundSize: "100% 100%", ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom bottom", scrub: true } });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <footer className="foot" ref={ref}>
      <div className="foot-row">
        <p>
          {person.name}, {person.studio}, {person.city}. Udyam {person.udyam}.
        </p>
        <p>Clients include {clients.map((c) => c.label).join(", ")}.</p>
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            scrollToId("top");
          }}
        >
          Back to top <span aria-hidden="true">↑</span>
        </a>
      </div>
      <p className="foot-name" aria-hidden="true">
        RAVIKIRAN
      </p>
    </footer>
  );
}
