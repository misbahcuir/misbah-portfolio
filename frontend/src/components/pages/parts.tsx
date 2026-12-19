import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Chapter, inner } from "@/components/home/HomeBlocks";
import SmartLink from "@/components/SmartLink";
import { navItems, type Block, type Content } from "@/lib/content";

export const container = "mx-auto w-full max-w-7xl px-5 sm:px-8";

/** A photo set in the dashboard, cropped to fill the box given by `className`. */
export function Photo({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" className={`object-cover ${className}`} />;
}

export function Bullets({ items, dark = false }: { items?: string[]; dark?: boolean }) {
  if (!items?.length) return null;
  return (
    <ul className={`mt-6 space-y-3 leading-relaxed ${dark ? "text-white/85" : "text-text2"}`}>
      {items.map((b, i) => (
        <li key={i} className={`relative pl-6 before:absolute before:left-0 before:top-[0.8em] before:h-0.5 before:w-3 ${dark ? "before:bg-white/50" : "before:bg-brand"}`}>
          {b}
        </li>
      ))}
    </ul>
  );
}

export function Chips({ items, dark = false }: { items?: string[]; dark?: boolean }) {
  if (!items?.length) return null;
  return (
    <ul className="mt-6 flex flex-wrap gap-2">
      {items.map((t, i) => (
        <li key={i} className={`rounded-full border px-4 py-1.5 text-[15px] ${dark ? "border-white/30" : "border-line bg-snow text-ink2"}`}>
          {t}
        </li>
      ))}
    </ul>
  );
}

export function More({ href, dark = false, children }: { href?: string | null; dark?: boolean; children: ReactNode }) {
  if (!href) return null;
  return (
    <SmartLink
      href={href}
      className={`mt-5 inline-flex min-h-11 items-center gap-2 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 ${
        dark ? "text-white underline underline-offset-4 focus-visible:outline-white" : "text-brand hover:text-brand-deep focus-visible:outline-brand"
      }`}
    >
      {children} <ArrowUpRight className="size-4" aria-hidden />
    </SmartLink>
  );
}

export const Empty = ({ children }: { children: ReactNode }) => <p className="py-10 text-center text-text2">{children}</p>;

/** Sections added to an inner page in the dashboard. They look the same as on the home page. */
export function ExtraSections({ blocks }: { blocks: Block[] }) {
  return blocks
    .filter((b) => !b.hidden)
    .map((b, i) =>
      b.type === "contact" ? null : (
        <Chapter key={b.id} wash={i % 2 === 0} block={b}>
          {inner(b)}
        </Chapter>
      ),
    );
}

/** The way on to the next page in the menu. */
export function NextPage({ content, href }: { content: Content; href: string }) {
  const { pages, contact } = navItems(content);
  const all = contact ? [...pages, contact] : pages;
  const i = all.findIndex((p) => p.href === href);
  const next = i < 0 ? undefined : all[i + 1];
  if (!next) return null;
  return (
    <Link
      href={next.href}
      className="group block bg-brand text-white transition-colors duration-200 hover:bg-brand-deep focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
    >
      <span className={`${container} flex items-center justify-between gap-6 py-14 sm:py-20`}>
        <span>
          <span className="block text-white/85">{content.site.nextLabel}</span>
          <span className="mt-1 block text-[clamp(2.75rem,9vw,7.5rem)] font-bold leading-none tracking-[-0.04em]">{next.label}</span>
        </span>
        <ArrowRight className="size-12 shrink-0 transition-transform duration-200 group-hover:translate-x-2 motion-reduce:transition-none sm:size-20" strokeWidth={1.5} aria-hidden />
      </span>
    </Link>
  );
}
