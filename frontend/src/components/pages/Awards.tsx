import { Trophy } from "lucide-react";
import { Tilt3D } from "@/components/home/Scroll3D";
import type { Entry } from "@/data/cv";
import type { Words } from "@/lib/content";
import { Bullets, Chips, Empty, More, Photo } from "./parts";

const SHEETS = ["bg-brand-deep text-white", "bg-brand-soft text-ink2", "border border-line bg-snow text-ink2"];

/** Awards as wide panels, each with a large trophy drawn behind it, or its own photo beside it. */
export default function Awards({ entries, words }: { entries: Entry[]; words: Words }) {
  if (!entries.length) return <Empty>{words.emptyText}</Empty>;
  return (
    <ol className="space-y-6">
      {entries.map((e, i) => {
        const dark = i % SHEETS.length === 0;
        return (
          <li key={e.id ?? i}>
            <Tilt3D>
              <article className={`relative isolate grid overflow-hidden rounded-3xl lg:min-h-[24rem] lg:grid-cols-12 ${SHEETS[i % SHEETS.length]}`}>
                <div className="self-center p-7 max-lg:pb-40 sm:p-10 lg:col-span-7 lg:p-14">
                  <p className={`font-medium ${dark ? "text-white/85" : "text-brand-deep"}`}>{e.period}</p>
                  <h2 className="mt-2 text-balance break-words text-4xl font-bold leading-[1.05] tracking-[-0.03em] sm:text-5xl">{e.title}</h2>
                  {e.org && <p className="mt-5 text-lg font-medium">{e.org}</p>}
                  {e.place && <p className={dark ? "text-white/80" : "text-text2"}>{e.place}</p>}
                  {e.note && <p className={dark ? "text-white/80" : "text-text2"}>{e.note}</p>}
                  <div className="text-lg">
                    <Bullets items={e.bullets} dark={dark} />
                  </div>
                  <Chips items={e.tags} dark={dark} />
                  <More href={e.link} dark={dark}>
                    {words.moreLabel}
                  </More>
                </div>
                {e.image_url ? (
                  <Photo src={e.image_url} alt={`${e.title}, ${e.org}`} className="aspect-[4/3] size-full max-lg:order-first lg:col-span-5 lg:aspect-auto" />
                ) : (
                  <Trophy
                    aria-hidden
                    strokeWidth={0.6}
                    className={`absolute -bottom-10 right-0 -z-10 size-52 lg:-bottom-8 lg:right-10 lg:size-[24rem] ${dark ? "text-white/35" : "text-brand/45"}`}
                  />
                )}
              </article>
            </Tilt3D>
          </li>
        );
      })}
    </ol>
  );
}
