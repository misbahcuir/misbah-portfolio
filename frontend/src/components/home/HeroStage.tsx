"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { ArrowRight, Download } from "lucide-react";
import Image from "next/image";
import Seats from "@/components/home/Seats";
import SmartLink from "@/components/SmartLink";
import type { Hero } from "@/lib/content";

const button =
  "btn-step inline-flex min-h-12 items-center gap-2 rounded-full px-6 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

/**
 * The first screen: who this is, the portrait before an assembly's seats, and where things stand today.
 * The seats and the portrait sit at different depths and shift apart as the pointer moves.
 */
export default function HeroStage({ hero, cv }: { hero: Hero; cv: string }) {
  const reduce = useReducedMotion();
  const spring = { stiffness: 70, damping: 18 };
  const x = useSpring(useMotionValue(0), spring);
  const y = useSpring(useMotionValue(0), spring);
  const seatsX = useTransform(x, (v) => v * -26);
  const seatsY = useTransform(y, (v) => v * -18);
  const turnY = useTransform(x, (v) => v * 10);
  const turnX = useTransform(y, (v) => v * -8);
  const manX = useTransform(x, (v) => v * 10);

  return (
    <section
      aria-labelledby="hero-title"
      className="flex flex-col bg-snow lg:h-[calc(100svh-4.5rem)] lg:max-h-[62rem] lg:min-h-[39rem]"
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        x.set(e.clientX / window.innerWidth - 0.5);
        y.set(e.clientY / window.innerHeight - 0.5);
      }}
    >
      <div className="relative flex flex-1 flex-col lg:min-h-0 lg:flex-row">
        <div className="mx-auto flex w-full max-w-7xl items-center px-5 py-10 sm:px-8 lg:py-6">
          <div className="lg:w-[46%] lg:pr-8">
            <h1
              id="hero-title"
              className="enter text-balance break-words text-[clamp(3.5rem,7.6vw,7.25rem)] font-bold leading-[0.95] tracking-[-0.045em] text-ink2"
            >
              {hero.name}
            </h1>
            <p className="enter mt-6 max-w-lg whitespace-pre-line text-balance text-xl leading-snug text-text2 [--d:.12s] sm:text-2xl">{hero.line}</p>
            <div className="enter mt-8 flex flex-wrap gap-3 [--d:.24s]">
              {hero.linkLabel && hero.link && (
                <SmartLink href={hero.link} className={`${button} bg-brand text-white hover:bg-brand-deep`}>
                  {hero.linkLabel}
                  <ArrowRight className="arrow-nudge size-4" aria-hidden />
                </SmartLink>
              )}
              {cv && hero.cvLabel && (
                <a href={cv} className={`${button} border border-line text-ink2 hover:border-brand hover:text-brand-deep`}>
                  <Download className="size-4" aria-hidden />
                  {hero.cvLabel}
                </a>
              )}
            </div>
          </div>
        </div>

        <div
          className="relative isolate h-[min(27rem,104vw)] overflow-hidden bg-[linear-gradient(180deg,var(--brand-deep),var(--brand)_45%,color-mix(in_oklab,var(--brand)_45%,white))] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-1/2 lg:rounded-bl-[5rem]"
          style={{ perspective: 1100 }}
        >
          <motion.div
            style={{ x: seatsX, y: seatsY, rotateX: turnX, rotateY: turnY }}
            className="absolute left-1/2 top-[46%] -z-10 aspect-square h-[165%] -translate-x-1/2 -translate-y-1/2"
          >
            <Seats className="size-full text-white" />
          </motion.div>
          <motion.div style={{ x: manX }} className="absolute inset-x-0 bottom-0 h-[94%]">
            <div className="enter-settle relative size-full [--d:.1s]">
              <Image
                src={hero.image || "/profile-hero.png"}
                alt={`Portrait of ${hero.name}`}
                fill
                priority
                unoptimized={!!hero.image}
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-contain object-bottom"
              />
            </div>
          </motion.div>
        </div>
      </div>

      {hero.facts.length > 0 && (
        <div className="border-t border-line bg-snow">
          <dl
            className="mx-auto grid max-w-7xl gap-x-10 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-[repeat(var(--cols),minmax(0,1fr))]"
            style={{ "--cols": Math.min(4, hero.facts.length) } as React.CSSProperties}
          >
            {hero.facts.map((f, i) => (
              <div key={i} className="border-b border-line py-5 last:border-b-0 sm:border-b-0 lg:py-6">
                <dt className="text-sm font-medium text-brand">{f.term}</dt>
                <dd className="mt-1">
                  <p className="text-balance text-lg font-bold leading-snug text-ink2">{f.value}</p>
                  {f.detail && <p className="mt-0.5 text-[15px] leading-snug text-text2">{f.detail}</p>}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  );
}
