import { useEffect, useRef } from "react";
import { reduced } from "../motion";

/*
 * The name, drawn from a few thousand particles.
 * They fly in on load, scatter away from the pointer (or a finger), turn yellow near it,
 * and drift apart as the hero scrolls out of view.
 */
type P = { x: number; y: number; hx: number; hy: number; vx: number; vy: number; s: number; heat: number; jx: number; jy: number };

const WORD = "RAVIKIRAN";

export function ParticleName() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const maybeCtx = canvas.getContext("2d");
    if (!maybeCtx) return;
    const ctx = maybeCtx;
    const still = reduced();
    let w = 0;
    let h = 0;
    let dpr = 1;
    let parts: P[] = [];
    let raf = 0;
    let scatter = 0;
    const mouse = { x: -9999, y: -9999, on: false };

    // fly: particles come in from below on first load. A rebuild after a resize puts them
    // straight into place, so a resized window or a full-page screenshot never shows a scattered name.
    async function build(fly: boolean) {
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
      // Fewer, slightly larger particles on big screens: the name reads the same at a third less work per frame.
      const gap = w < 600 ? 3 : w < 1100 ? 4 : 6;
      const next: P[] = [];
      for (let y = 0; y < H; y += gap) {
        for (let x = 0; x < W; x += gap) {
          if (data[(y * W + x) * 4 + 3] > 128) {
            next.push({
              hx: x,
              hy: y,
              // Start close to home (within a third of the hero) so the name is legible after a few frames.
              x: still || !fly ? x : x + (Math.random() - 0.5) * w * 0.35,
              y: still || !fly ? y : y + h * (0.25 + Math.random() * 0.35),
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

    // The loop sleeps when the hero is off screen, the tab is hidden, or every particle has settled.
    // Pointer movement and scrolling wake it again.
    let visible = true;
    const wake = () => {
      if (!still && visible && !document.hidden && !raf && parts.length) raf = requestAnimationFrame(frame);
    };

    function frame() {
      raf = 0;
      ctx.clearRect(0, 0, w, h);
      const r = w < 600 ? 60 : 110;
      let motion = 0;
      const hot: P[] = [];
      ctx.fillStyle = "#fff";
      ctx.beginPath();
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
        motion = Math.max(motion, Math.abs(p.vx) + Math.abs(p.vy));
        if (p.heat > 0.05) {
          p.heat *= 0.965;
          hot.push(p);
        } else {
          ctx.rect(p.x, p.y, p.s, p.s);
        }
      }
      ctx.fill();
      for (const p of hot) {
        ctx.fillStyle = `rgb(255, ${212 + (1 - p.heat) * 43 | 0}, ${(1 - p.heat) * 255 | 0})`;
        ctx.fillRect(p.x, p.y, p.s, p.s);
      }
      if (motion > 0.02 || hot.length) wake();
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
      if (mouse.on) wake();
    };
    const onLeave = () => {
      mouse.on = false;
    };
    const onScroll = () => {
      const rect = canvas!.getBoundingClientRect();
      scatter = Math.min(1, Math.max(0, -rect.top / (rect.height * 1.6)));
      wake();
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!visible && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else wake();
    });
    io.observe(canvas);
    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
        return;
      }
      wake();
    };
    document.addEventListener("visibilitychange", onVisibility);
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
        build(false).then(() => (still ? drawStill() : wake()));
      }, 150);
    };

    let settleTimer = 0;
    build(true).then(() => {
      if (still) drawStill();
      else wake();
      if (parts.length) canvas!.dataset.ready = "1";
      // If frames are throttled (background tab, screenshot tools, slow devices), finish the
      // intro by time: after 1.4 s any particle still flying is placed at home.
      if (!still) settleTimer = window.setTimeout(() => {
        if (mouse.on || scatter > 0) return;
        for (const p of parts) { p.x = p.hx; p.y = p.hy; p.vx = 0; p.vy = 0; }
        if (!raf) drawStill();
      }, 1400);
    });
    if (!still) {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerleave", onLeave);
      window.addEventListener("scroll", onScroll, { passive: true });
    }
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(settleTimer);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={ref} className="particle-name" aria-hidden="true" />;
}
