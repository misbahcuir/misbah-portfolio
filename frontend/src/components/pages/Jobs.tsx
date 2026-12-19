import type { Entry } from "@/data/cv";
import type { Words } from "@/lib/content";
import { Lines, Chips, Empty, More, SidePhoto } from "./cards";
import Route from "./Route";

/** Positions along a route that fills in as you scroll; the role stays in view beside what was done. */
export default function Jobs({ entries, words }: { entries: Entry[]; words: Words }) {
  if (!entries.length) return <Empty>{words.emptyText}</Empty>;
  return (
    <Route>
      <ol className="space-y-16 sm:space-y-24">
        {entries.map((e, i) => (
          <li key={e.id ?? i} className="relative grid gap-5 lg:grid-cols-12 lg:gap-14">
            <span
              aria-hidden
              className="absolute -left-8 top-2.5 size-3 rounded-full bg-brand ring-4 ring-brand-soft sm:-left-14 sm:size-4"
            />
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-28">
                <p className="font-medium text-brand-deep">{e.period}</p>
                <h2 className="mt-1.5 text-balance text-xl font-bold leading-tight tracking-[-0.02em] text-ink2 sm:text-3xl">{e.title}</h2>
                <p className="mt-3 text-base sm:text-lg font-medium text-ink2">{e.org}</p>
                {e.place && <p className="mt-0.5 text-text2">{e.place}</p>}
                {e.note && <p className="mt-0.5 text-text2">{e.note}</p>}
                {e.image_url && <SidePhoto src={e.image_url} alt={`${e.title}, ${e.org}`} className="mt-6 sm:max-w-sm" />}
              </div>
            </div>
            <div className="rounded-3xl bg-wash p-5 text-base sm:text-lg sm:p-10 lg:col-span-7 [&>*:first-child]:mt-0">
              <Lines items={e.bullets} />
              <Chips items={e.tags} />
              <More href={e.link}>{words.moreLabel}</More>
            </div>
          </li>
        ))}
      </ol>
    </Route>
  );
}
