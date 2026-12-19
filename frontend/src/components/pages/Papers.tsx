import { Tilt3D } from "@/components/home/Scroll3D";
import type { Entry } from "@/data/cv";
import type { Words } from "@/lib/content";
import { Lines, Chips, Empty, More, Photo } from "./cards";

// Research fields: org = venue, place = authors, period = date, note = type.

/** The paper as an object: a bound stack of sheets turned in space, straightening when pointed at. */
function Manuscript({ e }: { e: Entry }) {
  return (
    <div aria-hidden className="manuscript mx-auto w-[min(17rem,72%)] lg:w-72">
      <div className="manuscript__body relative aspect-[1/1.38]">
        {[5, 4, 3, 2, 1].map((n) => (
          <span key={n} className="absolute inset-0 rounded-md border border-line bg-snow" style={{ transform: `translateZ(${-n * 7}px)` }} />
        ))}
        <div className="absolute inset-0 flex flex-col overflow-hidden rounded-md bg-brand-deep p-6 text-white">
          {e.image_url ? (
            <Photo src={e.image_url} alt="" className="absolute inset-0 size-full" />
          ) : (
            <>
              <p className="text-sm text-white/85">{e.note}</p>
              <p className="mt-4 line-clamp-6 text-lg font-bold leading-snug">{e.title}</p>
              <p className="mt-auto text-5xl font-bold tracking-[-0.04em]">{e.period.match(/\d{4}/)?.[0]}</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Papers({ entries, words }: { entries: Entry[]; words: Words }) {
  if (!entries.length) return <Empty>{words.emptyText}</Empty>;
  return (
    <ol className="space-y-14 sm:space-y-28">
      {entries.map((e, i) => (
        <li key={e.id ?? i}>
          <Tilt3D>
            <article className="manuscript-row grid items-center gap-12 lg:grid-cols-12">
              <div className={`lg:col-span-5 ${i % 2 ? "lg:order-2" : ""}`}>
                <Manuscript e={e} />
              </div>
              <div className="lg:col-span-7">
                <h2 className="text-balance break-words text-2xl font-bold leading-[1.15] tracking-[-0.025em] text-ink2 sm:text-4xl xl:text-5xl">{e.title}</h2>
                {e.place && <p className="mt-6 text-base sm:text-lg font-medium text-ink2">{e.place}</p>}
                {e.org && <p className="mt-1 text-text2">{e.org}</p>}
                <p className="mt-1 text-text2">{[e.note, e.period].filter(Boolean).join(", ")}</p>
                <Lines items={e.bullets} />
                <Chips items={e.tags} />
                <More href={e.link}>{words.paperLabel}</More>
              </div>
            </article>
          </Tilt3D>
        </li>
      ))}
    </ol>
  );
}
