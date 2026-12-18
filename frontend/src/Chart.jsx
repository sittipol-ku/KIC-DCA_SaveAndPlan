import { short } from "./format.js";

// Hand-written SVG line chart: total value vs. money you put in, year 0..N.
const W = 640;
const H = 300;
const M = { top: 16, right: 16, bottom: 32, left: 52 };

export default function Chart({ yearly }) {
  const data = yearly;
  const maxY = Math.max(...data.map((d) => d.value)) * 1.05 || 1;
  const x = (i) => M.left + (data.length === 1 ? 0.5 : i / (data.length - 1)) * (W - M.left - M.right);
  const y = (v) => H - M.bottom - (v / maxY) * (H - M.top - M.bottom);
  const line = (key) => data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(d[key]).toFixed(1)}`).join(" ");
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * maxY);
  const step = Math.ceil(data.length / 10);

  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Portfolio value and total principal by year">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={M.left} x2={W - M.right} y1={y(t)} y2={y(t)} className="grid" />
            <text x={M.left - 8} y={y(t) + 4} textAnchor="end" className="axis">
              {short(t)}
            </text>
          </g>
        ))}
        {data.map((d, i) =>
          i % step === 0 || i === data.length - 1 ? (
            <text key={d.year} x={x(i)} y={H - 10} textAnchor="middle" className="axis">
              {d.year}
            </text>
          ) : null
        )}
        <path d={line("principal")} className="line-principal" />
        <path d={line("value")} className="line-value" />
      </svg>
      <figcaption>
        <span className="key key-value" /> Total value
        <span className="key key-principal" /> Principal invested
        <span className="muted"> (x axis: year)</span>
      </figcaption>
    </figure>
  );
}
