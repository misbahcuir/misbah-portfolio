import { Trophy } from "lucide-react";
import { Tilt3D } from "@/components/home/Scroll3D";
import type { Entry } from "@/data/cv";
import type { Words } from "@/lib/content";
import { Lines, Chips, Empty, More, SidePhoto } from "./cards";

const SHEETS = ["bg-brand-deep text-white", "bg-brand-soft text-ink2", "border border-line bg-snow text-ink2"];

/** Awards as low, wide cards: the photo small on the left, or a drawn trophy on the right where there is none. */
export default function Awards({ entries, words }: { entries: Entry[]; words: Words }) {
  if (!entries.length) return <Empty>{words.emptyText}</Empty>;
  return (
    <ol className="space-y-5">
      {entries.map((e, i) => {
        const dark = i % SHEETS.length === 0;
        const quiet = dark ? "text-white/80" : "text-text2";
        return (
          <li key={e.id ?? i}>
            <Tilt3D depth={0.6}>
              <article
                className={`relative isolate flex flex-col overflow-hidden rounded-3xl sm:flex-row ${SHEETS[i % SHEETS.length]} ${
                  e.image_url ? "gap-5 p-4 sm:gap-8 sm:p-5" : "p-5 sm:p-9"
                }`}
              >
                {e.image_url ? (
                  <SidePhoto src={e.image_url} alt={`${e.title}, ${e.org}`} className="sm:w-60 lg:w-72" />
                ) : (
                  <Trophy aria-hidden strokeWidth={0.8} className={`absolute right-4 top-4 -z-10 size-16 sm:-bottom-6 sm:right-8 sm:top-auto sm:size-48 ${dark ? "text-white/30" : "text-brand/40"}`} />
                )}
                <div className={`min-w-0 flex-1 self-center ${e.image_url ? "px-3 pb-4 sm:px-0 sm:py-3 sm:pr-5" : "sm:pr-52"}`}>
                  <p className={`font-medium ${dark ? "text-white/85" : "text-brand-deep"}`}>{e.period}</p>
                  <h2 className="mt-1.5 text-balance break-words text-xl font-bold leading-[1.15] tracking-[-0.02em] sm:text-3xl">{e.title}</h2>
                  {e.org && <p className="mt-3 font-medium">{e.org}</p>}
                  {e.place && <p className={quiet}>{e.place}</p>}
                  {e.note && <p className={quiet}>{e.note}</p>}
                  <div className="[&>*]:mt-4">
                    <Lines items={e.bullets} dark={dark} />
                    <Chips items={e.tags} dark={dark} />
                  </div>
                  <More href={e.link} dark={dark}>
                    {words.moreLabel}
                  </More>
                </div>
              </article>
            </Tilt3D>
          </li>
        );
      })}
    </ol>
  );
}
