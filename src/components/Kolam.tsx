/*
 * A small pulli kolam: a diamond of dots (1, 3, 5, 3, 1) with a loop drawn
 * around each one, the way kolams are drawn on Chennai doorsteps each morning.
 * The line draws itself once on load; with reduced motion it is simply there.
 */
const GAP = 26;
const R = 10;
const rows = [1, 3, 5, 3, 1];

const dots = rows.flatMap((count, row) =>
  Array.from({ length: count }, (_, i) => ({
    x: (i - (count - 1) / 2) * GAP,
    y: (row - (rows.length - 1) / 2) * GAP,
  })),
);

// A rounded diamond around each dot: four curves through the points above, right, below and left.
function loop(x: number, y: number) {
  return `M${x} ${y - R}Q${x + R} ${y - R} ${x + R} ${y}Q${x + R} ${y + R} ${x} ${y + R}Q${x - R} ${y + R} ${x - R} ${y}Q${x - R} ${y - R} ${x} ${y - R}`;
}

// The outer line that weaves around the whole diamond, curling at its four points.
const E = 2 * GAP + R + 6;
const outer =
  `M0 ${-E}Q${GAP} ${-GAP - 4} ${E} 0Q${GAP} ${GAP + 4} 0 ${E}Q${-GAP} ${GAP + 4} ${-E} 0Q${-GAP} ${-GAP - 4} 0 ${-E}Z` +
  `M0 ${-E}c-7 -9 7 -9 0 0M${E} 0c9 -7 9 7 0 0M0 ${E}c7 9 -7 9 0 0M${-E} 0c-9 7 -9 -7 0 0`;

export function Kolam() {
  const size = E + 14;
  return (
    <svg className="kolam" viewBox={`${-size} ${-size} ${size * 2} ${size * 2}`} role="img" aria-label="A kolam drawn around a diamond of dots">
      {dots.map((d, i) => (
        <circle key={`d${i}`} cx={d.x} cy={d.y} r={1.8} className="kolam-dot" />
      ))}
      {dots.map((d, i) => (
        <path key={`l${i}`} d={loop(d.x, d.y)} pathLength={1} className="kolam-line" style={{ animationDelay: `${300 + i * 90}ms` }} />
      ))}
      <path d={outer} pathLength={1} className="kolam-line" style={{ animationDelay: `${300 + dots.length * 90}ms` }} />
    </svg>
  );
}
