"use client";

import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { useRef, type ReactNode } from "react";

/**
 * A block that rises out of a 3D tilt as it scrolls into view: tipped back and lower at first,
 * flat and in place once its top reaches a third of the way up the screen. It never fades,
 * so the content reads at rest, without script and under reduced motion.
 */
export function Tilt3D({ children, className = "", depth = 1 }: { children: ReactNode; className?: string; depth?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.35"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.4 });
  const rotateX = useTransform(p, [0, 1], [16 * depth, 0]);
  const y = useTransform(p, [0, 1], [90 * depth, 0]);
  const scale = useTransform(p, [0, 1], [0.93, 1]);

  if (reduce) return <div className={className}>{children}</div>;
  return (
    <div ref={ref} className={className} style={{ perspective: 1400 }}>
      <motion.div style={{ rotateX, y, scale, transformOrigin: "50% 0%" }}>
        {children}
      </motion.div>
    </div>
  );
}

/** A large section number that slides sideways at its own pace while the section passes. */
export function DriftNumber({ n }: { n: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [60, -60]);
  return (
    <motion.span
      ref={ref}
      aria-hidden
      style={{ x }}
      className="pointer-events-none block select-none text-[clamp(5rem,14vw,11rem)] font-bold leading-none tracking-[-0.06em] text-transparent opacity-25 [-webkit-text-stroke:1.5px_var(--brand)]"
    >
      {n}
    </motion.span>
  );
}
