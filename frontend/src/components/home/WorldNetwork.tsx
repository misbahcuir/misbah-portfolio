import world from "@/content/world-dots.json";

type Pin = keyof typeof world.pins;

// Links between capitals, regulators and chip/compute hubs: the geopolitics of AI drawn as a network.
const LINKS: [Pin, Pin][] = [
  ["dhaka", "beijing"],
  ["dhaka", "delhi"],
  ["dhaka", "washington"],
  ["dhaka", "singapore"],
  ["washington", "brussels"],
  ["washington", "sanfrancisco"],
  ["brussels", "geneva"],
  ["beijing", "taipei"],
  ["taipei", "sanfrancisco"],
  ["tokyo", "sanfrancisco"],
  ["delhi", "nairobi"],
  ["geneva", "nairobi"],
  ["brasilia", "washington"],
  ["singapore", "taipei"],
];

// All the dots as one path of zero-length strokes with round caps: tiny in markup, crisp at any size.
const DOTS = world.dots.map(([x, y]) => `M${x} ${y}h0`).join("");

function arc([x1, y1]: number[], [x2, y2]: number[]) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const lift = Math.min(18, Math.hypot(x2 - x1, y2 - y1) * 0.28);
  return `M${x1} ${y1}Q${mx} ${my - lift} ${x2} ${y2}`;
}

export default function WorldNetwork({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${world.w} ${world.h}`}
      className={`world-net ${className}`}
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid meet"
    >
      <path d={DOTS} className="world-net__dots" />
      {LINKS.map(([a, b], i) => {
        const d = arc(world.pins[a], world.pins[b]);
        return (
          <g key={a + b}>
            <path d={d} className="world-net__arc" pathLength={100} />
            <path d={d} className="world-net__packet" pathLength={100} style={{ animationDelay: `${(i * 0.37) % 4}s` }} />
          </g>
        );
      })}
      {(Object.keys(world.pins) as Pin[]).map((k, i) => {
        const [x, y] = world.pins[k];
        const home = k === "dhaka";
        return (
          <g key={k} transform={`translate(${x} ${y})`}>
            <circle r={home ? 2.6 : 1.8} className="world-net__pulse" style={{ animationDelay: `${(i * 0.5) % 3}s` }} />
            <circle r={home ? 1.1 : 0.75} className={home ? "world-net__node world-net__node--home" : "world-net__node"} />
          </g>
        );
      })}
    </svg>
  );
}
