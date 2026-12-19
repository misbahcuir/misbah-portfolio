import { Tilt3D } from "@/components/home/Scroll3D";
import type { Entry } from "@/data/cv";
import type { Words } from "@/lib/content";
import { readDegree } from "@/lib/degree";
import Courses from "./Courses";
import { Bullets, Empty, More, Photo } from "./cards";

/** Degrees as sheets: on a large screen each one slides over the one before it and leaves its edge showing, unless one is too long for that. */
export default function Degrees({ entries, words }: { entries: Entry[]; words: Words }) {
  if (!entries.length) return <Empty>{words.emptyText}</Empty>;
  const degrees = entries.map(readDegree);
  const long = degrees.some((d) => d.thesis || d.points.length > 2 || d.courses.length > 12 || d.courses.some((c) => c.detail)) || entries.some((e) => e.image_url);
  return (
    <ol className="space-y-6 lg:space-y-10">
      {entries.map((e, i) => {
        const strong = i % 2 === 0;
        return (
          <li key={e.id ?? i} className={long ? "" : "lg:sticky"} style={{ top: `calc(6rem + ${Math.min(i, 5) * 1.25}rem)` }}>
            <Tilt3D>
              <article
                className={`grid gap-8 rounded-3xl p-7 shadow-[0_-12px_40px_-18px_rgb(15_27_29/0.3)] sm:p-10 lg:min-h-[19rem] lg:grid-cols-12 lg:p-14 ${
                  strong ? "bg-brand-deep text-white" : "border border-line bg-snow text-ink2"
                }`}
              >
                <div className="lg:col-span-5">
                  <h2 className="text-balance text-3xl font-bold leading-[1.08] tracking-[-0.025em] sm:text-5xl">{e.title}</h2>
                  <p className={`mt-5 text-lg font-medium ${strong ? "" : "text-brand-deep"}`}>{e.period}</p>
                </div>
                <div className="lg:col-span-7">
                  {e.image_url && <Photo src={e.image_url} alt={`${e.title}, ${e.org}`} className="mb-7 aspect-[16/9] w-full rounded-2xl" />}
                  <p className="text-xl font-medium">{e.org}</p>
                  {e.place && <p className={`mt-1 ${strong ? "text-white/80" : "text-text2"}`}>{e.place}</p>}
                  {e.note && <p className={`mt-1 ${strong ? "text-white/80" : "text-text2"}`}>{e.note}</p>}
                  {degrees[i].thesis && (
                    <div className={`mt-7 rounded-2xl p-5 sm:p-6 ${strong ? "bg-white/10" : "bg-brand-soft"}`}>
                      <p className={`text-[15px] font-medium ${strong ? "text-white/85" : "text-brand-deep"}`}>{words.thesisLabel}</p>
                      <p className="mt-1 text-balance text-xl font-bold leading-snug sm:text-2xl">{degrees[i].thesis}</p>
                    </div>
                  )}
                  <Courses items={degrees[i].courses} dark={strong} />
                  <Bullets items={degrees[i].points} dark={strong} />
                  <More href={e.link} dark={strong}>{words.moreLabel}</More>
                </div>
              </article>
            </Tilt3D>
          </li>
        );
      })}
    </ol>
  );
}
