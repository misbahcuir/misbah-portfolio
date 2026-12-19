import { Tilt3D } from "@/components/home/Scroll3D";
import type { Entry } from "@/data/cv";
import type { Words } from "@/lib/content";
import { Lines, Chips, Empty, More, SidePhoto } from "./cards";

/** Roles as panels across the page, the first one dark. A role with a photo shows it on the left, with everything else beside it. */
export default function Roles({ entries, words }: { entries: Entry[]; words: Words }) {
  if (!entries.length) return <Empty>{words.emptyText}</Empty>;
  return (
    <div className="space-y-6">
      {entries.map((e, i) => {
        const dark = i === 0;
        const quiet = dark ? "text-white/80" : "text-text2";
        const about = (
          <>
            <p className={dark ? "text-white/85" : "font-medium text-brand-deep"}>{e.period}</p>
            <h2
              className="mt-2 text-balance text-xl font-bold leading-tight tracking-[-0.02em] sm:text-3xl"
            >
              {e.title}
            </h2>
            <p className="mt-4 text-base sm:text-lg font-medium">{e.org}</p>
            {e.place && <p className={quiet}>{e.place}</p>}
            {e.note && <p className={quiet}>{e.note}</p>}
          </>
        );
        const done = (
          <>
            <Lines items={e.bullets} dark={dark} />
            <Chips items={e.tags} dark={dark} />
            <More href={e.link} dark={dark}>
              {words.moreLabel}
            </More>
          </>
        );
        const sheet = `overflow-hidden rounded-3xl ${dark ? "bg-brand-deep text-white" : "border border-line bg-snow text-ink2"}`;
        return (
          <Tilt3D key={e.id ?? i}>
            {e.image_url ? (
              <article className={`flex flex-col gap-6 p-4 sm:p-5 md:flex-row md:gap-10 ${sheet}`}>
                <SidePhoto src={e.image_url} alt={`${e.title}, ${e.org}`} className="md:w-[38%]" />
                <div className="min-w-0 flex-1 px-3 pb-4 md:px-0 md:py-5 md:pr-8">
                  {about}
                  {done}
                </div>
              </article>
            ) : (
              <article className={`grid gap-x-14 gap-y-2 p-5 sm:p-10 lg:grid-cols-12 lg:p-14 ${sheet}`}>
                <div className="lg:col-span-5">{about}</div>
                <div className={`lg:col-span-7 lg:[&>*:first-child]:mt-1 ${dark ? "text-base sm:text-lg" : ""}`}>{done}</div>
              </article>
            )}
          </Tilt3D>
        );
      })}
    </div>
  );
}
