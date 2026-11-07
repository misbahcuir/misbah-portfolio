import { ArrowUpRight } from "lucide-react";
import type { Entry } from "@/data/cv";
import Reveal from "./Reveal";

// Publication fields: org = venue, place = authors, period = date, note = type.
export default function PublicationList({ entries }: { entries: Entry[] }) {
  if (entries.length === 0) return <p className="py-10 text-center text-muted">Nothing here yet.</p>;

  return (
    <ol className="space-y-10">
      {entries.map((p, i) => (
        <li key={p.id ?? p.title}>
          <Reveal className="grid gap-4 sm:grid-cols-[3rem_1fr]">
            <span className="font-mono text-sm text-accent">[{i + 1}]</span>
            <div className={p.image_url ? "overflow-hidden rounded-2xl border border-rule shadow-sm md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]" : ""}>
              <div className={p.image_url ? "flex flex-col justify-center p-6 sm:p-8" : ""}>
                <p className="font-mono text-xs uppercase tracking-[0.15em] text-muted">
                  {[p.note, p.period].filter(Boolean).join(" · ")}
                </p>
                <h2 className="mt-2 font-serif text-2xl leading-snug sm:text-3xl">{p.title}</h2>
                {p.place && <p className="mt-3 text-base">{p.place}</p>}
                {p.org && <p className="mt-1 text-sm italic text-muted">{p.org}</p>}
                {p.link && (
                  <a
                    href={p.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1 text-sm underline-offset-4 transition hover:text-accent hover:underline"
                  >
                    Read <ArrowUpRight className="size-4" />
                  </a>
                )}
              </div>
              {p.image_url && (
                <div className="relative m-4 aspect-[4/3] self-center overflow-hidden rounded-2xl bg-rule/40 md:m-5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image_url} alt={p.title} loading="lazy" className="absolute inset-0 size-full object-cover" />
                </div>
              )}
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}
