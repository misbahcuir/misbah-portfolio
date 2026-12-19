import { ArrowRight, ArrowUpRight, Download, FileText, Mail } from "lucide-react";
import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { Tilt3D } from "@/components/home/Scroll3D";
import Seats from "@/components/home/Seats";
import { PIECES } from "@/components/pieces";
import { SidePhoto } from "@/components/pages/cards";
import ProfileIcon from "@/components/ProfileIcon";
import Rich, { RichLine } from "@/components/Rich";
import SmartLink from "@/components/SmartLink";
import { Table } from "@/components/three/scenes";
import type { Block, BlockOf, Content } from "@/lib/content";

const container = "mx-auto w-full max-w-7xl px-5 sm:px-8";
export const h2 = "text-3xl font-bold leading-[1.1] tracking-[-0.02em] text-ink2 sm:text-4xl lg:text-5xl";
const textLink =
  "inline-flex min-h-11 items-center gap-2 font-medium text-brand hover:text-brand-deep focus-visible:outline-2 focus-visible:outline-brand";
const chip = "rounded-full border border-line bg-snow px-4 py-1.5 text-[15px] text-ink2";

function Photo({ src, alt, className }: { src: string; alt: string; className: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" className={`object-cover ${className}`} />;
}

/** The frame every section shares. The section's name is its heading, or sits small above a title of its own. */
export function Chapter({ wash, block, children }: { wash: boolean; block: Block; children: ReactNode }) {
  const more = "linkLabel" in block && block.type !== "text" && block.type !== "contact" && block.link && block.linkLabel ? block : null;
  const titled = "title" in block && !!block.title;
  return (
    <section
      id={block.id}
      className={`overflow-clip py-16 sm:py-24 lg:py-28 ${wash ? "bg-wash" : "bg-snow"}`}
      aria-labelledby={`${block.id}-label`}
    >
      <div className={container}>
        {block.type !== "about" && (
          <div className="flex flex-wrap items-end justify-between gap-4">
            {titled ? (
              <p id={`${block.id}-label`} className="font-medium text-brand">
                {block.label}
              </p>
            ) : (
              <h2 id={`${block.id}-label`} className={h2}>
                {block.label}
              </h2>
            )}
            {more && (
              <SmartLink href={more.link} className={textLink}>
                {more.linkLabel}
                <ArrowRight className="arrow-nudge size-4" aria-hidden />
              </SmartLink>
            )}
          </div>
        )}
        <div className={titled ? "mt-3" : block.type === "about" ? "" : "mt-8 sm:mt-10"}>{children}</div>
      </div>
    </section>
  );
}

type Extras = { cv?: { file: string; label: string }; profile?: { text: string; link: string } };

/** A pill whose round badge carries the site's mark. Pointing at it spreads the badge's colour over the whole button. */
function ProfileButton({ text, link }: { text: string; link: string }) {
  return (
    <SmartLink
      href={link}
      className="group btn-step relative isolate inline-flex min-h-14 items-center gap-3 overflow-hidden rounded-full border border-brand bg-snow py-1.5 pl-1.5 pr-6 font-medium text-brand-deep hover:text-white focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <span className="relative grid size-11 shrink-0 place-items-center text-white">
        <span
          aria-hidden
          className="absolute inset-0 -z-10 rounded-full bg-brand-deep transition-transform duration-500 ease-out group-hover:scale-[14] group-focus-visible:scale-[14] motion-reduce:transition-none"
        />
        <ProfileIcon href={link} className="size-5" />
      </span>
      {text}
      <ArrowUpRight
        aria-hidden
        className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
      />
    </SmartLink>
  );
}

function About({ b, cv, profile }: { b: BlockOf<"about"> } & Extras) {
  return (
    <>
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="relative aspect-square overflow-hidden rounded-3xl border-[6px] border-brand bg-snow lg:col-span-5 lg:aspect-auto lg:min-h-[32rem]">
          <Image
            src={b.image || "/profile-hero.png"}
            alt="Portrait"
            fill
            unoptimized={!!b.image}
            sizes="(min-width: 1024px) 40vw, 100vw"
            className={b.image ? "object-cover" : "object-contain object-bottom pt-8"}
          />
        </div>
        <div className="lg:col-span-7 lg:self-center">
          <h2 id={`${b.id}-label`} className="text-5xl font-bold leading-none tracking-[-0.04em] text-ink2 sm:text-6xl lg:text-7xl">
            {b.label}
          </h2>
          <div className="mt-7 space-y-5 text-xl leading-relaxed text-text2 lg:text-2xl lg:leading-relaxed">
            {b.body.map((p, i) => (
              <Rich key={i} text={p} />
            ))}
          </div>
          {(cv?.file || profile) && (
            <div className="mt-8 flex flex-wrap gap-3">
              {cv?.file && (
                <a
                  href={cv.file}
                  className="btn-step inline-flex min-h-14 items-center gap-2 rounded-full bg-brand px-6 font-medium text-white hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  <Download className="size-4" aria-hidden />
                  {cv.label}
                </a>
              )}
              {profile && <ProfileButton {...profile} />}
            </div>
          )}
        </div>
      </div>
      <FactCards facts={b.facts} />
    </>
  );
}

const SHEETS = ["bg-brand-deep text-white", "border border-line bg-snow text-ink2", "bg-brand text-white", "bg-brand-soft text-ink2"];

/** One large card per fact. Each slides over the one before it and leaves its top edge showing. */
function FactCards({ facts }: { facts: BlockOf<"about">["facts"] }) {
  if (!facts.length) return null;
  return (
    <ol className="mt-16 space-y-6 lg:mt-24 lg:space-y-10">
      {facts.map((f, i) => {
        const Piece = PIECES[i % PIECES.length];
        const dark = i % 2 === 0;
        return (
          <li key={i} className="sticky top-[calc(1.25rem+var(--i)*0.9rem)] lg:top-[calc(6rem+var(--i)*1.25rem)]" style={{ "--i": Math.min(i, 5) } as CSSProperties}>
            <Tilt3D>
              <article
                className={`relative isolate flex min-h-[21rem] flex-col overflow-hidden rounded-3xl shadow-[0_-12px_40px_-18px_rgb(15_27_29/0.3)] lg:min-h-[24rem] ${
                  f.image ? "gap-5 p-4 sm:p-5 lg:flex-row lg:gap-12" : "p-7 sm:p-10 lg:p-14"
                } ${SHEETS[i % SHEETS.length]}`}
              >
                {f.image ? (
                  <SidePhoto src={f.image} alt={`${f.term}: ${f.value}`} fill className="max-lg:aspect-[16/10] lg:w-[36%]" />
                ) : (
                  <Piece
                    aria-hidden
                    strokeWidth={0.6}
                    className={`absolute -bottom-10 -right-10 -z-10 size-56 sm:size-72 lg:-bottom-14 lg:right-6 lg:size-[26rem] ${dark ? "text-white/35" : "text-brand/45"}`}
                  />
                )}
                <div className={`flex min-w-0 flex-1 flex-col justify-between gap-8 ${f.image ? "px-3 pb-3 lg:px-0 lg:py-8 lg:pr-10" : ""}`}>
                  <h3 className={`text-lg font-medium lg:text-xl ${dark ? "text-white" : "text-brand-deep"}`}>{f.term}</h3>
                  <div className={f.image ? "" : "lg:max-w-[68%]"}>
                    <p className="text-balance break-words text-[clamp(1.75rem,3.6vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.035em]">{f.value}</p>
                    <Rich text={f.detail} className={`mt-4 max-w-xl text-lg leading-relaxed lg:text-xl ${dark ? "text-white/90" : "text-text2"}`} />
                    {f.link && f.linkLabel && (
                      <SmartLink
                        href={f.link}
                        className={`btn-step mt-7 inline-flex min-h-12 items-center gap-2 rounded-full px-5 text-[15px] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-6 sm:text-base ${
                          dark ? "bg-white text-brand-deep hover:bg-brand-soft focus-visible:outline-white" : "bg-brand text-white hover:bg-brand-deep focus-visible:outline-brand"
                        }`}
                      >
                        {f.linkLabel}
                        <ArrowRight className="arrow-nudge size-4" aria-hidden />
                      </SmartLink>
                    )}
                  </div>
                </div>
              </article>
            </Tilt3D>
          </li>
        );
      })}
    </ol>
  );
}

function Feature({ b }: { b: BlockOf<"feature"> }) {
  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
      <div className="lg:col-span-5">
        <h2 className={h2}>{b.title}</h2>
        <Rich text={b.summary} className="mt-5 max-w-lg text-lg leading-relaxed text-text2" />
        {b.status && <p className="mt-5 inline-flex rounded-full bg-brand-soft px-4 py-1.5 text-[15px] font-medium text-brand-deep">{b.status}</p>}
        {b.questions.length > 0 && (
          <ul className="mt-8 divide-y divide-line border-y border-line">
            {b.questions.map((q, i) => (
              <li key={i} className="py-4 text-lg font-medium leading-snug text-ink2">
                <RichLine text={q} />
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="relative h-[24rem] sm:h-[32rem] lg:col-span-7 lg:-mt-10 lg:h-[36rem]">
        {b.image ? <Photo src={b.image} alt={b.title} className="absolute inset-0 size-full rounded-3xl" /> : <Table />}
      </div>
    </div>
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
      <article className="relative isolate overflow-hidden rounded-3xl bg-brand-deep text-white">
        {b.image ? (
          <Photo src={b.image} alt={[b.title, b.event].filter(Boolean).join(", ")} className="aspect-[4/3] w-full sm:aspect-[21/9]" />
        ) : (
          <Seats className="absolute -right-16 bottom-0 -z-10 size-[26rem] translate-y-1/2 opacity-70 lg:-right-52 lg:size-[54rem]" />
        )}
        <div className="grid gap-10 p-7 sm:p-10 lg:grid-cols-12 lg:p-14">
          <div className={b.figures.length ? "lg:col-span-7" : "pb-40 sm:pb-24 lg:col-span-7 lg:min-h-72 lg:pb-0"}>
            {b.when && <p className="mb-2 text-white/80">{b.when}</p>}
            <h3 className="text-balance text-4xl font-bold leading-[1.06] tracking-[-0.03em] sm:text-5xl lg:text-6xl">{b.title}</h3>
            {b.event && <p className="mt-3 text-lg text-white/90">{b.event}</p>}
            <Rich text={b.line} className="mt-6 max-w-lg text-lg leading-relaxed text-white/85" />
          </div>
          {b.figures.length > 0 && (
            <dl className="grid grid-cols-3 gap-4 self-end lg:col-span-5">
              {b.figures.map((f, i) => (
                <div key={i} className="flex flex-col-reverse justify-end gap-1 border-t border-white/25 pt-4">
                  <dt className="text-sm text-white/80">{f.label}</dt>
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

/** Groups as the squares of a chessboard: two across on wider screens, one under the other on phones. */
function Groups({ b }: { b: BlockOf<"groups"> }) {
  return (
    <dl className="grid overflow-hidden rounded-3xl border border-line sm:grid-cols-2">
      {b.groups.map((g, i) => {
        const Piece = PIECES[i % PIECES.length];
        const phone = i % 2 === 0 ? "max-sm:bg-brand-deep max-sm:text-white" : "max-sm:bg-snow max-sm:text-ink2";
        const wide = (Math.floor(i / 2) + i) % 2 === 0 ? "sm:bg-brand-deep sm:text-white" : "sm:bg-snow sm:text-ink2";
        return (
          <div key={i} className={`p-7 sm:last:odd:col-span-2 lg:p-12 ${phone} ${wide}`}>
            <dt className="flex items-center justify-between gap-4 text-2xl font-bold leading-tight tracking-[-0.02em] lg:text-3xl">
              {g.title}
              <Piece aria-hidden strokeWidth={1.25} className="size-10 shrink-0 lg:size-12" />
            </dt>
            <dd>
              <ul className="mt-6 flex flex-wrap gap-2">
                {g.items.map((s, j) => (
                  <li key={j} className="rounded-full border border-current/30 px-4 py-1.5 text-[15px] lg:text-base">
                    {s}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

function Cards({ b }: { b: BlockOf<"cards"> }) {
  const photos = b.items.some((it) => it.image); // photos stand on the left, so the cards need more width
  return (
    <ul className={`grid gap-5 ${b.items.length > 1 ? (photos ? "lg:grid-cols-2" : "md:grid-cols-2") : ""} ${b.items.length > 2 && !photos ? "lg:grid-cols-3" : ""}`}>
      {b.items.map((it, i) => {
        const alone = b.items.length === 1;
        const card = `group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-snow ${it.image ? "p-3.5 sm:flex-row" : ""}`;
        const inside = (
          <>
            {it.image && <SidePhoto src={it.image} alt="" className={alone ? "sm:w-[36%]" : "sm:w-[42%]"} />}
            <div className={`flex min-w-0 flex-1 flex-col ${it.image ? "px-3 pb-3 pt-5 sm:px-6 sm:py-3" : "p-6 sm:p-7"}`}>
              <h3 className={`flex items-start justify-between gap-4 text-xl font-bold leading-snug text-ink2 group-hover:text-brand-deep ${alone ? "sm:text-3xl" : ""}`}>
                {it.title}
                {it.link && <ArrowUpRight className="arrow-nudge size-5 shrink-0 text-brand" aria-hidden />}
              </h3>
              {it.status && <p className="order-first mb-3 text-[15px] font-medium text-brand">{it.status}</p>}
              <Rich text={it.text} className="mt-3 text-text2" />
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
            <Rich key={i} text={p} />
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

function Contact({ b, wash, content }: { b: BlockOf<"contact">; wash: boolean; content: Content }) {
  return (
    <section id={b.id} className={`${wash ? "bg-wash" : "bg-snow"}`} aria-labelledby={`${b.id}-title`}>
      <div className={`${container} grid items-end gap-10 py-16 sm:py-24 lg:grid-cols-12 lg:py-28`}>
        <div className="lg:col-span-7">
          <h2 id={`${b.id}-title`} className="text-balance break-words text-[clamp(3rem,8vw,7rem)] font-bold leading-none tracking-[-0.045em] text-ink2">
            {b.label}
          </h2>
          <Rich text={b.line} className="mt-6 max-w-md text-xl leading-snug text-text2" />
        </div>
        <div className="lg:col-span-5">
          <ul>
            {content.site.emails.map((e) => (
              <li key={e}>
                <a
                  href={`mailto:${e}`}
                  className="inline-flex min-h-11 items-center gap-3 break-all text-lg text-ink2 hover:text-brand-deep hover:underline focus-visible:outline-2 focus-visible:outline-brand"
                >
                  <Mail className="size-5 shrink-0 text-brand" aria-hidden />
                  {e}
                </a>
              </li>
            ))}
          </ul>
          {b.linkLabel && (
            <SmartLink
              href="/contact"
              className="btn-step mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-brand px-6 font-medium text-white hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              {b.linkLabel}
              <ArrowRight className="arrow-nudge size-4" aria-hidden />
            </SmartLink>
          )}
        </div>
      </div>
    </section>
  );
}

/** What a section shows inside its frame. */
export function inner(b: Exclude<Block, { type: "contact" }>, extras: Extras = {}) {
  switch (b.type) {
    case "about":
      return <About b={b} {...extras} />;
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

/** The home page's sections, in the order set in the dashboard. */
export default function HomeBlocks({ content }: { content: Content }) {
  const { site } = content;
  const first = site.links.find((l) => l.label && l.link);
  const profile = first && { text: `${site.connectLabel} ${first.label}`.trim(), link: first.link };
  return content.home.sections
    .filter((b) => !b.hidden)
    .map((b, i) =>
      b.type === "contact" ? (
        <Contact key={b.id} b={b} wash={i % 2 === 1} content={content} />
      ) : (
        <Chapter key={b.id} wash={i % 2 === 1} block={b}>
          {inner(b, { cv: { file: site.file, label: site.cvButton }, profile })}
        </Chapter>
      ),
    );
}
