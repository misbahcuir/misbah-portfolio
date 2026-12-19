"use client";

import { useState } from "react";
import { PIECES } from "@/components/pieces";
import type { Entry } from "@/data/cv";
import type { Words } from "@/lib/content";
import { Bullets, Chips, Empty, More, Photo } from "./cards";

const kindOf = (e: Entry) => (e.note ?? "").trim();
const key = (kind: string) => kind.toLowerCase();

/** Conferences, seminars, webinars and courses as framed cards, with buttons that show one kind at a time. `note` holds the kind. */
export default function Activities({ entries, words }: { entries: Entry[]; words: Words }) {
  const [picked, setPicked] = useState("");
  if (!entries.length) return <Empty>{words.emptyText}</Empty>;

  const kinds = [...new Map(entries.map(kindOf).filter(Boolean).map((k) => [key(k), k]))];
  const shown = picked ? entries.filter((e) => key(kindOf(e)) === picked) : entries;
  return (
    <>
      {kinds.length > 1 && (
        <div className="mb-8 flex flex-wrap gap-2">
          {[["", words.allLabel], ...kinds].map(([id, name]) => (
            <button
              key={id}
              type="button"
              aria-pressed={picked === id}
              onClick={() => setPicked(id)}
              className={`btn-step min-h-11 cursor-pointer rounded-full border px-5 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                picked === id ? "border-brand bg-brand text-white" : "border-line bg-snow text-ink2 hover:border-brand hover:text-brand-deep"
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      )}
      <ol className={`grid gap-5 ${entries.length > 1 ? "md:grid-cols-2" : ""} ${entries.length > 2 ? "xl:grid-cols-3" : ""}`}>
        {shown.map((e) => {
          const kind = kindOf(e);
          const Piece = PIECES[(Math.max(0, kinds.findIndex(([k]) => k === key(kind))) + 2) % PIECES.length];
          return (
            <li key={e.id ?? e.title} className="lift rounded-3xl border border-line bg-snow p-2.5 text-ink2 transition-transform">
              <article className="flex h-full flex-col rounded-2xl border border-brand/40 p-6">
                {e.image_url && <Photo src={e.image_url} alt={`${e.title}, ${e.org}`} className="mb-6 aspect-[16/10] w-full rounded-xl" />}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    {kind && <p className="font-medium text-brand-deep">{kind}</p>}
                    <p className="text-text2">{e.period}</p>
                  </div>
                  <Piece aria-hidden strokeWidth={1.25} className="size-10 shrink-0 text-brand" />
                </div>
                <h2 className="mt-5 text-balance break-words text-2xl font-bold leading-[1.15] tracking-[-0.02em]">{e.title}</h2>
                {e.org && <p className="mt-3 font-medium">{e.org}</p>}
                {e.place && <p className="mt-0.5 text-text2">{e.place}</p>}
                <Bullets items={e.bullets} />
                <Chips items={e.tags} />
                <More href={e.link}>{words.certificateLabel}</More>
              </article>
            </li>
          );
        })}
      </ol>
    </>
  );
}
