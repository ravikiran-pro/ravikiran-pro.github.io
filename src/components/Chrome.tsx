import { useEffect, useRef, useState } from "react";
import { person } from "../content";
import { finePointer, gsap, magnetic, reduced, scrollToId } from "../motion";

/* A one-second count to 100, then the black panel lifts. Shown once per visit. */
export function Preloader({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const [gone, setGone] = useState(() => reduced() || sessionStorage.getItem("seen") === "1");

  useEffect(() => {
    if (gone) {
      onDone();
      return;
    }
    const counter = { v: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        sessionStorage.setItem("seen", "1");
        setGone(true);
      },
    });
    tl.to(counter, {
      v: 100,
      duration: 0.85,
      ease: "power2.inOut",
      onUpdate: () => {
        if (num.current) num.current.textContent = String(Math.round(counter.v)).padStart(3, "0");
      },
    })
      .to(".pre-bar span", { scaleX: 1, duration: 0.85, ease: "power2.inOut" }, 0)
      .add(onDone, "-=0.1")
      .to(ref.current, { yPercent: -100, duration: 0.7, ease: "expo.inOut" }, "+=0.05");
    return () => {
      tl.kill();
    };
  }, [gone, onDone]);

  if (gone) return null;
  return (
    <div className="preloader" ref={ref} aria-hidden="true">
      <p className="pre-name">M S Ravikiran</p>
      <p className="pre-role">Full-stack and AI engineer, Chennai</p>
      <div className="pre-bar">
        <span />
      </div>
      <span className="pre-num" ref={num}>
        000
      </span>
    </div>
  );
}

/* A dot that follows the pointer and a ring that trails it. Over [data-cursor] the ring grows and shows a word. */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [on] = useState(() => finePointer() && !reduced());

  useEffect(() => {
    if (!on) return;
    document.documentElement.classList.add("has-cursor");
    const dx = gsap.quickTo(dot.current, "x", { duration: 0.08 });
    const dy = gsap.quickTo(dot.current, "y", { duration: 0.08 });
    const rx = gsap.quickTo(ring.current, "x", { duration: 0.45, ease: "power3" });
    const ry = gsap.quickTo(ring.current, "y", { duration: 0.45, ease: "power3" });
    let px = -100;
    let py = -100;
    // What is under the pointer changes when the page scrolls too, so check on both.
    const check = () => {
      const under = document.elementFromPoint(px, py) as HTMLElement | null;
      const t = under?.closest<HTMLElement>("[data-cursor], a, button, summary, select, input, textarea");
      ring.current?.classList.toggle("grow", Boolean(t));
      setLabel(t?.dataset.cursor ?? "");
    };
    const move = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      dx(px);
      dy(py);
      rx(px);
      ry(py);
      check();
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", check, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", check);
      document.documentElement.classList.remove("has-cursor");
    };
  }, [on]);

  if (!on) return null;
  return (
    <>
      <div className="cursor-dot" ref={dot} aria-hidden="true" />
      <div className={`cursor-ring${label ? " labelled" : ""}`} ref={ring} aria-hidden="true">
        <span>{label}</span>
      </div>
    </>
  );
}

/* Arka means sun: a half sun rising over a line, drawn in currentColor. */
export function SunMark({ className = "mark-sun" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 20" aria-hidden="true">
      <path d="M6.5 15a7.5 7.5 0 0 1 15 0Z" fill="currentColor" />
      <path d="M14 4.6V1.2M6.6 7.6 4.2 5.2M21.4 7.6l2.4-2.4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <rect x="0" y="17" width="28" height="3" rx="1" fill="currentColor" />
    </svg>
  );
}

const links = [
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "services", label: "Services" },
  { id: "studio", label: "Arka Labs" },
  { id: "contact", label: "Contact" },
];

const dockLinks = [
  { id: "work", label: "Work" },
  { id: "experience", label: "Story" },
  { id: "services", label: "Services" },
  { id: "contact", label: "Contact" },
];

/* Phone only: a bar in thumb reach. The pill follows whichever section is in view, and it steps aside at the contact form. */
export function Dock() {
  const [active, setActive] = useState("work");
  const [away, setAway] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          setActive(e.target.id);
          setAway(e.target.id === "contact");
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    dockLinks.forEach((l) => {
      const el = document.getElementById(l.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);
  const at = Math.max(0, dockLinks.findIndex((l) => l.id === active));
  return (
    <nav className={`dock${away ? " is-away" : ""}`} aria-label="Quick links">
      <div className="dock-in">
        <span className="dock-pill" style={{ "--k": at } as React.CSSProperties} aria-hidden="true" />
        {dockLinks.map((l) => (
          <a key={l.id} href={`#${l.id}`} onClick={(e) => (e.preventDefault(), scrollToId(l.id))} aria-current={active === l.id ? "true" : undefined}>
            {l.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

export function Header() {
  const cta = useRef<HTMLAnchorElement>(null);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  useEffect(() => (cta.current ? magnetic(cta.current, 0.3) : undefined), []);
  useEffect(() => {
    let last = window.scrollY;
    // Past the hero the bar gets its own black backing, so it never sits on top of page text when it slides back in.
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > last && y > 300);
      setSolid(y > 80);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToId(id);
  };
  return (
    <header className={`top${hidden ? " is-hidden" : ""}${solid ? " is-solid" : ""}`}>
      <a href="#top" className="mark" onClick={go("top")} aria-label={`${person.studio}, back to top`}>
        <SunMark />
        <span className="mark-word" aria-hidden="true">
          Arka Labs
        </span>
      </a>
      <nav aria-label="Sections">
        <ul>
          {links.map((l) => (
            <li key={l.id}>
              <a href={`#${l.id}`} onClick={go(l.id)}>
                <span data-text={l.label}>{l.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <a href="#contact" className="top-cta" ref={cta} onClick={go("contact")}>
        <i aria-hidden="true" />
        <span className="av-long">{person.availability}</span>
        <span className="av-short">2 slots, Q1 2027</span>
      </a>
    </header>
  );
}
