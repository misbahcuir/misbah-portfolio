"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, BrainCircuit, FileText, Gem, Landmark, Leaf, type LucideIcon } from "lucide-react";
import Image from "next/image";

export const INTERESTS = [
  "AI Governance",
  "International Political Economy",
  "Critical Minerals",
  "Environmental Security",
] as const;

export const INTRO =
  "A postgraduate International Relations student working at the intersection of data, research and international affairs.";

export const EASE = [0.22, 1, 0.36, 1] as const;

export function useRise() {
  const reduce = useReducedMotion();
  return (delay = 0, y = 22) => ({
    initial: reduce ? false : { opacity: 0, y },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease: EASE },
  });
}

/**
 * Cutout portrait. The default file has empty space above the head, so it is scaled up from the bottom edge;
 * callers set --portrait-scale to change the size per screen. A custom (uploaded) image comes from object storage.
 */
export function Portrait({
  className = "",
  priority = false,
  src,
}: {
  className?: string;
  priority?: boolean;
  src?: string | null;
}) {
  const custom = !!src;
  return (
    <div className={`relative ${className}`}>
      <Image
        src={src || "/profile-hero.png"}
        alt="Portrait of Misbah Uddin"
        fill
        priority={priority}
        // Uploaded images are served straight from storage; the bundled one is optimised by Next.js.
        unoptimized={custom}
        sizes="(min-width: 1024px) 50vw, 100vw"
        className="origin-bottom object-contain object-bottom"
        style={{ transform: "scale(var(--portrait-scale, 1))" }}
      />
    </div>
  );
}

export function StatusChip({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border border-paper/20 bg-paper/10 px-4 py-2 text-xs font-medium text-paper backdrop-blur ${className}`}
    >
      <span className="relative flex size-2">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent2 opacity-60" />
        <span className="relative inline-flex size-2 rounded-full bg-accent2" />
      </span>
      Research Assistant · Chattogram
    </span>
  );
}

const AREA_ICONS: Record<(typeof INTERESTS)[number], LucideIcon> = {
  "AI Governance": BrainCircuit,
  "International Political Economy": Landmark,
  "Critical Minerals": Gem,
  "Environmental Security": Leaf,
};

/** Research areas as glass boxes with an icon each, in two columns. */
export function ResearchCards({ className = "" }: { className?: string }) {
  const reduce = useReducedMotion();

  return (
    <ul className={`grid grid-cols-2 gap-2.5 sm:gap-3 ${className}`}>
      {INTERESTS.map((name, i) => {
        const Icon = AREA_ICONS[name];
        return (
          <motion.li
            key={name}
            initial={reduce ? false : { opacity: 0, x: 28, y: 14 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 + i * 0.12, ease: EASE }}
            className="group flex items-center gap-2.5 rounded-2xl border border-paper/15 bg-paper/10 px-3 py-2.5 text-paper shadow-lg shadow-black/10 backdrop-blur-md transition duration-300 hover:-translate-y-0.5 hover:border-paper/40 hover:bg-paper/15 sm:gap-3 sm:px-3.5 sm:py-3"
          >
            <motion.span
              // A gentle float so the boxes feel alive without being distracting.
              animate={reduce ? undefined : { y: [0, -2.5, 0] }}
              transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut", delay: i * 0.5 }}
              style={{ background: "linear-gradient(135deg, var(--hero-icon-from), var(--hero-icon-to))" }}
              className="grid size-9 shrink-0 place-items-center rounded-xl text-paper shadow-md transition group-hover:scale-105 sm:size-10"
            >
              <Icon className="size-4 sm:size-[1.15rem]" />
            </motion.span>
            <span className="text-[13px] font-medium leading-tight sm:text-sm">{name}</span>
          </motion.li>
        );
      })}
    </ul>
  );
}

/** Short intro and the two calls to action. */
export function IntroBlock({ align = "left" }: { align?: "left" | "center" }) {
  return (
    <div className={align === "center" ? "text-center" : ""}>
      <p className="text-[15px] leading-relaxed text-paper/75">{INTRO}</p>
      <div className={`mt-5 flex flex-wrap items-center gap-3 ${align === "center" ? "justify-center" : ""}`}>
        <a
          href="#publications"
          className="group inline-flex items-center gap-2 rounded-full bg-paper px-5 py-2.5 text-sm font-medium text-ink transition hover:bg-accent hover:text-paper"
        >
          Explore my research <ArrowDown className="size-4 transition group-hover:translate-y-0.5" />
        </a>
        <a
          href="/RESUME_MISBAH.pdf"
          className="inline-flex items-center gap-2 rounded-full border border-paper/40 px-5 py-2.5 text-sm font-medium transition hover:border-paper hover:bg-paper/10"
        >
          <FileText className="size-4" /> CV
        </a>
      </div>
    </div>
  );
}
