import { ArrowUpRight } from "lucide-react";
import type { Entry } from "@/data/cv";
import Reveal from "./Reveal";

function Body({ e }: { e: Entry }) {
  return (
    <>
      {!e.image_url && <p className="font-mono text-xs uppercase tracking-[0.15em] text-accent">{e.period}</p>}
      <h2 className="mt-2 font-serif text-2xl leading-snug sm:text-3xl">{e.title}</h2>
      {e.org && <p className="mt-1 text-base text-ink">{e.org}</p>}
      {e.place && <p className="text-sm text-muted">{e.place}</p>}
      {e.note && <p className="mt-2 text-sm italic text-muted">{e.note}</p>}
      {e.bullets && e.bullets.length > 0 && (
        <ul className="mt-4 space-y-2 text-[15px] leading-relaxed text-ink/85">
          {e.bullets.map((b) => (
            <li key={b} className="relative pl-5 before:absolute before:left-0 before:top-[0.7em] before:h-px before:w-3 before:bg-accent">
              {b}
            </li>
          ))}
        </ul>
      )}
      {e.tags && e.tags.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {e.tags.map((t) => (
            <li key={t} className="rounded-full border border-rule px-3 py-1 font-mono text-[11px] text-muted">
              {t}
            </li>
          ))}
        </ul>
      )}
      {e.link && (
        <a
          href={e.link}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex items-center gap-1 text-sm underline-offset-4 transition hover:text-accent hover:underline"
        >
          Learn more <ArrowUpRight className="size-4" />
        </a>
      )}
    </>
  );
}

export default function Timeline({ entries }: { entries: Entry[] }) {
  if (entries.length === 0) {
    return <p className="py-10 text-center text-muted">Nothing here yet.</p>;
  }

  return (
    <ol className="relative space-y-12 border-l border-rule pl-6 sm:pl-9">
      {entries.map((e) => (
        <li key={e.id ?? e.title + e.org} className="relative">
          <span
            aria-hidden
            className="absolute -left-[31px] top-2 size-3 rounded-full border-2 border-accent bg-paper sm:-left-[43px]"
          />
          <Reveal>
            {e.image_url ? (
              // With an image: a modern card with a photo panel and the period shown as a chip on it.
              <article className="group grid gap-6 overflow-hidden rounded-3xl border border-rule bg-paper p-4 shadow-sm transition duration-500 hover:-translate-y-0.5 hover:shadow-xl sm:p-5 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-10">
                {/* Landscape 4:3 photo, inset in the card with rounded corners. */}
                <div className="relative aspect-[4/3] self-center overflow-hidden rounded-2xl bg-rule/40">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={e.image_url}
                    alt={`${e.title}, ${e.org}`}
                    loading="lazy"
                    className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent" />
                  {e.period && (
                    <span className="absolute bottom-4 left-4 rounded-full bg-paper/90 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink backdrop-blur">
                      {e.period}
                    </span>
                  )}
                </div>
                <div className="flex flex-col justify-center px-1 pb-2 md:py-4 md:pr-6">
                  <Body e={e} />
                </div>
              </article>
            ) : (
              <div className="max-w-3xl">
                <Body e={e} />
              </div>
            )}
          </Reveal>
        </li>
      ))}
    </ol>
  );
}
