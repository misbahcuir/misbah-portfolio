import type { ReactNode } from "react";

const GROUND = "bg-[linear-gradient(180deg,var(--site-white)_0%,var(--site-white)_35%,var(--brand-soft)_100%)]";

/**
 * The first screen of an inner page: the title and a 3D scene.
 * "right" and "left" place the scene beside the title; "wide" runs it across the page under the title.
 */
export default function PageHero({
  title,
  intro,
  scene,
  layout = "right",
  dark = false,
  children,
}: {
  title: string;
  intro: string;
  scene: ReactNode;
  layout?: "right" | "left" | "wide";
  dark?: boolean;
  children?: ReactNode;
}) {
  const wide = layout === "wide";
  return (
    <section
      className={`relative isolate flex min-h-[calc(100svh-4.5rem)] flex-col overflow-hidden lg:max-h-[60rem] lg:min-h-[max(36rem,calc(100svh-4.5rem))] ${
        dark ? "bg-[radial-gradient(circle_at_70%_40%,var(--brand-deep),color-mix(in_oklab,var(--brand-deep)_45%,black)_75%)] text-white" : `${GROUND} text-ink2`
      }`}
    >
      <div
        className={`relative z-10 mx-auto w-full max-w-7xl px-5 pt-10 sm:px-8 sm:pt-14 ${
          wide ? "lg:grid lg:grid-cols-12 lg:items-end lg:gap-10" : "pointer-events-none lg:my-auto lg:grid lg:grid-cols-12 lg:py-16"
        }`}
      >
        <div className={wide ? "lg:col-span-8" : `pointer-events-auto lg:col-span-6 ${layout === "left" ? "lg:col-start-7" : ""}`}>
          <h1 className="enter text-balance break-words text-[clamp(2.5rem,5.4vw,5rem)] font-bold leading-[1.04] tracking-[-0.035em]">{title}</h1>
          {intro && !wide && <Intro dark={dark}>{intro}</Intro>}
          {children}
        </div>
        {intro && wide && (
          <div className="lg:col-span-4">
            <Intro dark={dark}>{intro}</Intro>
          </div>
        )}
      </div>
      <div
        className={`relative min-h-[21rem] flex-1 ${
          wide ? "" : `lg:absolute lg:inset-y-0 lg:w-[54%] ${layout === "left" ? "lg:left-0" : "lg:right-0"}`
        }`}
      >
        {scene}
      </div>
    </section>
  );
}

function Intro({ dark, children }: { dark: boolean; children: ReactNode }) {
  return (
    <p className={`enter mt-5 max-w-lg whitespace-pre-line text-lg leading-relaxed [--d:.15s] lg:mb-2 ${dark ? "text-white/80" : "text-text2"}`}>
      {children}
    </p>
  );
}
