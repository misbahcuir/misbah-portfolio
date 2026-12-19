"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { PIECES } from "@/components/pieces";
import type { NavItem, Words } from "@/lib/content";

export default function Navbar({ words, pages, contact }: { words: Words; pages: NavItem[]; contact: NavItem | null }) {
  const pathname = usePathname();
  // The menu is "open for" the page it was opened on, so navigating closes it automatically.
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = openFor === pathname;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenFor(null);
    window.addEventListener("keydown", onKey);
    // The page behind stays still and out of reach; a window grown to desktop size closes the menu.
    const root = document.documentElement;
    const behind = document.querySelectorAll<HTMLElement>("main, footer");
    const wide = window.matchMedia("(min-width: 1024px)");
    const onWide = () => wide.matches && setOpenFor(null);
    root.style.overflow = "hidden";
    behind.forEach((el) => (el.inert = true));
    wide.addEventListener("change", onWide);
    return () => {
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
      root.style.overflow = "";
      behind.forEach((el) => (el.inert = false));
    };
  }, [open]);

  // The admin area has its own layout.
  if (pathname.startsWith("/admin")) return null;

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const links = [{ href: "/", label: words.homeLabel }, ...pages];
  const menu = [...links, ...(contact ? [contact] : [])];

  return (
    <header className="relative z-50">
      {/* Desktop: a rounded bar that floats over the page. */}
      <nav
        aria-label="Main"
        className="fixed inset-x-8 top-4 mx-auto hidden h-16 max-w-6xl items-center justify-between gap-4 rounded-full border border-line bg-snow pl-7 pr-2.5 shadow-[0_12px_32px_-14px_rgb(15_27_29/0.4)] lg:flex"
      >
        <Link
          href="/"
          className="text-lg font-bold tracking-tight text-ink2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
        >
          {words.shortName}
        </Link>

        <ul className="flex items-center gap-1">
          {links.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`rounded-full px-2.5 py-2 text-[15px] xl:px-4 transition-colors focus-visible:outline-2 focus-visible:outline-brand ${
                  isActive(item.href) ? "bg-brand-soft text-brand-deep" : "text-text2 hover:text-brand"
                }`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        {contact && (
          <Link
            href={contact.href}
            className="inline-flex min-h-11 items-center rounded-full bg-brand px-5 text-[15px] font-medium text-white transition-colors hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand active:translate-y-px"
          >
            {contact.label}
          </Link>
        )}
      </nav>

      {/* Phones and tablets: no bar, one button within reach of the thumb. It opens a menu that fills the screen. */}
      <button
        type="button"
        className={`fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-5 z-50 flex h-14 items-center justify-center gap-3 rounded-full border border-white/50 bg-brand-deep text-base font-medium text-white shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand active:translate-y-px sm:right-8 lg:hidden ${
          open ? "w-14" : "px-6"
        }`}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : words.menuLabel}
        onClick={() => setOpenFor(open ? null : pathname)}
      >
        {open ? (
          <X className="size-6" aria-hidden />
        ) : (
          <>
            {words.menuLabel}
            <span aria-hidden className="grid size-4 grid-cols-2 overflow-hidden rounded-[3px]">
              <i className="bg-white" />
              <i className="bg-white/30" />
              <i className="bg-white/30" />
              <i className="bg-white" />
            </span>
          </>
        )}
      </button>

      {/* The menu: rows coloured like a chessboard, opening out of the button. */}
      {open && (
        <div id="mobile-menu" className="menu-open fixed inset-0 z-40 overflow-y-auto overscroll-contain bg-brand-deep lg:hidden">
          <ul className="flex min-h-full flex-col">
            {menu.map((item, i) => {
              const active = isActive(item.href);
              const Piece = PIECES[i % PIECES.length];
              const dark = i % 2 === 0;
              return (
                <li key={item.href} className={`flex flex-1 ${dark ? "bg-brand-deep text-white" : "bg-snow text-ink2"}`}>
                  <Link
                    href={item.href}
                    onClick={() => setOpenFor(null)}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-14 w-full items-center px-5 focus-visible:outline-2 focus-visible:-outline-offset-4 sm:px-8 ${
                      dark ? "focus-visible:outline-white" : "focus-visible:outline-brand"
                    }`}
                  >
                    <span style={{ "--d": `${0.12 + i * 0.05}s` } as React.CSSProperties} className="enter flex items-center gap-4">
                      <Piece
                        aria-hidden
                        strokeWidth={1.5}
                        className={`size-[clamp(1.5rem,7vw,2.25rem)] shrink-0 ${dark ? "text-white" : "text-brand"} ${active ? "fill-current" : ""}`}
                      />
                      <span
                        className={`font-[family-name:var(--font-titles,var(--font-code))] text-[clamp(1.375rem,min(6.6vw,4.4svh),2.25rem)] font-bold lowercase leading-none tracking-[-0.06em] ${
                          active ? "underline decoration-2 underline-offset-[0.18em]" : ""
                        }`}
                      >
                        {item.label}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </header>
  );
}
