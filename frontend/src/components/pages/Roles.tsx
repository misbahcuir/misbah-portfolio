import { Tilt3D } from "@/components/home/Scroll3D";
import type { Entry } from "@/data/cv";
import type { Words } from "@/lib/content";
import { Bullets, Chips, Empty, More, Photo } from "./cards";

/** The first role leads on a dark panel across the page; the others follow, photo beside text where there is one. */
export default function Roles({ entries, words }: { entries: Entry[]; words: Words }) {
  if (!entries.length) return <Empty>{words.emptyText}</Empty>;
  const [first, ...rest] = entries;
  return (
    <div className="space-y-6">
      <Tilt3D>
        <article className="overflow-hidden rounded-3xl bg-brand-deep text-white">
          {first.image_url && <Photo src={first.image_url} alt={`${first.title}, ${first.org}`} className="aspect-[4/3] w-full sm:aspect-[21/9]" />}
          <div className="grid gap-x-14 gap-y-2 p-7 sm:p-10 lg:grid-cols-12 lg:p-14">
            <div className="lg:col-span-5">
              <p className="text-white/85">{first.period}</p>
              <h2 className="mt-2 text-balance text-4xl font-bold leading-[1.05] tracking-[-0.03em] sm:text-6xl">{first.title}</h2>
              <p className="mt-5 text-lg font-medium">{first.org}</p>
              {first.place && <p className="text-white/80">{first.place}</p>}
              {first.note && <p className="text-white/80">{first.note}</p>}
            </div>
            <div className="text-lg lg:col-span-7 lg:[&>ul:first-child]:mt-1">
              <Bullets items={first.bullets} dark />
              <Chips items={first.tags} dark />
              <More href={first.link} dark>{words.moreLabel}</More>
            </div>
          </div>
        </article>
      </Tilt3D>
      {rest.map((e, i) => {
        const about = (
          <>
            <p className="font-medium text-brand-deep">{e.period}</p>
            <h2 className="mt-2 text-balance text-2xl font-bold leading-tight tracking-[-0.02em] text-ink2 sm:text-4xl">{e.title}</h2>
            <p className="mt-4 text-lg font-medium text-ink2">{e.org}</p>
            {e.place && <p className="text-text2">{e.place}</p>}
            {e.note && <p className="text-text2">{e.note}</p>}
          </>
        );
        const done = (
          <>
            <Bullets items={e.bullets} />
            <Chips items={e.tags} />
            <More href={e.link}>{words.moreLabel}</More>
          </>
        );
        return (
          <Tilt3D key={e.id ?? i}>
            <article className="grid overflow-hidden rounded-3xl border border-line bg-snow lg:grid-cols-12">
              {e.image_url ? (
                <>
                  <Photo src={e.image_url} alt={`${e.title}, ${e.org}`} className={`aspect-[4/3] size-full lg:col-span-6 ${i % 2 ? "" : "lg:order-2"}`} />
                  <div className="self-center p-7 sm:p-10 lg:col-span-6 lg:p-14">
                    {about}
                    {done}
                  </div>
                </>
              ) : (
                <>
                  <div className="p-7 pb-0 sm:p-10 sm:pb-0 lg:col-span-5 lg:p-14">{about}</div>
                  <div className="p-7 pt-0 sm:p-10 sm:pt-0 lg:col-span-7 lg:p-14 lg:[&>ul:first-child]:mt-1">{done}</div>
                </>
              )}
            </article>
          </Tilt3D>
        );
      })}
    </div>
  );
}
