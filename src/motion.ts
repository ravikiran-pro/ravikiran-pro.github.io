import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

// Both read false during the build-time render, where there is no window.
export const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const finePointer = () => typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;

let lenis: Lenis | null = null;

/* Smooth scrolling, driven by GSAP's ticker so ScrollTrigger and Lenis share one clock. */
export function startSmoothScroll() {
  if (lenis || reduced()) return lenis;
  lenis = new Lenis({ lerp: 0.14 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export function getLenis() {
  return lenis;
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.4 });
  else el.scrollIntoView({ behavior: reduced() ? "auto" : "smooth" });
}

function hashId() {
  const raw = location.hash.replace(/^#/, "");
  if (!raw) return "";
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function dialogOpen() {
  return document.querySelector(".drawer, .lightbox") !== null;
}

function focusTarget(id: string) {
  if (dialogOpen()) return;
  const el = document.getElementById(id);
  if (!el) return;
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

/* Scroll and, unless a project dialog is open, move focus. History stays untouched for "scroll". */
export function goToSection(id: string, mode: "push" | "replace" | "scroll" = "push") {
  const el = document.getElementById(id);
  if (!el) return;
  const hash = `#${id}`;
  if (mode === "push") {
    if (location.hash !== hash) history.pushState(null, "", hash);
  } else if (mode === "replace") {
    history.replaceState(null, "", hash);
  }
  scrollToId(id);
  focusTarget(id);
}

/* In-page hashes keep a real fragment, and Back/Forward follows them. */
export function installSectionNav() {
  const onClick = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const el = e.target instanceof Element ? e.target : null;
    const a = el?.closest("a[href]");
    if (!a || a.getAttribute("target")) return;
    const href = a.getAttribute("href");
    if (!href || !href.startsWith("#") || href === "#") return;
    let id = href.slice(1);
    try {
      id = decodeURIComponent(id);
    } catch {
      /* keep the raw id */
    }
    if (!document.getElementById(id)) return;
    e.preventDefault();
    goToSection(id, "push");
  };
  const onPop = () => {
    const id = hashId();
    if (!id) {
      if (lenis) lenis.scrollTo(0, { duration: 1.4 });
      else window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" });
      focusTarget("top");
      return;
    }
    if (!document.getElementById(id)) return;
    scrollToId(id);
    focusTarget(id);
  };
  document.addEventListener("click", onClick);
  window.addEventListener("popstate", onPop);
  const frame = location.hash ? requestAnimationFrame(() => onPop()) : 0;
  return () => {
    cancelAnimationFrame(frame);
    document.removeEventListener("click", onClick);
    window.removeEventListener("popstate", onPop);
  };
}

let pageLocks = 0;
let pageSnapshot = 0;

function pageY() {
  return lenis?.scroll ?? window.scrollY;
}

function restoreY(y: number) {
  if (Math.abs(pageY() - y) <= 1) return;
  if (lenis) lenis.scrollTo(y, { immediate: true });
  else window.scrollTo(0, y);
}

/* Nested dialogs each hold one lock. The page resumes only when the last one releases. */
export function lockPage() {
  pageLocks += 1;
  if (pageLocks === 1) {
    pageSnapshot = pageY();
    lenis?.stop();
    document.documentElement.classList.add("locked");
    restoreY(pageSnapshot);
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    pageLocks = Math.max(0, pageLocks - 1);
    if (pageLocks === 0) {
      document.documentElement.classList.remove("locked");
      lenis?.start();
      restoreY(pageSnapshot);
    }
  };
}

let pageHolds = 0;

/* Reference-counted inert on #root, so a lightbox can close without freeing the drawer beneath it. */
export function holdPage() {
  pageHolds += 1;
  const root = document.getElementById("root");
  if (root) root.inert = true;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    pageHolds = Math.max(0, pageHolds - 1);
    if (pageHolds === 0 && root) root.inert = false;
  };
}

/* Buttons that lean toward the pointer. */
export function magnetic(el: HTMLElement, strength = 0.35) {
  if (!finePointer() || reduced()) return () => {};
  const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "elastic.out(1, 0.4)" });
  const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "elastic.out(1, 0.4)" });
  const move = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    xTo((e.clientX - (r.left + r.width / 2)) * strength);
    yTo((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const leave = () => {
    xTo(0);
    yTo(0);
  };
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerleave", leave);
  return () => {
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerleave", leave);
  };
}
