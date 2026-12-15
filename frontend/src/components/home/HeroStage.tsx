"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Download } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";
import WorldNetwork from "@/components/home/WorldNetwork";
import type { Hero } from "@/lib/content";

const nameWord =
  "title-face enter pointer-events-none whitespace-nowrap bg-gradient-to-b from-brand via-brand/70 to-brand/10 bg-clip-text font-bold leading-none tracking-[-0.05em] text-transparent";

/**
 * The hero as a stage: the name split behind the portrait, the world network behind both.
 * Scrolling away pulls the stage apart in depth: the name's two words part, the portrait sinks back, the map rises.
 */
export default function HeroStage({ hero, fullName, cv }: { hero: Hero; fullName: string; cv: string }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const k = (a: number, b: number) => (reduce ? [a, a] : [a, b]);
  const nameY = useTransform(scrollYProgress, [0, 1], k(0, -140));
  const nameScale = useTransform(scrollYProgress, [0, 1], k(1, 1.18));
  const portraitScale = useTransform(scrollYProgress, [0, 1], k(1, 0.82));
  const portraitY = useTransform(scrollYProgress, [0, 1], k(0, 120));
  const mapY = useTransform(scrollYProgress, [0, 1], k(0, -160));
  const mapRotate = useTransform(scrollYProgress, [0, 1], k(0, 18));
  const copyY = useTransform(scrollYProgress, [0, 1], k(0, -80));

  return (
    <section
      ref={ref}
      className="relative isolate h-[calc(100svh-4.5rem)] min-h-[560px] overflow-hidden bg-[linear-gradient(180deg,var(--site-white)_0%,var(--site-white)_30%,var(--brand-soft)_100%)] sm:min-h-[640px]"
      aria-labelledby="hero-title"
    >
      {/* The world as a network, tipping away in depth as the page scrolls. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 flex justify-center opacity-70" style={{ perspective: 1200 }}>
        <motion.div style={{ y: mapY, rotateX: mapRotate, transformOrigin: "50% 0%" }} className="flex w-full justify-center">
          <WorldNetwork className="enter-settle h-auto w-[220%] max-w-none sm:w-[150%] lg:w-[115%]" />
        </motion.div>
      </div>

      <h1 id="hero-title" className="sr-only">
        {fullName}
      </h1>
      {/* One word, lower case, centred behind the portrait. */}
      <motion.div aria-hidden style={{ y: nameY, scale: nameScale }} className="pointer-events-none absolute inset-x-0 top-[34%] flex justify-center sm:top-[22%]">
        <p className={`${nameWord} text-[30vw] lg:text-[25vw]`}>{hero.name}</p>
      </motion.div>

      <motion.div
        style={{ scale: portraitScale, y: portraitY, transformOrigin: "50% 100%" }}
        className="absolute bottom-0 left-1/2 z-10 aspect-square h-[62%] -translate-x-1/2 sm:h-[90%]"
      >
        <div className="enter-settle relative size-full [--d:.1s]">
          <Image
            src={hero.image || "/profile-hero.png"}
            alt={`Portrait of ${fullName}`}
            fill
            priority
            unoptimized={!!hero.image}
            sizes="(min-width: 640px) 70vh, 90vw"
            className="object-contain object-bottom"
          />
        </div>
      </motion.div>

      <motion.div
        style={{ y: copyY }}
        className="relative z-20 mx-auto flex h-full w-full max-w-7xl flex-col justify-between px-5 pb-8 pt-6 sm:px-8 sm:pb-12 sm:pt-16"
      >
        <div className="enter max-w-[17rem] self-end rounded-2xl border border-line bg-snow/90 p-4 shadow-[0_10px_30px_-12px_rgb(15_27_29/0.25)] backdrop-blur-md [--d:.3s] max-sm:self-start sm:p-5">
          <p className="text-base font-medium leading-snug text-ink2 sm:text-lg">{hero.line}</p>
          {cv && hero.cvLabel && (
            <a
              href={cv}
              className="btn-step mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-brand px-5 text-[15px] font-medium text-white hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <Download className="size-4" aria-hidden />
              {hero.cvLabel}
            </a>
          )}
        </div>

        <ol className="enter space-y-1.5 [--d:.45s] sm:space-y-2">
          {hero.roles.map((r, i) => (
            <li key={i} className="flex items-baseline gap-3" style={{ paddingLeft: `${(i % 2) * 2.5}rem` }}>
              <span className="text-xs font-medium text-brand-deep tabular-nums">(0{i + 1})</span>
              <span className="rounded-full bg-snow/80 px-3 py-0.5 text-lg font-medium text-ink2 backdrop-blur-sm sm:text-2xl">{r}</span>
            </li>
          ))}
        </ol>
      </motion.div>
    </section>
  );
}
