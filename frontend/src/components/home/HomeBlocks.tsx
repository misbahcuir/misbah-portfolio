import { ArrowRight, ArrowUpRight, FileText, Mail } from "lucide-react";
import type { ReactNode } from "react";
import ContactForm from "@/components/ContactForm";
import GlobeLive from "@/components/home/GlobeLive";
import { DriftNumber, Tilt3D } from "@/components/home/Scroll3D";
import SmartLink from "@/components/SmartLink";
import type { Block, BlockOf, Content } from "@/lib/content";

const container = "mx-auto w-full max-w-7xl px-5 sm:px-8";
const h2 = "text-3xl font-bold leading-[1.1] tracking-[-0.02em] text-ink2 sm:text-4xl lg:text-5xl";
const textLink =
  "inline-flex min-h-11 items-center gap-2 font-medium text-brand hover:text-brand-deep focus-visible:outline-2 focus-visible:outline-brand";
const chip = "rounded-full border border-line bg-snow px-4 py-1.5 text-[15px] text-ink2";

function Photo({ src, alt, className }: { src: string; alt: string; className: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" className={`object-cover ${className}`} />;
}

/** The frame every section shares: set like a numbered chapter, a big outlined number drifting behind the name. */
export function Chapter({ n, wash = n % 2 === 0, block, children }: { n: number; wash?: boolean; block: Block; children: ReactNode }) {
  const number = String(n).padStart(2, "0");
  const more = "linkLabel" in block && block.type !== "text" && block.link && block.linkLabel ? block : null;
  return (
    <section
      id={block.id}
      className={`relative isolate scroll-mt-20 overflow-hidden py-20 sm:py-28 ${wash ? "bg-wash" : "bg-snow"}`}
      aria-labelledby={`${block.id}-label`}
    >
      <div className={container}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="relative min-w-0 flex-1">
            <div className="absolute -top-10 right-0 -z-10 sm:-top-16">
              <DriftNumber n={number} />
            </div>
            <p className="flex items-center gap-3 text-sm font-medium text-brand">
              <span className="tabular-nums">{number}</span>
              <span className="h-px w-10 bg-brand/40" aria-hidden />
              <span id={`${block.id}-label`}>{block.label}</span>
            </p>
          </div>
          {more && (
            <SmartLink href={more.link} className={textLink}>
              {more.linkLabel}
              <ArrowRight className="arrow-nudge size-4" aria-hidden />
            </SmartLink>
          )}
        </div>
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}

function About({ b }: { b: BlockOf<"about"> }) {
  const side = b.facts.length > 0 || b.image;
  return (
    <Tilt3D>
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
        <div className={`space-y-5 text-xl leading-relaxed text-ink2 sm:text-2xl ${side ? "lg:col-span-7" : "max-w-4xl lg:col-span-12"}`}>
          {b.body.map((p, i) => (
            <p key={i} className={i ? "text-text2" : ""}>
              {p}
            </p>
          ))}
        </div>
        {side && (
          <div className="space-y-8 lg:col-span-5">
            {b.image && <Photo src={b.image} alt={b.label} className="aspect-[4/3] w-full rounded-3xl" />}
            {b.facts.length > 0 && (
              <dl className="divide-y divide-line border-y border-line">
                {b.facts.map((f, i) => (
                  <div key={i} className="grid grid-cols-[6.5rem_1fr] gap-4 py-5">
                    <dt className="break-words pt-0.5 text-sm text-muted2">{f.term}</dt>
                    <dd>
                      <p className="font-medium text-ink2">{f.value}</p>
                      {f.detail && <p className="mt-0.5 text-sm text-text2">{f.detail}</p>}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        )}
      </div>
    </Tilt3D>
  );
}

function Feature({ b }: { b: BlockOf<"feature"> }) {
  return (
    <Tilt3D>
      <article className="grid overflow-hidden rounded-3xl border border-line bg-snow lg:grid-cols-2">
        <div className="flex flex-col p-7 sm:p-10">
          {b.status && (
            <p className="mb-5 inline-flex items-center gap-2 self-start rounded-full bg-brand-soft px-3 py-1 text-sm font-medium text-brand-deep">
              <span className="size-1.5 rounded-full bg-brand motion-safe:animate-pulse" aria-hidden />
              {b.status}
            </p>
          )}
          <h2 className={h2}>{b.title}</h2>
          {b.summary && <p className="mt-4 max-w-lg whitespace-pre-line text-text2">{b.summary}</p>}
          {b.questions.length > 0 && (
            <ol className="mt-8 space-y-3 border-t border-line pt-6">
              {b.questions.map((q, i) => (
                <li key={i} className="flex gap-4 text-ink2">
                  <span className="text-sm font-medium leading-6 text-brand tabular-nums">Q{i + 1}</span>
                  <span>{q}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
        <div className="relative min-h-[320px] bg-[radial-gradient(circle_at_50%_45%,var(--brand-soft),var(--site-wash)_70%)] sm:min-h-[420px]">
          {b.image ? <Photo src={b.image} alt={b.title} className="absolute inset-0 size-full" /> : <GlobeLive className="absolute inset-0" />}
        </div>
      </article>
    </Tilt3D>
  );
}

function Papers({ b }: { b: BlockOf<"papers"> }) {
  return (
    <ul className="space-y-5">
      {b.items.map((it, i) => {
        const card = "group grid gap-6 rounded-3xl border border-line bg-snow p-7 sm:p-10 lg:grid-cols-12";
        const inside = (
          <>
            <div className="flex items-start gap-4 lg:col-span-3 lg:flex-col lg:justify-between">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand text-white">
                <FileText className="size-5" aria-hidden />
              </span>
              <div>
                {it.kind && <p className="text-sm font-medium text-brand">{it.kind}</p>}
                {it.year && <p className="text-4xl font-bold tracking-[-0.03em] text-ink2 tabular-nums">{it.year}</p>}
              </div>
            </div>
            <div className="min-w-0 lg:col-span-9">
              <h3 className="break-words text-2xl font-bold leading-snug tracking-[-0.01em] text-ink2 group-hover:text-brand-deep sm:text-3xl">
                {it.title}
              </h3>
              {it.authors && <p className="mt-4 text-text2">{it.authors}</p>}
              <p className="mt-1 flex items-center justify-between gap-4 text-sm text-muted2">
                <span className="italic">{it.venue}</span>
                {it.link && <ArrowUpRight className="arrow-nudge size-5 shrink-0 text-brand" aria-hidden />}
              </p>
            </div>
          </>
        );
        return (
          <li key={i}>
            <Tilt3D>
              {it.link ? (
                <SmartLink
                  href={it.link}
                  className={`lift ${card} hover:border-brand/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand`}
                >
                  {inside}
                </SmartLink>
              ) : (
                <div className={card}>{inside}</div>
              )}
            </Tilt3D>
          </li>
        );
      })}
    </ul>
  );
}

function Highlight({ b }: { b: BlockOf<"highlight"> }) {
  return (
    <Tilt3D>
      <article className="overflow-hidden rounded-3xl bg-brand-deep text-white">
        {b.image && <Photo src={b.image} alt={`${b.title}, ${b.event}`} className="aspect-[4/3] w-full sm:aspect-[21/9]" />}
        <div className="grid gap-10 p-7 sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-sm text-white/75">{b.when}</p>
            <h3 className="mt-2 text-3xl font-bold leading-tight tracking-[-0.02em] sm:text-4xl">{b.title}</h3>
            <p className="mt-1 text-lg text-white/90">{b.event}</p>
            {b.line && <p className="mt-6 max-w-md whitespace-pre-line text-white/80">{b.line}</p>}
          </div>
          {b.figures.length > 0 && (
            <dl className="grid grid-cols-3 gap-4 self-end lg:col-span-5">
              {b.figures.map((f, i) => (
                <div key={i} className="flex flex-col-reverse justify-end gap-1 border-t border-white/25 pt-4">
                  <dt className="text-sm text-white/75">{f.label}</dt>
                  <dd className="text-3xl font-bold tracking-[-0.03em] tabular-nums sm:text-4xl">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </article>
    </Tilt3D>
  );
}

function Groups({ b }: { b: BlockOf<"groups"> }) {
  return (
    <Tilt3D>
      <dl className="border-t border-line">
        {b.groups.map((g, i) => (
          <div key={i} className="grid gap-4 border-b border-line py-7 lg:grid-cols-12 lg:gap-10">
            <dt className="text-xl font-bold tracking-[-0.01em] text-ink2 sm:text-2xl lg:col-span-4">{g.title}</dt>
            <dd className="flex flex-wrap content-start gap-2 lg:col-span-8">
              {g.items.map((s, j) => (
                <span key={j} className={chip}>
                  {s}
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </Tilt3D>
  );
}

function Cards({ b }: { b: BlockOf<"cards"> }) {
  return (
    <ul className={`grid gap-5 ${b.items.length > 1 ? "md:grid-cols-2" : ""} ${b.items.length > 2 ? "lg:grid-cols-3" : ""}`}>
      {b.items.map((it, i) => {
        // A card on its own sets its photo beside the text instead of filling the screen with it.
        const alone = b.items.length === 1;
        const card = `group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-snow ${alone ? "lg:flex-row" : ""}`;
        const inside = (
          <>
            {it.image && <Photo src={it.image} alt="" className={`aspect-[4/3] w-full ${alone ? "lg:w-1/2" : ""}`} />}
            <div className="flex flex-1 flex-col p-6 sm:p-7">
              <h3 className="flex items-start justify-between gap-4 text-xl font-bold leading-snug text-ink2 group-hover:text-brand-deep">
                {it.title}
                {it.link && <ArrowUpRight className="arrow-nudge size-5 shrink-0 text-brand" aria-hidden />}
              </h3>
              {it.text && <p className="mt-3 whitespace-pre-line text-text2">{it.text}</p>}
              {it.tags.length > 0 && <p className="mt-auto pt-5 text-sm text-muted2">{it.tags.join(", ")}</p>}
            </div>
          </>
        );
        return (
          <li key={i}>
            {it.link ? (
              <SmartLink
                href={it.link}
                className={`lift ${card} hover:border-brand/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand`}
              >
                {inside}
              </SmartLink>
            ) : (
              <div className={card}>{inside}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Photos({ b }: { b: BlockOf<"photos"> }) {
  const items = b.items.filter((p) => p.image);
  return (
    <ul className={`grid gap-5 ${items.length > 1 ? "sm:grid-cols-2" : ""} ${items.length > 2 ? "lg:grid-cols-3" : ""}`}>
      {items.map((p, i) => (
        <li key={i}>
          <figure>
            <Photo src={p.image} alt={p.caption} className={`w-full rounded-3xl ${items.length === 1 ? "aspect-[16/9]" : "aspect-[4/3]"}`} />
            {p.caption && <figcaption className="mt-3 text-[15px] text-text2">{p.caption}</figcaption>}
          </figure>
        </li>
      ))}
    </ul>
  );
}

function Text({ b }: { b: BlockOf<"text"> }) {
  return (
    <div className={`grid items-center gap-10 ${b.image ? "lg:grid-cols-2 lg:gap-14" : "max-w-4xl"}`}>
      <div>
        {b.title && <h2 className={h2}>{b.title}</h2>}
        <div className="mt-5 space-y-4 text-lg leading-relaxed text-text2">
          {b.body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        {b.link && b.linkLabel && (
          <SmartLink href={b.link} className={`${textLink} mt-5`}>
            {b.linkLabel}
            <ArrowRight className="arrow-nudge size-4" aria-hidden />
          </SmartLink>
        )}
      </div>
      {b.image && <Photo src={b.image} alt={b.title || b.label} className="aspect-[4/3] w-full rounded-3xl" />}
    </div>
  );
}

function Contact({ b, content }: { b: BlockOf<"contact">; content: Content }) {
  return (
    <section id={b.id} className="scroll-mt-20 overflow-hidden bg-snow pb-20 pt-14 sm:pb-24" aria-labelledby={`${b.id}-title`}>
      <h2 id={`${b.id}-title`} className="sr-only">
        {b.label}
      </h2>
      <div aria-hidden className="flex w-max select-none text-brand">
        {[0, 1].map((half) => (
          <div key={half} className="marquee-track flex shrink-0 items-center">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} className="flex items-center whitespace-nowrap text-[clamp(3.5rem,10vw,8.5rem)] font-bold leading-[1.1] tracking-[-0.04em]">
                {b.label}
                <span className="mx-[0.35em] inline-block size-[0.18em] rounded-full bg-brand/40" />
              </span>
            ))}
          </div>
        ))}
      </div>

      <div className={`${container} mt-12 grid gap-10 lg:grid-cols-12`}>
        <div className="lg:col-span-5">
          <p className="max-w-sm text-xl font-medium leading-snug text-ink2 sm:text-2xl">{b.line}</p>
          {content.site.emails.length > 0 && (
            <>
              <p className="mt-8 text-sm text-muted2">{b.emailLabel}</p>
              <ul className="mt-1 space-y-1">
                {content.site.emails.map((e) => (
                  <li key={e}>
                    <a href={`mailto:${e}`} className="inline-flex min-h-11 items-center gap-3 break-all text-lg text-ink2 hover:text-brand hover:underline">
                      <Mail className="size-5 shrink-0 text-brand" aria-hidden />
                      {e}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
        <div className="rounded-3xl border border-line bg-wash p-6 sm:p-8 lg:col-span-7">
          <ContactForm title={content.contact.formTitle} text={content.contact.formText} />
        </div>
      </div>
    </section>
  );
}

/** What a section shows inside its frame. */
export function inner(b: Exclude<Block, { type: "contact" }>) {
  switch (b.type) {
    case "about":
      return <About b={b} />;
    case "feature":
      return <Feature b={b} />;
    case "papers":
      return <Papers b={b} />;
    case "highlight":
      return <Highlight b={b} />;
    case "groups":
      return <Groups b={b} />;
    case "tags":
      return (
        <ul className="flex flex-wrap gap-3">
          {b.items.map((t, i) => (
            <li key={i} className={chip}>
              {t}
            </li>
          ))}
        </ul>
      );
    case "cards":
      return <Cards b={b} />;
    case "photos":
      return <Photos b={b} />;
    case "text":
      return <Text b={b} />;
  }
}

/** The home page's sections, in the order set in the dashboard. They number themselves; Contact has no number. */
export default function HomeBlocks({ content }: { content: Content }) {
  const shown = content.home.sections.filter((b) => !b.hidden);
  return shown.map((b, i) => {
    if (b.type === "contact") return <Contact key={b.id} b={b} content={content} />;
    const n = shown.slice(0, i + 1).filter((x) => x.type !== "contact").length;
    return (
      <Chapter key={b.id} n={n} block={b}>
        {inner(b)}
      </Chapter>
    );
  });
}
