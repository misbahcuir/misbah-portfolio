"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  EASE,
  IntroBlock,
  Portrait,
  ResearchCards,
  StatusChip,
  useRise,
} from "./shared";

// Dark rounded stage with outlined lettering behind the portrait. Every colour comes from the dashboard's
// Appearance settings through the --hero-* CSS variables, so the look can change without touching code.
export default function Hero({ imageUrl }: { imageUrl?: string | null }) {
  const reduce = useReducedMotion();
  const rise = useRise();
  const short = "[@media(max-height:520px)]:hidden";

  return (
    <section className="relative isolate h-svh min-h-[22rem] bg-paper p-3 pt-[4.5rem] text-paper sm:p-4 sm:pt-[4.75rem]">
      <div
        className="relative flex h-full flex-col overflow-hidden rounded-[1.75rem] [--lift:calc(2.2rem+var(--name-size)*0.65)] [--name-size:min(10.4vw,22svh)] sm:rounded-[2.25rem]"
        style={
          {
            background:
              "linear-gradient(calc(var(--hero-angle) * 1deg), var(--hero-from), var(--hero-to))",
          } as React.CSSProperties
        }
      >
        {/* Soft glow behind the portrait */}
        <div
          aria-hidden
          className="absolute left-1/2 top-[45%] h-[80%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(closest-side, color-mix(in oklab, var(--hero-glow) 55%, transparent), transparent)",
          }}
        />

        <motion.div
          {...rise(0.2, 10)}
          className={`absolute left-4 top-4 z-30 sm:left-6 sm:top-6 ${short}`}
        >
          <StatusChip />
        </motion.div>

        {/*
          The portrait area. It is a size container so the greeting and name can be placed relative to the top
          of the head (about 18.5% down the photo, scaled from the bottom edge), whatever the screen size:
          The name is one line, raised so only its bottom edge tucks behind the top of the head (the head's top
          is about 18.5% down the photo; the photo is scaled from its bottom edge).
        */}
        <div className="relative mt-14 min-h-0 flex-1 [--portrait-scale:1] [container-type:size] lg:[--portrait-scale:0.92]">
          <div
            className="absolute inset-x-0 z-0 px-4 text-center"
            style={{
              top: "calc(100cqh - 0.815 * var(--portrait-scale) * min(100cqw, 100cqh))",
              transform: "translateY(calc(-1 * var(--lift)))",
            }}
          >
            <motion.p
              {...rise(0.1, 12)}
              className="text-lg font-light text-paper/80 sm:text-xl lg:text-2xl"
            >
              Hello!
            </motion.p>
            <motion.h1
              initial={reduce ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.2, delay: 0.15, ease: EASE }}
              className="pointer-events-none mt-1 select-none whitespace-nowrap font-serif text-[length:var(--name-size)] font-bold leading-[0.9] tracking-tighter text-transparent [-webkit-text-stroke:1.5px_color-mix(in_oklab,var(--hero-outline)_45%,transparent)]"
            >
              this is misbah
            </motion.h1>
          </div>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 70 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.35, ease: EASE }}
            className="relative z-10 h-full w-full"
          >
            <Portrait priority src={imageUrl} className="h-full w-full" />
          </motion.div>
        </div>

        {/* Research areas: two columns, bottom right on large screens (mirroring the intro on the left) */}
        <div
          className={`relative z-20 px-5 pb-3 lg:absolute lg:bottom-8 lg:right-8 lg:w-[22rem] lg:p-0 xl:right-10 xl:w-[26rem] ${short}`}
        >
          <ResearchCards />
        </div>

        {/* Intro: bottom left on large screens, centred under the boxes on small ones */}
        <motion.div
          {...rise(0.7)}
          className={`relative z-20 px-5 pb-5 lg:absolute lg:bottom-8 lg:left-8 lg:w-[19rem] lg:px-0 lg:pb-0 xl:left-10 ${short}`}
        >
          <div className="mx-auto max-w-sm lg:max-w-none">
            <IntroBlock />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
