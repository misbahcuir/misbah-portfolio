import ScrollHint from "@/components/ScrollHint";
import Rich from "@/components/Rich";
import SmartLink from "@/components/SmartLink";
import Scene from "@/components/three/Scene";
import type { Hero } from "@/lib/content";

/** The first screen: one large question beside a chessboard, using the full width of the page. */
export default function HeroStage({ hero, scrollLabel }: { hero: Hero; scrollLabel: string }) {
  const buttons = hero.buttons.filter((b) => b.label && b.link);
  return (
    <section className="relative isolate flex min-h-svh flex-col overflow-hidden bg-[radial-gradient(circle_at_70%_45%,var(--brand-deep),color-mix(in_oklab,var(--brand-deep)_45%,black)_80%)] text-white lg:max-h-[64rem] lg:min-h-[max(40rem,100svh)]">
      <div className="pointer-events-none relative z-10 mx-auto w-full max-w-[110rem] px-5 pt-12 sm:px-8 lg:my-auto lg:px-12 xl:px-16 lg:pb-12 lg:pt-28">
        <div className="pointer-events-auto lg:w-[46%]">
          <h1 className="enter caret text-[clamp(1.5rem,min(7.4vw,5.4svh),3.25rem)] font-bold leading-[1.12] lg:text-[clamp(2.5rem,min(4vw,7.4svh),5rem)]">
            {hero.title}
          </h1>
          {hero.line && (
            <Rich text={hero.line} className="enter mt-5 max-w-lg text-base sm:text-lg leading-relaxed text-white/85 [--d:.15s] lg:mt-8 lg:text-xl" />
          )}
          {buttons.length > 0 && (
            <div className="enter mt-7 flex flex-wrap gap-3 [--d:.3s] lg:mt-9">
              {buttons.map((b, i) => (
                <SmartLink
                  key={i}
                  href={b.link}
                  className={`btn-step inline-flex min-h-12 items-center rounded-full px-6 sm:min-h-13 sm:px-8 text-base sm:text-lg font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    i ? "border border-white/40 text-white hover:bg-white/10" : "bg-white text-brand-deep hover:bg-brand-soft"
                  }`}
                >
                  {b.label}
                </SmartLink>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="relative -mx-[5%] [--pause-x:calc(5vw+1.25rem)] lg:[--pause-x:2rem] min-h-[22rem] flex-1 lg:absolute lg:inset-x-auto lg:inset-y-0 lg:right-0 lg:mx-0 lg:w-[54%] lg:pt-16">
        <Scene id="Chess" />
      </div>
      <ScrollHint label={scrollLabel} dark />
    </section>
  );
}
