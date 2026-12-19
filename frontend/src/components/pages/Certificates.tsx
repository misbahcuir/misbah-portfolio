import { Tilt3D } from "@/components/home/Scroll3D";
import { PIECES } from "@/components/pieces";
import type { Entry } from "@/data/cv";
import type { Words } from "@/lib/content";
import { Bullets, Chips, Empty, More, Photo } from "./parts";

/** Completed courses and activities as framed certificates, two across on wider screens. */
export default function Certificates({ entries, words }: { entries: Entry[]; words: Words }) {
  if (!entries.length) return <Empty>{words.emptyText}</Empty>;
  return (
    <ol className={`grid gap-6 ${entries.length > 1 ? "lg:grid-cols-2" : ""}`}>
      {entries.map((e, i) => {
        const Piece = PIECES[(i + 5) % PIECES.length];
        return (
          <li key={e.id ?? i}>
            <Tilt3D className="h-full">
              <article className="relative isolate flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-snow p-3 text-ink2">
                <div className="flex flex-1 flex-col rounded-2xl border border-brand/40 p-6 sm:p-9">
                  {e.image_url && <Photo src={e.image_url} alt={`${e.title}, ${e.org}`} className="mb-7 aspect-[16/10] w-full rounded-xl" />}
                  <div className="flex items-start justify-between gap-6">
                    <p className="font-medium text-brand-deep">{e.period}</p>
                    <Piece aria-hidden strokeWidth={1.25} className="size-12 shrink-0 text-brand lg:size-14" />
                  </div>
                  <h2 className="mt-3 text-balance break-words text-3xl font-bold leading-[1.1] tracking-[-0.025em] sm:text-4xl">{e.title}</h2>
                  {e.org && <p className="mt-4 text-lg font-medium">{e.org}</p>}
                  {e.place && <p className="mt-0.5 text-text2">{e.place}</p>}
                  {e.note && <p className="mt-0.5 text-text2">{e.note}</p>}
                  <Bullets items={e.bullets} />
                  <Chips items={e.tags} />
                  <More href={e.link}>{words.certificateLabel}</More>
                </div>
              </article>
            </Tilt3D>
          </li>
        );
      })}
    </ol>
  );
}
