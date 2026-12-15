import { useEffect, useRef } from "react";
import { reduced } from "../motion";

/*
 * The name, drawn from a few thousand particles.
 * They fly in on load, scatter away from the pointer (or a finger), turn yellow near it,
 * and drift apart as the hero scrolls out of view.
 */
type P = { x: number; y: number; hx: number; hy: number; vx: number; vy: number; s: number; heat: number; jx: number; jy: number };

const WORD = "RAVIKIRAN";

export function ParticleName({ start }: { start: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !start) return;
    const ctx = canvas.getContext("2d")!;
    const still = reduced();
    let w = 0;
    let h = 0;
    let dpr = 1;
    let parts: P[] = [];
    let raf = 0;
    let scatter = 0;
    const mouse = { x: -9999, y: -9999, on: false };

    async function build() {
      const rect = canvas!.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas!.width = w * dpr;
      canvas!.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      await document.fonts.load('900 100px "Archivo Variable"').catch(() => undefined);
      // Sample on a whole-pixel grid. With a fractional width (common with page zoom or
      // "Desktop site" on phones) the row stride drifts and the name comes out sheared or off-screen.
      const W = Math.max(1, Math.round(w));
      const H = Math.max(1, Math.round(h));
      const off = document.createElement("canvas");
      off.width = W;
      off.height = H;
      const o = off.getContext("2d")!;
      // On narrow screens the name breaks over two lines so each letter stays big.
      const lines = w < 600 ? ["RAVI", "KIRAN"] : [WORD];
      let size = 200;
      const setFont = () => {
        o.font = `900 ${size}px "Archivo Variable", sans-serif`;
        (o as CanvasRenderingContext2D & { fontStretch?: string }).fontStretch = "ultra-expanded";
      };
      setFont();
      const widest = Math.max(...lines.map((l) => o.measureText(l).width));
      size = Math.min((size * (w * 0.96)) / widest, (h * 0.9) / (lines.length * 0.92));
      setFont();
      o.fillStyle = "#fff";
      o.textAlign = "center";
      o.textBaseline = "middle";
      const lh = size * 0.92;
      lines.forEach((l, i) => o.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * lh + size * 0.04));

      const data = o.getImageData(0, 0, W, H).data;
      const gap = w < 600 ? 3 : w < 1100 ? 4 : 5;
      const next: P[] = [];
      for (let y = 0; y < H; y += gap) {
        for (let x = 0; x < W; x += gap) {
          if (data[(y * W + x) * 4 + 3] > 128) {
            next.push({
              hx: x,
              hy: y,
              x: still ? x : Math.random() * w,
              y: still ? y : h + Math.random() * h * 0.6,
              vx: 0,
              vy: 0,
              s: gap * (0.42 + Math.random() * 0.22),
              heat: 0,
              jx: (Math.random() - 0.5) * 2,
              jy: (Math.random() - 0.5) * 2,
            });
          }
        }
      }
      parts = next;
    }

    function frame() {
      ctx.clearRect(0, 0, w, h);
      const r = w < 600 ? 60 : 110;
      for (const p of parts) {
        const tx = p.hx + p.jx * scatter * w * 0.5;
        const ty = p.hy + p.jy * scatter * h * 0.9 - scatter * h * 0.3;
        let ax = (tx - p.x) * 0.06;
        let ay = (ty - p.y) * 0.06;
        if (mouse.on) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < r * r) {
            const d = Math.sqrt(d2) || 1;
            const f = (1 - d / r) * 9;
            ax += (dx / d) * f;
            ay += (dy / d) * f;
            p.heat = 1;
          }
        }
        p.vx = (p.vx + ax) * 0.82;
        p.vy = (p.vy + ay) * 0.82;
        p.x += p.vx;
        p.y += p.vy;
        p.heat *= 0.965;
        ctx.fillStyle = p.heat > 0.05 ? `rgb(255, ${212 + (1 - p.heat) * 43}, ${(1 - p.heat) * 255})` : "#fff";
        ctx.fillRect(p.x, p.y, p.s, p.s);
      }
      raf = requestAnimationFrame(frame);
    }

    function drawStill() {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#fff";
      for (const p of parts) ctx.fillRect(p.hx, p.hy, p.s, p.s);
    }

    const onMove = (e: PointerEvent) => {
      const rect = canvas!.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.on = mouse.y > -50 && mouse.y < h + 50;
    };
    const onLeave = () => {
      mouse.on = false;
    };
    const onScroll = () => {
      const rect = canvas!.getBoundingClientRect();
      scatter = Math.min(1, Math.max(0, -rect.top / (rect.height * 1.6)));
    };
    // Rebuild only on a real resize. Mobile browsers fire resize when the address bar moves,
    // and a rebuild restarts the particles from below, which reads as an empty hero.
    let resizeTimer = 0;
    let lastW = w;
    let lastH = h;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        const r = canvas!.getBoundingClientRect();
        if (Math.abs(r.width - lastW) < 2 && Math.abs(r.height - lastH) < 4) return;
        lastW = r.width;
        lastH = r.height;
        build().then(() => still && drawStill());
      }, 150);
    };

    build().then(() => {
      if (still) drawStill();
      else raf = requestAnimationFrame(frame);
      if (parts.length) canvas!.dataset.ready = "1";
    });
    if (!still) {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerleave", onLeave);
      window.addEventListener("scroll", onScroll, { passive: true });
    }
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [start]);

  return <canvas ref={ref} className="particle-name" aria-hidden="true" />;
}
