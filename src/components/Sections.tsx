import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import experienceData from "../data/experience.json";
import skillsData from "../data/skills.json";
import educationData from "../data/education.json";
import { about, aiPatterns, budgets, engagements, hero, needs, now, offerings, person, principles, timelines } from "../content";
import { clients, openRecord, projects, references, studioFacts, type Project } from "../work";
import { casePath, caseStudies } from "../seo";
import { serviceFor, servicePath } from "../services";
import { finePointer, getLenis, gsap, holdPage, lockPage, magnetic, reduced, ScrollTrigger, scrollToId } from "../motion";
import { ParticleName } from "./ParticleName";
import { SunMark } from "./Chrome";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

/* False in the build-time render and during hydration, true once the page is live in the browser.
   Portals into document.body wait for it, because the prerendered HTML has nothing to match them. */
const noop = () => () => {};
function useClient() {
  return useSyncExternalStore(noop, () => true, () => false);
}

/* Phones and small tablets get their own patterns: folds instead of long lists, and a step-by-step brief. */
const PHONE = "(max-width: 899px)";
function useMedia(q: string) {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(q);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(q).matches,
    // The build-time render uses the desktop layout; phones switch on first render in the browser.
    () => false,
  );
}

/* A heading that opens its body on phones, and a plain heading with its body on larger screens. */
function Fold({ title, children, phone, open, onToggle, level = 4, extra, href }: { title: string; children: ReactNode; phone: boolean; open: boolean; onToggle: () => void; level?: 3 | 4; extra?: ReactNode; href?: string }) {
  const H = level === 3 ? "h3" : "h4";
  if (!phone)
    return (
      <>
        <H>{href ? <a href={href}>{title}</a> : title}</H>
        {children}
      </>
    );
  return (
    <>
      <H className="fold-h">
        <button type="button" className="fold-btn" aria-expanded={open} onClick={onToggle}>
          <span className="fold-title">
            {title}
            {extra}
          </span>
          <i aria-hidden="true" />
        </button>
      </H>
      <div className={`fold-body${open ? " is-open" : ""}`} inert={!open}>
        <div>{children}</div>
      </div>
    </>
  );
}

/* Projects with a real screenshot. The rest get a typographic poster. */
const shots: Record<string, string> = { rquest: "work/rquest.webp" };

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

const TABBABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function tabbables(root: HTMLElement) {
  return [...root.querySelectorAll<HTMLElement>(TABBABLE)].filter(
    (el) => el.tabIndex >= 0 && !el.closest("[inert]") && el.getClientRects().length > 0,
  );
}

function trapTab(root: HTMLElement, e: KeyboardEvent) {
  if (e.key !== "Tab") return;
  const nodes = tabbables(root);
  if (nodes.length === 0) {
    e.preventDefault();
    return;
  }
  const first = nodes[0];
  const last = nodes[nodes.length - 1];
  const active = document.activeElement;
  const inside = active instanceof HTMLElement && root.contains(active);
  if (e.shiftKey && (active === first || !inside)) {
    e.preventDefault();
    last.focus({ preventScroll: true });
  } else if (!e.shiftKey && (active === last || !inside)) {
    e.preventDefault();
    first.focus({ preventScroll: true });
  }
}

function focusOpener(opener: HTMLElement | null) {
  const el = opener?.isConnected ? opener : document.getElementById("work");
  el?.focus({ preventScroll: true });
}

/* Full-size view of a project visual. Escape or a tap outside closes it. Sits above the case-study panel. */
function Lightbox({ p, i, onClose, restore }: { p: Project; i: number; onClose: () => void; restore: HTMLElement | null }) {
  const root = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const closing = useRef(false);
  const beginClose = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    onClose();
  }, [onClose]);
  useLayoutEffect(() => {
    closeBtn.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    const releaseLock = lockPage();
    const releaseHold = holdPage();
    return () => {
      releaseHold();
      releaseLock();
      if (!closing.current) return;
      closing.current = false;
      focusOpener(restore);
    };
  }, [restore]);
  useEffect(() => {
    const box = root.current;
    // Capture phase, so Escape closes this view and not the case-study panel beneath it.
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        beginClose();
        return;
      }
      if (box) trapTab(box, e);
    };
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, [beginClose]);
  return createPortal(
    <div
      className="lightbox"
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={`${p.title}, full size`}
      onClick={(e) => {
        if (e.target === e.currentTarget) beginClose();
      }}
    >
      <button type="button" className="lb-close" ref={closeBtn} onClick={beginClose}>
        Close <span aria-hidden="true">✕</span>
      </button>
      <div className="lb-body">
        <Poster p={p} i={i} />
      </div>
    </div>,
    document.body,
  );
}

/* ---------- Hero ---------- */

export function Hero() {
  return (
    <section className="hero" id="top" tabIndex={-1} aria-labelledby="h-name">
      <h1 id="h-name" className="sr-only">
        {person.name}, full-stack and AI engineer in {person.city}
      </h1>
      <div className="hero-name">
        <ParticleName />
        <span className="name-fallback" aria-hidden="true">
          RAVI
          <br />
          KIRAN
        </span>
      </div>
      <div className="hero-foot">
        <div className="hero-offer">
          <p className="hero-line">{hero.offer}</p>
          <p className="hero-engagement">{hero.engagement}</p>
        </div>
        <div className="hero-actions">
          <a className="hero-action hero-action-primary" href="#contact">Discuss a project</a>
          <a className="hero-action" href="#work">See selected work</a>
        </div>
      </div>
    </section>
  );
}

/* ---------- Marquee ---------- */

export function Marquee({ items, tone = "yellow", reverse = false, label }: { items: string[]; tone?: "yellow" | "black" | "outline"; reverse?: boolean; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (reduced()) return;
    const el = ref.current;
    if (!el) return;
    const track = el.querySelector(".mq-track") as HTMLElement | null;
    if (!track) return;
    const tween = gsap.fromTo(track, { xPercent: reverse ? -50 : 0 }, { xPercent: reverse ? 0 : -50, duration: 40, ease: "none", repeat: -1, paused: true });
    let onScreen = false;
    const apply = () => tween.paused(document.hidden || !onScreen);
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
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      apply();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", apply);
    return () => {
      tween.kill();
      st.kill();
      io.disconnect();
      document.removeEventListener("visibilitychange", apply);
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

/* ---------- Statement ---------- */

export function Statement() {
  return (
    <section className="statement" id="about" aria-labelledby="h-about">
      <div className="statement-lead">
        <h2 id="h-about">How I work</h2>
        <p>{about.approach}</p>
      </div>
      <div className="statement-detail">
        <p>{about.background}</p>
        <p>{about.ai}</p>
        <p className="statement-now">{now.text}</p>
      </div>
    </section>
  );
}

/* ---------- Numbers that count up ---------- */

const stats = [
  { v: 7, suffix: "+", label: "years shipping production software, since 2019" },
  { v: 13, suffix: "", label: "products built or co-built, listed below" },
  { v: clients.length, suffix: "", label: "client brands, from CaratLane to Chennai Super Kings" },
  { v: 4, suffix: "", label: "product teams, the latest one my own studio" },
];

export function Stats() {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      if (reduced()) return;
      gsap.utils.toArray<HTMLElement>(".stat-num").forEach((el) => {
        const end = Number(el.dataset.v);
        const fmt = (n: number) => Math.round(n).toLocaleString("en-IN");
        const o = { n: 0 };
        el.textContent = fmt(0);
        gsap.to(o, {
          n: end,
          duration: 2,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
          onUpdate: () => (el.textContent = fmt(o.n)),
        });
      });
      gsap.from(".stat", { y: 60, opacity: 0, stagger: 0.12, duration: 1, ease: "power3.out", scrollTrigger: { trigger: root, start: "top 80%" } });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section className="stats" ref={ref} aria-label="In numbers">
      {stats.map((s) => (
        <div className="stat" key={s.label}>
          <p className="stat-big">
            <span className="stat-num" data-v={s.v}>
              {s.v.toLocaleString("en-IN")}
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
  if (shots[p.id])
    return (
      <img
        src={shots[p.id]}
        srcSet={`${shots[p.id].replace(".webp", "-720.webp")} 720w, ${shots[p.id]} 1440w`}
        sizes="(max-width: 899px) 100vw, 50vw"
        alt=""
        width={1440}
        height={900}
        loading="lazy"
        decoding="async"
      />
    );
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
  const [opener, setOpener] = useState<HTMLElement | null>(null);
  const [zoomed, setZoomed] = useState<{ p: Project; i: number; opener: HTMLElement } | null>(null);
  const phone = useMedia(PHONE);
  const client = useClient();
  const closeDrawer = useCallback(() => setOpen(null), []);
  const closeZoomed = useCallback(() => setZoomed(null), []);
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
    setOpener(e.currentTarget);
    setOpen(p);
  };

  return (
    <section className="work" id="work" tabIndex={-1} ref={ref} aria-labelledby="h-work">
      <div className="sect-bg" aria-hidden="true" />
      <Rule label="Work" note="Client and open-source" />
      <header className="work-head">
        <h2 id="h-work" className="work-title" aria-label="Selected work">
          {"Selected work".split(" ").map((word, w) => (
            <span key={w} className="word">
              {word.split("").map((c, i) => (
                <span key={i} className="ch-wrap" aria-hidden="true">
                  <span className="ch">{c}</span>
                </span>
              ))}
            </span>
          ))}
        </h2>
        <p>
          Three highlights, then all {projects.length} projects.
        </p>
      </header>
      <ul className="work-featured" role="list">
        {projects.map((p) => {
          if (!p.featured) return null;
          const link = p.links?.find((l) => l.featured);
          return (
            <li className="work-feature" key={p.id}>
              <h3>{p.featured.name}</h3>
              <p className="work-feature-role">{p.role}</p>
              <p>{p.featured.deliverable}</p>
              <div className="work-feature-actions">
                <button type="button" onClick={(e) => show(p, e)} aria-haspopup="dialog">
                  {p.featured.name} case study
                </button>
                {link && (
                  <a href={link.href} {...ext}>
                    {link.label} <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <ol className="rows" onPointerLeave={() => setHover(null)}>
        {projects.map((p, i) => (
          <li key={p.id} className={`row${hover === i ? " is-on" : ""}`} onPointerEnter={() => setHover(i)}>
            <button type="button" className="row-btn" data-cursor="Open" onClick={(e) => show(p, e)} aria-haspopup="dialog">
              <span className="row-year">{p.year}</span>
              <span className="row-title">{p.title}</span>
              <span className="row-meta">{p.role}</span>
              <span className="row-stack">{p.stack.slice(0, 4).join(", ")}</span>
              <span className="row-arrow" aria-hidden="true">
                ↗
              </span>
            </button>
            {phone && shots[p.id] && (
              <button
                type="button"
                className="row-poster"
                onClick={(e) => setZoomed({ p, i, opener: e.currentTarget })}
                aria-label={`View ${p.title} full size`}
              >
                <Poster p={p} i={i} />
              </button>
            )}
          </li>
        ))}
      </ol>
      {client && createPortal(<div className="preview" ref={preview} aria-hidden="true">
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
      {zoomed && <Lightbox p={zoomed.p} i={zoomed.i} restore={zoomed.opener} onClose={closeZoomed} />}
      <Drawer p={open} restore={opener} onClose={closeDrawer} />
    </section>
  );
}

function Drawer({ p, onClose, restore }: { p: Project | null; onClose: () => void; restore: HTMLElement | null }) {
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const closing = useRef(false);
  const [shown, setShown] = useState<Project | null>(null);
  const [zoom, setZoom] = useState<HTMLElement | null>(null);
  const closeZoom = useCallback(() => setZoom(null), []);
  // Keep the last project on screen while the panel animates out.
  if (p && p !== shown) setShown(p);
  const alive = shown !== null;

  useEffect(() => {
    if (!alive) return;
    const releaseLock = lockPage();
    const releaseHold = holdPage();
    return () => {
      const shouldRestore = closing.current;
      releaseHold();
      releaseLock();
      if (!shouldRestore) return;
      closing.current = false;
      focusOpener(restore);
    };
  }, [alive, restore]);

  useLayoutEffect(() => {
    const panelEl = panel.current;
    if (!shown || !panelEl) return;
    let stale = false;
    if (p) {
      closing.current = false;
      closeBtn.current?.focus({ preventScroll: true });
      if (!reduced()) {
        gsap.fromTo(".drawer-scrim", { opacity: 0 }, { opacity: 1, duration: 0.4 });
        gsap.fromTo(panelEl, { xPercent: 100 }, { xPercent: 0, duration: 0.8, ease: "expo.out" });
        gsap.from(".drawer-body > *", { y: 40, opacity: 0, stagger: 0.05, duration: 0.7, ease: "power3.out", delay: 0.2 });
      }
    } else {
      closing.current = true;
      const done = () => {
        if (stale) return;
        setShown(null);
      };
      if (reduced()) done();
      else {
        gsap.to(".drawer-scrim", { opacity: 0, duration: 0.4 });
        gsap.to(panelEl, { xPercent: 100, duration: 0.6, ease: "expo.in", onComplete: done });
      }
    }
    return () => {
      stale = true;
      gsap.killTweensOf(panelEl);
      gsap.killTweensOf(".drawer-scrim");
      gsap.killTweensOf(".drawer-body > *");
    };
  }, [p, shown]);

  useEffect(() => {
    if (!p || zoom) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (panel.current) trapTab(panel.current, e);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [p, zoom, onClose]);

  if (!shown) return null;
  const d = shown;
  const i = projects.indexOf(d);
  return createPortal(
    <div className="drawer" role="dialog" aria-modal="true" aria-labelledby="d-title">
      <div className="drawer-scrim" onClick={onClose} inert={!p || zoom !== null} />
      {zoom && <Lightbox p={d} i={i} restore={zoom} onClose={closeZoom} />}
      <div className="drawer-panel" ref={panel} data-lenis-prevent inert={!p || zoom !== null}>
        <button type="button" className="drawer-close" ref={closeBtn} onClick={onClose} data-cursor="Close">
          Close <span aria-hidden="true">✕</span>
        </button>
        <div className="drawer-body">
          <p className="d-meta">
            {d.year}, {d.context}
          </p>
          <h3 id="d-title">{d.title}</h3>
          <p className="d-role">{d.role}</p>
          <button
            type="button"
            className="d-visual"
            onClick={(e) => setZoom(e.currentTarget)}
            aria-label={`View ${d.title} full size`}
          >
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
          {(d.links || caseStudies.includes(d)) && (
            <p className="d-links">
              {caseStudies.includes(d) && <a href={casePath(d).slice(1)}>Open the case study page</a>}
              {d.links?.map((l) => (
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
      <Rule label="Approach" note="Three patterns" />
      <div className="ai-intro">
        <h2 id="h-ai">How I build the AI parts</h2>
        <p>I treat model output like user input: it is checked against a schema or real data before it is stored or shown.</p>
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

/* ---------- Experience: a vertical timeline. A yellow line draws down as you read. ---------- */

export function Experience() {
  const ref = useRef<HTMLElement>(null);
  const phone = useMedia(PHONE);
  const [more, setMore] = useState<Record<string, boolean>>({});
  useLayoutEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".tl-fill", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".tl", start: "top 60%", end: "bottom 60%", scrub: 0.4 } });
      gsap.utils.toArray<HTMLElement>(".tl-item").forEach((el) => {
        ScrollTrigger.create({ trigger: el, start: "top 60%", end: "bottom 60%", toggleClass: { targets: el, className: "is-on" } });
      });
    }, ref);
    return () => ctx.revert();
  }, []);
  const jobs = experienceData.experience;
  return (
    <section className="exp" id="experience" tabIndex={-1} ref={ref} aria-labelledby="h-exp">
      <Rule label="Experience" note="2019 to now" />
      <div className="exp-grid">
        <div className="exp-intro">
          <h2 id="h-exp">Seven years, four teams</h2>
          <p>From tax and debt-collection software to enterprise AI assistants, and now my own studio.</p>
          <p className="exp-count">
            <strong>{jobs.length}</strong> roles, <strong>{projects.length}</strong> products, <strong>{clients.length}</strong> client brands
          </p>
        </div>
        <ol className="tl">
          <span className="tl-line" aria-hidden="true">
            <span className="tl-fill" />
          </span>
          {jobs.map((j) => (
            <li className="tl-item" key={j.company + j.period}>
              <p className="tl-when">{j.period.replace(" - ", " to ")}</p>
              <div className="tl-body">
                <h3>{j.company}</h3>
                <p className="tl-role">{j.role}</p>
                <ul>
                  {(phone && !more[j.company] && j.responsibilities.length > 4 ? j.responsibilities.slice(0, 3) : j.responsibilities).map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
                {phone && j.responsibilities.length > 4 && (
                  <button
                    type="button"
                    className="tl-more"
                    aria-expanded={Boolean(more[j.company])}
                    onClick={() => {
                      setMore((m) => ({ ...m, [j.company]: !m[j.company] }));
                      requestAnimationFrame(() => ScrollTrigger.refresh());
                    }}
                  >
                    {more[j.company] ? "Show less" : `Show ${j.responsibilities.length - 3} more`}
                  </button>
                )}
              </div>
            </li>
          ))}
          <li className="tl-item tl-own">
            <p className="tl-when">On my own time</p>
            <div className="tl-body">
              <h3>Open source</h3>
              <ul>
                {openRecord.map((r) => (
                  <li key={r.period}>
                    <a href={r.href} {...ext}>
                      {r.title}, {r.period}
                    </a>
                    . {r.body}
                  </li>
                ))}
              </ul>
            </div>
          </li>
          <li className="tl-item">
            <p className="tl-when">2015 to 2019</p>
            <div className="tl-body">
              <h3>Engineering, Chennai</h3>
              <ul>
                {educationData.education.map((e) => (
                  <li key={e.degree}>
                    {e.degree}, {e.institution}
                  </li>
                ))}
              </ul>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
}

/* ---------- Services: what clients hire for, with proof where it exists ---------- */

function pickNeed(need: string) {
  window.dispatchEvent(new CustomEvent("pick-need", { detail: need }));
}

export function Services() {
  const phone = useMedia(PHONE);
  const [open, setOpen] = useState(0);
  const skills = Object.values(skillsData as Record<string, string[]>).flat();
  return (
    <section className="services" id="services" tabIndex={-1} aria-labelledby="h-services">
      <Rule label="Services" note={`${offerings.length} ways to hire me`} />
      <div className="services-head">
        <h2 id="h-services">What I build for clients</h2>
        <p>
          SaaS products, marketplaces, APIs and AI integrations first, then automation and audits. Where I have shipped the work before, the card names the project.
        </p>
      </div>
      <ul className="offers">
        {offerings.map((o, i) => {
          const page = serviceFor(o.title);
          const href = page ? servicePath(page).slice(1) : undefined;
          return (
          <li className={`offer${phone && open === i ? " is-open" : ""}`} key={o.title}>
            <Fold title={o.title} level={3} phone={phone} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)} extra={phone ? <span className="offer-sub">{o.stack}</span> : undefined} href={href}>
              <p className="offer-body">{o.body}</p>
              {phone && href && (
                <a className="offer-more" href={href}>
                  Read more: {o.title}
                </a>
              )}
              {!phone && <p className="offer-stack">{o.stack}</p>}
              <div className="offer-foot">
                {o.proof ? (
                  o.proof.href ? (
                    <a className="offer-proof" href={o.proof.href} {...ext}>
                      {o.proof.label} <span aria-hidden="true">↗</span>
                    </a>
                  ) : (
                    <p className="offer-proof">{o.proof.label}</p>
                  )
                ) : (
                  <span />
                )}
                <button type="button" className="offer-ask" onClick={() => pickNeed(o.need)}>
                  Ask about this<span className="sr-only">: {o.title}</span>
                </button>
              </div>
            </Fold>
          </li>
          );
        }
        )}
      </ul>
      <Marquee items={skills.slice(0, 15)} tone="outline" label="Tools I use" />
      <Marquee items={skills.slice(15)} tone="black" reverse label="More tools I use" />
    </section>
  );
}

/* ---------- Arka Labs ---------- */

export function Studio() {
  const ref = useRef<HTMLElement>(null);
  const phone = useMedia(PHONE);
  const [openP, setOpenP] = useState(-1);
  const [openR, setOpenR] = useState(-1);
  useSectionReveal(ref);
  useLayoutEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      if (!window.matchMedia(PHONE).matches) gsap.fromTo(".studio-big", { xPercent: 8 }, { xPercent: -18, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true } });
      gsap.from(".eng", { y: 80, opacity: 0, stagger: 0.12, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".engs", start: "top 80%" } });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <section className="studio" id="studio" tabIndex={-1} ref={ref} aria-labelledby="h-studio">
      <div className="sect-bg" aria-hidden="true" />
      <p className="studio-big" aria-hidden="true">
        ARKA LABS<span className="sb-2"> ARKA LABS</span>
      </p>
      <Rule label="Arka Labs" note="Hire me directly" />
      <div className="studio-head">
        <h2 id="h-studio">Hire me through Arka Labs</h2>
        <p>
          {person.studio} is my registered studio in {person.city}, on the Udyam register since {person.registered}. You work with me directly, from the
          first call to the last deploy. Right now I'm {person.availability.charAt(0).toLowerCase() + person.availability.slice(1)}.
        </p>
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
        {principles.map((p, i) => (
          <div key={p.title}>
            <Fold title={p.title} phone={phone} open={openP === i} onToggle={() => setOpenP(openP === i ? -1 : i)}>
              <p>{p.body}</p>
            </Fold>
          </div>
        ))}
      </div>

      <h3 className="studio-sub">Records you can check</h3>
      <div className="records">
        {references.map((r, i) => (
          <div key={r.title}>
            <Fold title={r.title} phone={phone} open={openR === i} onToggle={() => setOpenR(openR === i ? -1 : i)}>
              <p>{r.body}</p>
            </Fold>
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

type Fields = { need: string; budget: string; when: string; name: string; email: string; company: string; message: string };
type Errors = Partial<Record<keyof Fields, string>>;

/* The rupee sign sits in Archivo's latin-ext file (86 KB). Drawing it in the system font keeps that file from loading at all. */
function rupee(text: string) {
  const at = text.indexOf("₹");
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <span className="rs">₹</span>
      {text.slice(at + 1)}
    </>
  );
}

function Chips({ name, legend, options, value, onPick }: { name: string; legend: string; options: string[]; value: string; onPick: (v: string) => void }) {
  return (
    <fieldset className="chips full">
      <legend>{legend}</legend>
      <div>
        {options.map((o) => (
          <label key={o} className={value === o ? "is-on" : undefined}>
            <input type="radio" name={name} value={o} checked={value === o} onChange={() => onPick(o)} />
            <span>{rupee(o)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const STEPS = 6;

export function Contact() {
  const ref = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const wizard = useRef<HTMLFormElement>(null);
  const fallbackRef = useRef<HTMLTextAreaElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const phone = useMedia(PHONE);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [sheetWanted, setSheet] = useState(false);
  const sheet = sheetWanted && phone;
  const opener = useRef<HTMLButtonElement>(null);
  const [f, setF] = useState<Fields>({ need: needs[0], budget: budgets[3], when: timelines[1], name: "", email: "", company: "", message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState<"" | "sending" | "sent" | "failed" | "email" | "whatsapp">("");
  const [sendError, setSendError] = useState("");
  const [trap, setTrap] = useState("");
  const warmed = useRef(false);
  const [copied, setCopied] = useState(false);
  const [copyResult, setCopyResult] = useState<{ status: "copied" | "fallback" } | null>(null);
  const copyRequest = useRef(0);

  useEffect(() => (btn.current && !phone ? magnetic(btn.current, 0.4) : undefined), [phone]);
  useEffect(() => {
    // A service card's "Ask about this" preselects what the visitor needs; on a phone the brief moves on to the budget.
    const onPick = (e: Event) => {
      copyRequest.current++;
      setCopyResult(null);
      setSent("");
      setF((x) => ({ ...x, need: (e as CustomEvent<string>).detail }));
      setDir(1);
      if (phone) {
        setStep((st) => (st === 0 ? 1 : st));
        setSheet(true);
      } else {
        headingRef.current?.focus({ preventScroll: true });
        scrollToId("contact");
      }
    };
    window.addEventListener("pick-need", onPick);
    return () => window.removeEventListener("pick-need", onPick);
  }, [phone]);
  useLayoutEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      gsap.from(".cta-big .ch", { yPercent: 110, stagger: 0.025, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".cta-big", start: "top 80%" } });
    }, ref);
    return () => ctx.revert();
  }, []);

  // The full-screen brief: the page behind it stops scrolling, Escape closes it, and focus goes to each new question.
  useEffect(() => {
    if (!sheet) return;
    warm();
    const lenis = getLenis();
    lenis?.stop();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSheet(false);
    };
    window.addEventListener("keydown", onKey);
    const back = opener.current;
    return () => {
      lenis?.start();
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      back?.focus({ preventScroll: true });
    };
  }, [sheet]);
  useEffect(() => {
    if (!sheet) return;
    wizard.current?.querySelector<HTMLElement>(".wz-q")?.focus({ preventScroll: true });
    wizard.current?.querySelector(".wz-step")?.scrollTo(0, 0);
  }, [step, sheet]);

  useEffect(() => {
    if (sent === "sent") doneRef.current?.focus({ preventScroll: true });
  }, [sent]);
  useLayoutEffect(() => {
    if (copyResult?.status !== "fallback") return;
    fallbackRef.current?.focus();
    fallbackRef.current?.select();
  }, [copyResult]);

  function clearCopy() {
    copyRequest.current++;
    setCopyResult(null);
  }

  function go(to: number) {
    if (step === STEPS - 1) {
      clearCopy();
      setSent("");
    }
    setDir(to > step ? 1 : -1);
    setStep(Math.max(0, Math.min(STEPS - 1, to)));
  }

  function set<K extends keyof Fields>(k: K, v: Fields[K]) {
    setF((x) => ({ ...x, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
    setSent("");
    clearCopy();
  }

  function check(keys: ("name" | "email" | "message")[] = ["name", "email", "message"]) {
    const next: Errors = {};
    if (keys.includes("name") && f.name.trim().length < 2) next.name = "Add your name.";
    if (keys.includes("email") && !/^\S+@\S+\.\S+$/.test(f.email.trim())) next.email = "Add an email address I can reply to.";
    if (keys.includes("message") && f.message.trim().length < 20) next.message = "Add a sentence or two about the work (20 characters or more).";
    setErrors(next);
    const first = keys.find((k) => next[k]);
    if (first) document.getElementById(`f-${first}`)?.focus();
    return !first;
  }

  const brief = () => {
    const head = [`Name: ${f.name.trim()}`, `Email: ${f.email.trim()}`, f.company.trim() && `Company or link: ${f.company.trim()}`, `Looking for: ${f.need}`, `Budget: ${f.budget}`, `Start: ${f.when}`];
    return `${head.filter(Boolean).join("\n")}\n\n${f.message.trim()}`;
  };

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (phone && step < STEPS - 1) {
      next();
      return;
    }
    if (sent === "sending" || !check()) return;
    clearCopy();
    void sendBrief();
  }

  // Wakes the server before the visitor reaches Send, so a sleeping instance is ready in time.
  function warm() {
    if (warmed.current) return;
    warmed.current = true;
    fetch("/api/health", { cache: "no-store" }).catch(() => {});
  }

  async function sendBrief() {
    setSent("sending");
    setSendError("");
    try {
      const r = await fetch("/api/brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, name: f.name.trim(), email: f.email.trim(), company: f.company.trim(), message: f.message.trim(), website: trap, page: window.location.pathname }),
        signal: AbortSignal.timeout(90_000),
      });
      const data = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!r.ok || !data.ok) {
        setSendError(data.error ?? "");
        setSent("failed");
        return;
      }
      setSent("sent");
    } catch {
      setSent("failed");
    }
  }

  function onEmail() {
    if (!check()) return;
    clearCopy();
    setSent("email");
    window.location.href = `mailto:${person.email}?subject=${encodeURIComponent(`${f.need}: ${f.name.trim()}`)}&body=${encodeURIComponent(brief())}`;
  }

  function startOver() {
    setF((x) => ({ ...x, message: "", company: "" }));
    setSent("");
    setSendError("");
    setDir(-1);
    setStep(0);
  }

  function next() {
    if (step === 3 && !check(["name", "email"])) return;
    if (step === 4 && !check(["message"])) return;
    go(step + 1);
  }

  function onWhatsApp() {
    if (!check()) return;
    clearCopy();
    setSent("whatsapp");
    window.open(`https://wa.me/${person.whatsapp}?text=${encodeURIComponent(brief())}`, "_blank", "noopener,noreferrer");
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${person.email}`;
    }
  }

  async function copyBrief() {
    if (!check()) return;
    const request = ++copyRequest.current;
    const text = brief();
    setSent("");
    setCopyResult(null);
    try {
      await navigator.clipboard.writeText(text);
      if (request === copyRequest.current) setCopyResult({ status: "copied" });
    } catch {
      if (request === copyRequest.current) setCopyResult({ status: "fallback" });
    }
  }

  const draftNote = (
    <p className="contact-note">Your brief comes straight to my inbox and I reply to the email you give. Nothing is stored on this site.</p>
  );
  const trapField = (
    <label className="hp" aria-hidden="true">
      Leave this empty
      <input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
    </label>
  );
  const sending = sent === "sending";
  const failActions = sent === "failed" && (
    <div className="send-fallback">
      <button type="button" className={phone ? "wz-secondary" : "send-wa"} onClick={onEmail}>
        Send by email
      </button>
      <button type="button" className={phone ? "wz-secondary" : "send-wa"} onClick={onWhatsApp}>
        {phone ? "WhatsApp" : "Send on WhatsApp"}
      </button>
    </div>
  );
  const done = (
    <div className="brief-done">
      <h3 tabIndex={-1} ref={doneRef}>Brief sent</h3>
      <p>
        Thanks, {f.name.trim().split(" ")[0]}. It's in my inbox now. I'll reply to {f.email.trim()} within {person.reply}.
      </p>
    </div>
  );
  const copyButton = (
    <button type="button" className={phone ? "wz-secondary" : "copy-brief"} onClick={copyBrief}>
      Copy brief
    </button>
  );
  const fallback = copyResult?.status === "fallback" && (
    <div className="brief-fallback">
      <label htmlFor="brief-fallback">Select and copy your brief</label>
      <textarea id="brief-fallback" ref={fallbackRef} readOnly value={brief()} rows={6} />
    </div>
  );
  const status = sending
    ? "Sending your brief…"
    : sent === "sent"
      ? `Brief sent. I'll reply within ${person.reply}.`
      : sent === "failed"
        ? `${sendError || "The brief could not be sent from here."} Send it by email or WhatsApp instead, with your answers filled in.`
        : sent === "email"
    ? "Your email app should now be open with the brief filled in. Press send there."
    : sent === "whatsapp"
      ? "WhatsApp should now be open with the brief filled in. Press send there."
      : copyResult?.status === "copied"
        ? "Brief copied. Paste it into your email or message app."
        : copyResult?.status === "fallback"
          ? "Clipboard is unavailable here. Select and copy the brief manually."
          : "";

  const field = (k: keyof Fields) => ({
    id: `f-${k}`,
    "aria-invalid": Boolean(errors[k]),
    "aria-describedby": errors[k] ? `e-${k}` : undefined,
  });
  const err = (k: keyof Fields) =>
    errors[k] && (
      <span className="error" id={`e-${k}`}>
        {errors[k]}
      </span>
    );


  const choose = (k: "need" | "budget" | "when", v: string) => {
    set(k, v);
    window.setTimeout(() => go(step + 1), reduced() ? 0 : 220);
  };
  const options = (k: "need" | "budget" | "when", list: string[]) => (
    <div className="wz-opts" role="group" aria-labelledby={`wz-q-${step}`}>
      {list.map((o) => (
        <button type="button" key={o} className="wz-opt" aria-pressed={f[k] === o} onClick={() => choose(k, o)}>
          <span>{rupee(o)}</span>
          <i aria-hidden="true" />
        </button>
      ))}
    </div>
  );
  const questions = ["What do you need?", "What's the budget?", "When should it start?", "Who should I reply to?", "Tell me about the work", "Ready to send"];
  const review: [string, string, number][] = [
    ["Looking for", f.need, 0],
    ["Budget", f.budget, 1],
    ["Start", f.when, 2],
    ["Name", f.name.trim(), 3],
    ["Email", f.email.trim(), 3],
    ["Company", f.company.trim() || "Not given", 4],
    ["The work", f.message.trim(), 4],
  ];
  const stepped = (
    <form className="wizard" ref={wizard} onSubmit={onSubmit} noValidate role="dialog" aria-modal="true" aria-label="Project brief">
      <div className="wz-head">
        <p className="wz-brand">
          <SunMark className="wz-sun" />
          Your brief
        </p>
        <button type="button" className="wz-close" onClick={() => setSheet(false)}>
          Close
        </button>
      </div>
      {trapField}
      {sent === "sent" ? (
        <>
          <div className="wz-step">{done}</div>
          <div className="wz-nav is-last">
            <button type="button" className="wz-primary" onClick={() => setSheet(false)}>
              Close
            </button>
            <button type="button" className="wz-back" onClick={startOver}>
              Send another brief
            </button>
          </div>
        </>
      ) : (
        <>
        <div className="wz-top">
          <p>
            Step {step + 1} of {STEPS}
          </p>
          <div className="wz-bar" aria-hidden="true">
            <span style={{ transform: `scaleX(${(step + 1) / STEPS})` }} />
          </div>
        </div>
        <div className="wz-step" key={step} style={{ "--from": `${dir * 28}px` } as React.CSSProperties}>
          <h3 className="wz-q" id={`wz-q-${step}`} tabIndex={-1}>
            {questions[step]}
          </h3>
          {step === 0 && options("need", needs)}
          {step === 1 && options("budget", budgets)}
          {step === 2 && options("when", timelines)}
          {step === 3 && (
            <div className="wz-fields">
              <label htmlFor="f-name">
                Your name
                <input {...field("name")} value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" enterKeyHint="next" />
                {err("name")}
              </label>
              <label htmlFor="f-email">
                Your email
                <input {...field("email")} type="email" inputMode="email" value={f.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" enterKeyHint="next" />
                {err("email")}
              </label>
            </div>
          )}
          {step === 4 && (
            <div className="wz-fields">
              <label htmlFor="f-company">
                <span>
                  Company or website <span className="opt">(optional)</span>
                </span>
                <input id="f-company" value={f.company} onChange={(e) => set("company", e.target.value)} autoComplete="organization" />
              </label>
              <label htmlFor="f-message">
                The work, in your words
                <textarea {...field("message")} value={f.message} onChange={(e) => set("message", e.target.value)} rows={5} placeholder="What it should do, who uses it, and anything already built." />
                {err("message")}
              </label>
            </div>
          )}
          {step === 5 && (
            <>
              <dl className="wz-review">
                {review.map(([k, v, to]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{rupee(v)}</dd>
                    <button type="button" onClick={() => go(to)} aria-label={`Change ${k.toLowerCase()}`}>
                      Change
                    </button>
                  </div>
                ))}
              </dl>
              {draftNote}
              {failActions && <div className="wz-extra">{copyButton}</div>}
              {fallback}
            </>
          )}
        </div>
        <p className="wz-status" role="status">
          {status}
        </p>
        {phone && failActions}
        <div className={`wz-nav${step === STEPS - 1 ? " is-last" : ""}`}>
          {step === STEPS - 1 && (
            <button type="submit" className="wz-primary" disabled={sending} aria-busy={sending}>
              {sending ? "Sending…" : sent === "failed" ? "Try again" : "Send brief"}
            </button>
          )}
          <button type="button" className="wz-back" onClick={() => go(step - 1)} disabled={step === 0 || sending}>
            Back
          </button>
          {step < STEPS - 1 && (
            <button type="submit" className="wz-next">
              Next
            </button>
          )}
        </div>
        </>
      )}
    </form>
  );

  return (
    <section className="contact" id="contact" tabIndex={-1} ref={ref} aria-labelledby="h-contact">
      <Rule label="Contact" note={`Reply within ${person.reply}`} />
      <h2 id="h-contact" ref={headingRef} tabIndex={-1} className="cta-big" aria-label="Let's build it">
        {["Let's", "build it."].map((line) => (
          <span className="cta-line" key={line} aria-hidden="true">
            {line.split("").map((c, i) => (
              <span className="ch-wrap" key={i}>
                <span className="ch">{c === " " ? "\u00a0" : c}</span>
              </span>
            ))}
          </span>
        ))}
      </h2>
      <div className="contact-grid">
        <div className="contact-side">
          <p>Tell me what you're building, or about the role. I'll tell you whether I'm the right person, and I reply within {person.reply}.</p>
          <div className="reach">
            <div className="reach-row">
              <a className="big-link" href={`mailto:${person.email}`}>
                {person.email}
              </a>
              <button type="button" className="copy" onClick={copyEmail}>
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <a className="big-link" href={`https://wa.me/${person.whatsapp}`} {...ext}>
              WhatsApp {person.phone}
            </a>
          </div>
          {!phone && draftNote}
          <ol className="next">
            <li>You send the brief from this page. It comes straight to my inbox.</li>
            <li>We talk for 30 minutes about scope, timeline and budget.</li>
            <li>You get a written scope with milestones and a fixed price.</li>
          </ol>
          <p className="socials">
            <a href={person.github} {...ext}>
              GitHub
            </a>
            <a href={person.gitlab} {...ext}>
              GitLab
            </a>
          </p>
        </div>
        {phone ? (
          <div className="brief-cta">
            <p>Six quick questions, about two minutes. Your brief comes straight to my inbox, no email app needed.</p>
            <button
              type="button"
              className="brief-open"
              ref={opener}
              onClick={() => {
                setSheet(true);
              }}
            >
              {step > 0 ? "Continue your brief" : "Start your brief"}
            </button>
            {sheet && createPortal(<div className="sheet" data-lenis-prevent>{stepped}</div>, document.body)}
          </div>
        ) : (
        sent === "sent" ? (
          <div className="form form-sent">
            {done}
            <button type="button" className="send-wa" onClick={startOver}>
              Send another brief
            </button>
          </div>
        ) : (
        <form className="form" onSubmit={onSubmit} onFocusCapture={warm} noValidate>
          {trapField}
          <Chips name="need" legend="What do you need?" options={needs} value={f.need} onPick={(v) => set("need", v)} />
          <Chips name="budget" legend="Budget" options={budgets} value={f.budget} onPick={(v) => set("budget", v)} />
          <Chips name="when" legend="When should it start?" options={timelines} value={f.when} onPick={(v) => set("when", v)} />
          <label htmlFor="f-name">
            Your name
            <input {...field("name")} value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" />
            {err("name")}
          </label>
          <label htmlFor="f-email">
            Your email
            <input {...field("email")} type="email" value={f.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" />
            {err("email")}
          </label>
          <label htmlFor="f-company" className="full">
            <span>
              Company or website <span className="opt">(optional)</span>
            </span>
            <input id="f-company" value={f.company} onChange={(e) => set("company", e.target.value)} autoComplete="organization" />
          </label>
          <label htmlFor="f-message" className="full">
            The work, in your words
            <textarea
              {...field("message")}
              value={f.message}
              onChange={(e) => set("message", e.target.value)}
              rows={5}
              placeholder="What it should do, who uses it, and anything already built."
            />
            {err("message")}
          </label>
          <div className="form-foot full">
            <button type="submit" className="send" ref={btn} data-cursor="Send" disabled={sending} aria-busy={sending}>
              <span>{sending ? "Sending…" : sent === "failed" ? "Try again" : "Send brief"}</span>
            </button>
            <div className="form-alt">
              {failActions}
              {failActions && copyButton}
              {fallback}
              <p role="status">{status}</p>
            </div>
          </div>
        </form>
        )
        )}
      </div>
    </section>
  );
}

/* ---------- Footer ---------- */

const year = new Date().getFullYear();

const footNav = [
  { id: "work", label: "Selected work" },
  { id: "experience", label: "Experience" },
  { id: "services", label: "Services" },
  { id: "studio", label: "Arka Labs" },
  { id: "contact", label: "Start a project" },
];

export function Footer() {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".foot-sun", { yPercent: 70 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom bottom", scrub: true } });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <footer className="foot" ref={ref}>
      <div className="foot-horizon" aria-hidden="true">
        <span className="foot-sun" />
      </div>
      <div className="foot-grid">
        <div className="foot-brand">
          <a href="#top" className="foot-mark">
            <SunMark className="foot-mark-sun" />
            {person.studio}
          </a>
          <p>Product, AI and backend engineering by {person.name}, from {person.city}.</p>
          <a href="#contact" className="foot-avail">
            <i aria-hidden="true" />
            {person.availability}
          </a>
        </div>
        <nav className="foot-col" aria-label="Footer">
          <h3>Navigate</h3>
          <ul>
            {footNav.map((l) => (
              <li key={l.id}>
                <a href={`#${l.id}`}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="foot-col">
          <h3>Services</h3>
          <ul>
            {offerings.slice(0, 6).map((o) => (
              <li key={o.title}>
                <a href={serviceFor(o.title) ? servicePath(serviceFor(o.title)!).slice(1) : "#services"}>
                  {o.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <nav className="foot-col" aria-label="Case studies">
          <h3>Case studies</h3>
          <ul>
            {caseStudies.slice(0, 6).map((p) => (
              <li key={p.id}>
                <a href={casePath(p).slice(1)}>{splitTitle(p).name}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="foot-col">
          <h3>Contact</h3>
          <ul>
            <li>
              <a href={`mailto:${person.email}`}>{person.email}</a>
            </li>
            <li>
              <a href={`https://wa.me/${person.whatsapp}`} {...ext}>
                WhatsApp
              </a>
            </li>
            <li>
              <a href={person.github} {...ext}>
                GitHub
              </a>
            </li>
            <li>
              <a href={person.gitlab} {...ext}>
                GitLab
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="foot-bar">
        <p>
          © {year} {person.name}
        </p>
        <p>
          {person.studio}, Udyam {person.udyam}
        </p>
        <p>{person.city}, Tamil Nadu</p>
        <a href="#top">
          Back to top <span aria-hidden="true">↑</span>
        </a>
      </div>
    </footer>
  );
}
