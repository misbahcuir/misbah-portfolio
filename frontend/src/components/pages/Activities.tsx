import { PIECES } from "@/components/pieces";
import type { Entry } from "@/data/cv";
import type { Words } from "@/lib/content";
import { Lines, Chips, Empty, More, SidePhoto } from "./cards";

const kindOf = (e: Entry) => (e.note ?? "").trim();
const key = (kind: string) => kind.toLowerCase();

/** Conferences, seminars, webinars and courses in one list, as framed cards. `note` holds the type, shown on the card. */
export default function Activities({ entries, words }: { entries: Entry[]; words: Words }) {
  if (!entries.length) return <Empty>{words.emptyText}</Empty>;

  // Each type keeps one chess piece.
  const kinds = [...new Set(entries.map((e) => key(kindOf(e))).filter(Boolean))];
  return (
    <ol className={`grid gap-5 ${entries.length > 1 ? "lg:grid-cols-2" : ""}`}>
      {entries.map((e) => {
        const kind = kindOf(e);
        const Piece = PIECES[(Math.max(0, kinds.indexOf(key(kind))) + 2) % PIECES.length];
        return (
          <li key={e.id ?? e.title} className="lift rounded-3xl border border-line bg-snow p-2.5 text-ink2 transition-transform">
            <article className={`flex h-full flex-col rounded-2xl border border-brand/40 sm:flex-row ${e.image_url ? "gap-5 p-3.5 sm:gap-6" : "p-6"}`}>
              {e.image_url && <SidePhoto src={e.image_url} alt={`${e.title}, ${e.org}`} className="sm:w-[42%]" />}
              <div className={`min-w-0 flex-1 ${e.image_url ? "px-2.5 pb-3 sm:px-0 sm:py-2.5 sm:pr-2.5" : ""}`}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  {kind && <p className="font-medium text-brand-deep">{kind}</p>}
                  <p className="text-text2">{e.period}</p>
                </div>
                {!e.image_url && <Piece aria-hidden strokeWidth={1.25} className="size-10 shrink-0 text-brand" />}
              </div>
              <h2 className="mt-4 text-balance break-words text-xl font-bold leading-[1.15] sm:text-2xl tracking-[-0.02em]">{e.title}</h2>
              {e.org && <p className="mt-3 font-medium">{e.org}</p>}
              {e.place && <p className="mt-0.5 text-text2">{e.place}</p>}
              <Lines items={e.bullets} />
              <Chips items={e.tags} />
              <More href={e.link}>{words.certificateLabel}</More>
              </div>
            </article>
          </li>
        );
      })}
    </ol>
  );
}
