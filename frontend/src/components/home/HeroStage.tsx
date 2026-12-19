import PageHero from "@/components/pages/PageHero";
import SmartLink from "@/components/SmartLink";
import { Chess } from "@/components/three/scenes";
import type { Hero } from "@/lib/content";

/** The first screen: the question the work is about, beside a chess game played over an AI chip. */
export default function HeroStage({ hero }: { hero: Hero }) {
  const buttons = hero.buttons.filter((b) => b.label && b.link);
  return (
    <PageHero title={hero.title} intro={hero.line} scene={<Chess />} dark>
      {buttons.length > 0 && (
        <div className="enter mt-8 flex flex-wrap gap-3 [--d:.3s]">
          {buttons.map((b, i) => (
            <SmartLink
              key={i}
              href={b.link}
              className={`btn-step inline-flex min-h-12 items-center rounded-full px-7 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                i ? "border border-white/40 text-white hover:bg-white/10" : "bg-white text-brand-deep hover:bg-brand-soft"
              }`}
            >
              {b.label}
            </SmartLink>
          ))}
        </div>
      )}
    </PageHero>
  );
}
