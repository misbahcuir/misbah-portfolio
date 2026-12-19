import type { ReactNode } from "react";

/**
 * A block that rises out of a 3D tilt as it scrolls into view: tipped back and lower at first,
 * flat and in place once its top reaches a third of the way up the screen (scripts/motion.ts). It never fades,
 * so the content reads at rest, without script and under reduced motion.
 */
export function Tilt3D({ children, depth = 1 }: { children: ReactNode; depth?: number }) {
  return (
    <div data-tilt={depth} style={{ perspective: 1400 }}>
      <div style={{ transformOrigin: "50% 0%" }}>{children}</div>
    </div>
  );
}
