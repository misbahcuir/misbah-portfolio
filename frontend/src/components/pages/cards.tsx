import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import Rich from "@/components/Rich";
import SmartLink from "@/components/SmartLink";

// Small parts the entry cards share.

/** A photo set in the dashboard, cropped to fill the box given by `className`. */
export function Photo({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" className={`object-cover ${className}`} />;
}

/**
 * A card's photo: set inside the card with room round it and rounded corners. On top on a phone, on the left from
 * tablets up, where the card is a row. `fill` stretches it to the card's height instead of keeping its 4 to 3 shape.
 */
export function SidePhoto({ src, alt, fill = false, className = "" }: { src: string; alt: string; fill?: boolean; className?: string }) {
  return (
    <div className={`relative aspect-[4/3] w-full shrink-0 self-start overflow-hidden rounded-2xl ${fill ? "lg:aspect-auto lg:self-stretch" : ""} ${className}`}>
      <Photo src={src} alt={alt} className="absolute inset-0 size-full" />
    </div>
  );
}

/** What was done, as the dashboard's editor has it: plain paragraphs, or bullets where they were chosen. */
export const Lines = ({ items, dark = false }: { items?: string[]; dark?: boolean }) => (
  <Rich text={items} className={`mt-6 max-w-[42rem] leading-relaxed ${dark ? "text-white/85" : "text-text2"}`} />
);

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
