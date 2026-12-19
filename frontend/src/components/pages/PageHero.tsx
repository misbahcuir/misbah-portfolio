import type { ReactNode } from "react";
import Rich from "@/components/Rich";
import ScrollHint from "@/components/ScrollHint";

const GROUND = "bg-[linear-gradient(180deg,var(--site-white)_0%,var(--site-white)_35%,var(--brand-soft)_100%)]";

/** The first screen of an inner page: the title with a 3D scene beside it, on the right or the left. */
export default function PageHero({
  title,
  intro,
  scene,
  scrollLabel,
  layout = "right",
  dark = false,
  children,
}: {
  title: string;
  intro: string;
  scene: ReactNode;
  scrollLabel: string;
  layout?: "right" | "left";
  dark?: boolean;
  children?: ReactNode;
}) {
  const left = layout === "left";
  return (
    <section
      className={`relative isolate flex min-h-svh flex-col overflow-hidden lg:max-h-[60rem] lg:min-h-[max(40rem,100svh)] ${
        dark ? "bg-[radial-gradient(circle_at_70%_40%,var(--brand-deep),color-mix(in_oklab,var(--brand-deep)_45%,black)_75%)] text-white" : `${GROUND} text-ink2`
      }`}
    >
      <div className="pointer-events-none relative z-10 mx-auto w-full max-w-7xl px-5 pt-10 sm:px-8 sm:pt-14 lg:my-auto lg:grid lg:grid-cols-12 lg:pb-12 lg:pt-28">
        <div className={`pointer-events-auto lg:col-span-6 ${left ? "lg:col-start-7" : ""}`}>
          <h1 className="enter text-balance break-words text-[clamp(1.625rem,min(4vw,7.4svh),4.5rem)] font-bold leading-[1.12]">{title}</h1>
          {intro && (
            <Rich text={intro} className={`enter mt-4 max-w-lg sm:mt-5 text-base sm:text-lg leading-relaxed [--d:.15s] lg:mb-2 ${dark ? "text-white/80" : "text-text2"}`} />
          )}
          {children}
        </div>
      </div>
      {/* The pause button keeps to the outer corner, clear of the scroll hint in the middle. */}
      <div className={`relative min-h-[21rem] flex-1 lg:absolute lg:inset-y-0 lg:w-[54%] ${left ? "lg:left-0 lg:[--pause-x:calc(100%-4.75rem)]" : "lg:right-0"}`}>{scene}</div>
      <ScrollHint label={scrollLabel} dark={dark} />
    </section>
  );
}
