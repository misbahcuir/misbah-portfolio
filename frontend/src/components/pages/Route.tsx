"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { useRef, type ReactNode } from "react";

/** A vertical line that fills with colour as its list is read. */
export default function Route({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.6", "end 0.6"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  return (
    <div ref={ref} className="relative pl-8 sm:pl-14">
      <span aria-hidden className="absolute bottom-0 left-[5px] top-3 w-0.5 bg-line sm:left-[7px]" />
      <motion.span
        aria-hidden
        style={{ scaleY: reduce ? 1 : scaleY, transformOrigin: "50% 0%" }}
        className="absolute bottom-0 left-[5px] top-3 w-0.5 bg-brand sm:left-[7px]"
      />
      {children}
    </div>
  );
}
