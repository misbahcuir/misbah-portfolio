import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Chapter, inner } from "@/components/home/HomeBlocks";
import { navItems, type Block, type Content } from "@/lib/content";

export const container = "mx-auto w-full max-w-7xl px-5 sm:px-8";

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
