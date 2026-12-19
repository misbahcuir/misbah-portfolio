"use client";

import { ArrowDown } from "lucide-react";

/** Tells people there is more below a full-height first screen. Pressing it goes there. Beside the pause button on phones, in the middle on wide screens. */
export default function ScrollHint({ label, dark = false }: { label: string; dark?: boolean }) {
  if (!label) return null;
  return (
    <button
      type="button"
      onClick={(e) => {
        const hero = e.currentTarget.closest("section");
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (hero) window.scrollTo({ top: hero.getBoundingClientRect().bottom + window.scrollY, behavior: calm ? "auto" : "smooth" });
      }}
      className={`absolute bottom-4 left-[4.75rem] z-20 inline-flex min-h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 max-[359px]:hidden sm:text-[15px] lg:left-1/2 lg:-translate-x-1/2 lg:px-4 ${
        dark ? "text-white/90 hover:text-white focus-visible:outline-white" : "text-ink2 hover:text-brand-deep focus-visible:outline-brand"
      }`}
    >
      {label}
      <ArrowDown className={`scroll-hint size-4 ${dark ? "" : "text-brand"}`} aria-hidden />
    </button>
  );
}
