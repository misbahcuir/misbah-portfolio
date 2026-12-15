"use client";

import { motion, useReducedMotion } from "framer-motion";

export default function PageHeader({
  index,
  label,
  title,
  intro,
}: {
  index: string;
  label: string;
  title: string;
  intro?: string;
}) {
  const reduce = useReducedMotion();
  const item = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <header className="mb-14 border-b border-rule pb-10">
      <motion.p {...item(0.05)} className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
        {index && <span className="text-accent">{index} — </span>}
        {label}
      </motion.p>
      <motion.h1
        {...item(0.15)}
        className="mt-4 font-serif text-4xl font-medium leading-tight tracking-tight sm:text-5xl"
      >
        {title}
      </motion.h1>
      {intro && (
        <motion.p {...item(0.25)} className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
          {intro}
        </motion.p>
      )}
    </header>
  );
}
