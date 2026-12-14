import { useEffect } from "react";
import { Main, Side } from "./components/Page";
import { Kolam } from "./components/Kolam";

/* A soft light that follows the pointer across the dusk background. Off for touch and reduced motion. */
function useSpotlight() {
  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || still) return;
    const root = document.documentElement;
    let frame = 0;
    let x = 0;
    let y = 0;
    const paint = () => {
      frame = 0;
      root.style.setProperty("--sx", `${x}px`);
      root.style.setProperty("--sy", `${y}px`);
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      root.classList.add("lit");
      if (!frame) frame = requestAnimationFrame(paint);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
}

export default function App() {
  useSpotlight();
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="sky" aria-hidden="true">
        <span className="glow g1" />
        <span className="glow g2" />
        <span className="glow g3" />
        <Kolam id="kg-big" className="kolam-big" rows={[1, 3, 5, 7, 9, 7, 5, 3, 1]} r={16} label="" />
      </div>
      <div className="spot" aria-hidden="true" />
      <div className="shell">
        <Side />
        <Main />
      </div>
    </>
  );
}
