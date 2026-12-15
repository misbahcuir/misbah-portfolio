import { ArrowUpRight } from "lucide-react";
import SmartLink from "@/components/SmartLink";
import type { Block } from "@/lib/content";
import Reveal from "./Reveal";

const tag = "rounded-full border border-rule px-3 py-1 font-mono text-[11px] text-muted";
const more = "inline-flex min-h-11 items-center gap-1 text-sm underline-offset-4 transition hover:text-accent hover:underline";

function Photo({ src, alt }: { src: string; alt: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" className="aspect-[4/3] w-full rounded-2xl object-cover" />;
}

function Body({ b }: { b: Block }) {
  switch (b.type) {
    case "tags":
      return (
        <ul className="flex flex-wrap gap-3">
          {b.items.map((t, i) => (
            <li key={i} className="rounded-full border border-accent/40 px-4 py-2 font-serif text-lg text-accent">
              {t}
            </li>
          ))}
        </ul>
      );
    case "groups":
      return (
        <dl className="grid gap-8 sm:grid-cols-2">
          {b.groups.map((g, i) => (
            <div key={i}>
              <dt className="font-serif text-xl">{g.title}</dt>
              <dd className="mt-3 flex flex-wrap gap-2">
                {g.items.map((t, j) => (
                  <span key={j} className={tag}>
                    {t}
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      );
    case "cards":
      return (
        <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2">
          {b.items.map((it, i) => (
            <li key={i}>
              {it.image && <Photo src={it.image} alt="" />}
              <h3 className="mt-4 font-serif text-2xl leading-snug">{it.title}</h3>
              {it.text && <p className="mt-2 whitespace-pre-line leading-relaxed text-muted">{it.text}</p>}
              {it.tags.length > 0 && (
                <p className="mt-3 flex flex-wrap gap-2">
                  {it.tags.map((t, j) => (
                    <span key={j} className={tag}>
                      {t}
                    </span>
                  ))}
                </p>
              )}
              {it.link && (
                <SmartLink href={it.link} className={`${more} mt-2`}>
                  Learn more <ArrowUpRight className="size-4" aria-hidden />
                </SmartLink>
              )}
            </li>
          ))}
        </ul>
      );
    case "photos":
      return (
        <ul className="grid gap-6 sm:grid-cols-2">
          {b.items
            .filter((p) => p.image)
            .map((p, i) => (
              <li key={i}>
                <figure>
                  <Photo src={p.image} alt={p.caption} />
                  {p.caption && <figcaption className="mt-2 text-sm text-muted">{p.caption}</figcaption>}
                </figure>
              </li>
            ))}
        </ul>
      );
    case "text":
      return (
        <div className={`grid gap-8 ${b.image ? "md:grid-cols-2 md:gap-12" : "max-w-3xl"}`}>
          <div>
            {b.title && <h3 className="font-serif text-2xl leading-snug sm:text-3xl">{b.title}</h3>}
            <div className="mt-4 space-y-4 leading-relaxed">
              {b.body.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            {b.link && b.linkLabel && (
              <SmartLink href={b.link} className={`${more} mt-3`}>
                {b.linkLabel} <ArrowUpRight className="size-4" aria-hidden />
              </SmartLink>
            )}
          </div>
          {b.image && <Photo src={b.image} alt={b.title || b.label} />}
        </div>
      );
    default:
      return null; // sections made for the home page can't be added here
  }
}

/** Extra sections under an inner page's main content. */
export default function PageBlocks({ blocks }: { blocks: Block[] }) {
  return blocks
    .filter((b) => !b.hidden)
    .map((b) => (
      <Reveal key={b.id} className="mt-20 border-t border-rule pt-10">
        <h2 className="mb-6 font-mono text-xs uppercase tracking-[0.2em] text-muted">{b.label}</h2>
        <Body b={b} />
      </Reveal>
    ));
}
