import { RichLine } from "@/components/Rich";
import { Tilt3D } from "@/components/home/Scroll3D";
import type { Entry } from "@/data/cv";
import type { Words } from "@/lib/content";
import { readDegree } from "@/lib/degree";
import Courses from "./Courses";
import { Lines, Empty, More, SidePhoto } from "./cards";

/** Degrees as sheets: on a large screen each one slides over the one before it and leaves its edge showing, unless one is too long for that. */
export default function Degrees({ entries, words }: { entries: Entry[]; words: Words }) {
  if (!entries.length) return <Empty>{words.emptyText}</Empty>;
  const degrees = entries.map(readDegree);
  const long = degrees.some((d) => d.thesis || d.points.length > 2 || d.courses.length > 12 || d.courses.some((c) => c.detail)) || entries.some((e) => e.image_url);
  return (
    <ol className="space-y-6 lg:space-y-10">
      {entries.map((e, i) => {
        const strong = i % 2 === 0;
        const quiet = strong ? "text-white/80" : "text-text2";
        const name = (
          <>
            <h2 className={`text-balance text-xl font-bold leading-[1.15] tracking-[-0.02em] ${e.image_url ? "sm:text-3xl" : "sm:text-4xl"}`}>{e.title}</h2>
            <p className={`mt-4 text-base sm:text-lg font-medium ${strong ? "" : "text-brand-deep"}`}>{e.period}</p>
          </>
        );
        const about = (
          <>
            <p className="text-[17px] sm:text-xl font-medium">{e.org}</p>
            {e.place && <p className={`mt-1 ${quiet}`}>{e.place}</p>}
            {e.note && <p className={`mt-1 ${quiet}`}>{e.note}</p>}
            {degrees[i].thesis && (
              <div className={`mt-7 rounded-2xl p-5 sm:p-6 ${strong ? "bg-white/10" : "bg-brand-soft"}`}>
                <p className={`text-[15px] font-medium ${strong ? "text-white/85" : "text-brand-deep"}`}>{words.thesisLabel}</p>
                <p className="mt-1 text-balance text-lg font-bold leading-snug sm:text-2xl"><RichLine text={degrees[i].thesis} /></p>
              </div>
            )}
            <Courses items={degrees[i].courses} dark={strong} />
            <Lines items={degrees[i].points} dark={strong} />
            <More href={e.link} dark={strong}>
              {words.moreLabel}
            </More>
          </>
        );
        return (
          <li key={e.id ?? i} className={long ? "" : "lg:sticky"} style={{ top: `calc(6rem + ${Math.min(i, 5) * 1.25}rem)` }}>
            <Tilt3D>
              <article
                className={`rounded-3xl shadow-[0_-12px_40px_-18px_rgb(15_27_29/0.3)] ${strong ? "bg-brand-deep text-white" : "border border-line bg-snow text-ink2"} ${
                  e.image_url ? "flex flex-col gap-6 p-4 sm:p-5 md:flex-row md:gap-10" : "grid gap-8 p-5 sm:p-10 lg:min-h-[19rem] lg:grid-cols-12 lg:p-14"
                }`}
              >
                {e.image_url ? (
                  <>
                    <SidePhoto src={e.image_url} alt={`${e.title}, ${e.org}`} className="md:w-[38%]" />
                    <div className="min-w-0 flex-1 px-3 pb-4 md:px-0 md:py-5 md:pr-8">
                      {name}
                      <div className="mt-6">{about}</div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="lg:col-span-5">{name}</div>
                    <div className="lg:col-span-7">{about}</div>
                  </>
                )}
              </article>
            </Tilt3D>
          </li>
        );
      })}
    </ol>
  );
}
