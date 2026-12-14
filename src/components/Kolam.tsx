/*
 * A pulli kolam: a diamond of dots with a loop drawn around each one, the way
 * kolams are drawn on Chennai doorsteps each morning. The line is painted with
 * a dusk gradient (marigold, kumkum, sea) and draws itself once on load; with
 * reduced motion it is simply there.
 */
const GAP = 26;

type Props = { rows?: number[]; className?: string; id: string; label?: string; r?: number };

function loop(x: number, y: number, R: number) {
  return `M${x} ${y - R}Q${x + R} ${y - R} ${x + R} ${y}Q${x + R} ${y + R} ${x} ${y + R}Q${x - R} ${y + R} ${x - R} ${y}Q${x - R} ${y - R} ${x} ${y - R}`;
}

export function Kolam({ rows = [1, 3, 5, 3, 1], className = "kolam", id, label = "A kolam drawn around a diamond of dots", r: R = 10 }: Props) {
  const half = (rows.length - 1) / 2;
  const dots = rows.flatMap((count, row) =>
    Array.from({ length: count }, (_, i) => ({
      x: (i - (count - 1) / 2) * GAP,
      y: (row - half) * GAP,
    })),
  );
  // The outer line weaves around the whole diamond and curls at its four points.
  const E = half * GAP + R + 6;
  const S = half * GAP - GAP;
  const outer =
    `M0 ${-E}Q${S + GAP / 2} ${-S - GAP / 2 - 4} ${E} 0Q${S + GAP / 2} ${S + GAP / 2 + 4} 0 ${E}Q${-S - GAP / 2} ${S + GAP / 2 + 4} ${-E} 0Q${-S - GAP / 2} ${-S - GAP / 2 - 4} 0 ${-E}Z` +
    `M0 ${-E}c-7 -9 7 -9 0 0M${E} 0c9 -7 9 7 0 0M0 ${E}c7 9 -7 9 0 0M${-E} 0c-9 7 -9 -7 0 0`;
  const size = E + 14;
  const step = Math.max(40, 900 / dots.length);
  return (
    <svg className={className} viewBox={`${-size} ${-size} ${size * 2} ${size * 2}`} role="img" aria-label={label}>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={-size} y1={-size} x2={size} y2={size}>
          <stop offset="0" stopColor="#ffb547" />
          <stop offset="0.5" stopColor="#ff5f7e" />
          <stop offset="1" stopColor="#36d6c3" />
        </linearGradient>
      </defs>
      <g stroke={`url(#${id})`}>
        {dots.map((d, i) => (
          <path key={`l${i}`} d={loop(d.x, d.y, R)} pathLength={1} className="kolam-line" style={{ animationDelay: `${300 + i * step}ms` }} />
        ))}
        <path d={outer} pathLength={1} className="kolam-line" style={{ animationDelay: `${300 + dots.length * step}ms` }} />
      </g>
      {dots.map((d, i) => (
        <circle key={`d${i}`} cx={d.x} cy={d.y} r={1.9} className="kolam-dot" />
      ))}
    </svg>
  );
}
