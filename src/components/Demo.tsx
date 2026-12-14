import { useEffect, useState } from "react";
import { demos } from "../content";

const STEP_MS = 420;

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/*
 * Steps for a demo with L lines:
 * 1..L      the model's lines appear
 * L+1..2L   each line is checked
 * 2L+1      the result shows
 */
export function Demo() {
  const [active, setActive] = useState(0);
  const demo = demos[active];
  const total = demo.lines.length * 2 + 1;
  const [step, setStep] = useState(() => (prefersReducedMotion() ? total : 0));

  useEffect(() => {
    if (step >= total) return;
    const t = window.setTimeout(() => setStep((s) => s + 1), step === 0 ? 700 : STEP_MS);
    return () => window.clearTimeout(t);
  }, [step, total]);

  function play(i: number) {
    setActive(i);
    setStep(prefersReducedMotion() ? demos[i].lines.length * 2 + 1 : 0);
  }

  const L = demo.lines.length;
  const done = step >= total;

  return (
    <figure className="demo" aria-labelledby="demo-caption">
      <div className="demo-tabs" role="group" aria-label="Choose an example">
        {demos.map((d, i) => (
          <button key={d.id} type="button" aria-pressed={i === active} onClick={() => play(i)}>
            {d.tab}
          </button>
        ))}
      </div>

      <div className="demo-body">
        <p className="demo-ask">
          <span className="demo-who">Request</span>
          {demo.ask}
        </p>
        <p className="demo-rule">
          <span className="demo-who">Check</span>
          {demo.check}
        </p>
        <ol className="demo-lines" aria-hidden={!done}>
          {demo.lines.map((line, i) => {
            const shown = step > i;
            const checked = step > L + i;
            const state = !checked ? "pending" : line.keep ? "kept" : "dropped";
            return (
              <li key={line.text} className={`demo-line ${shown ? "shown" : ""} ${state}`}>
                <code>{line.text}</code>
                <span className="demo-note">{checked ? (line.keep ? `kept, ${line.note}` : `dropped, ${line.note}`) : shown ? "checking" : ""}</span>
              </li>
            );
          })}
        </ol>
        <p className={`demo-result ${done ? "shown" : ""}`} aria-live="polite">
          {done ? demo.result : ""}
        </p>
      </div>

      <figcaption id="demo-caption" className="demo-cap">
        <span>A scripted illustration of the checks I build around model output. Not a live model.</span>
        <button type="button" className="demo-replay" onClick={() => play(active)} disabled={!done}>
          Replay
        </button>
      </figcaption>
    </figure>
  );
}
