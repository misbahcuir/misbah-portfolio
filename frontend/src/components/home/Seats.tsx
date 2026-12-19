const RINGS = Array.from({ length: 10 }, (_, i) => 215 + i * 48);
const FROM = (195 * Math.PI) / 180; // a little past a half circle, so the ends tuck in behind the shoulders

function arc(r: number) {
  const x = Math.cos(FROM) * r;
  const y = -Math.sin(FROM) * r;
  return `M ${x.toFixed(1)} ${y.toFixed(1)} A ${r} ${r} 0 1 1 ${(-x).toFixed(1)} ${y.toFixed(1)}`;
}

/**
 * The seating plan of an assembly: rows of seats in arcs, with a few lighting up in turn.
 * Each row is one dotted line, so hundreds of seats cost a handful of elements. The centre of the arcs is 0,0.
 */
export default function Seats({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="-700 -700 1400 1400" aria-hidden className={`seats ${className}`}>
      {RINGS.map((r, i) => {
        const n = Math.round((r * 3.66) / 37);
        return (
          <g key={r}>
            <path d={arc(r)} pathLength={n} className="seats__row" style={{ strokeDasharray: "0 1", animationDelay: `${i * 0.22}s` }} />
            <path
              d={arc(r)}
              pathLength={n}
              className="seats__lit"
              style={
                {
                  strokeDasharray: `0 ${n}`,
                  "--n": -n,
                  animationDuration: `${n * 0.42}s`,
                  animationDelay: `${-((i * 37) % n) * 0.42}s`,
                  animationTimingFunction: `steps(${n})`,
                  animationDirection: i % 2 ? "reverse" : "normal",
                } as React.CSSProperties
              }
            />
          </g>
        );
      })}
    </svg>
  );
}
