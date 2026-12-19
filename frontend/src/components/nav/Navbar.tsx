"use client";

import { ArrowRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { NavItem } from "@/lib/content";

export default function Navbar({ name, pages, contact }: { name: string; pages: NavItem[]; contact: NavItem | null }) {
  const pathname = usePathname();
  // The menu is "open for" the page it was opened on, so navigating closes it automatically.
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = openFor === pathname;
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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

  const isActive = (href: string) => pathname.startsWith(href);
  const menu = [{ href: "/", label: "Home" }, ...pages, ...(contact ? [contact] : [])];

  return (
    <header
      className={`sticky top-0 z-50 transition-shadow duration-200 ${open ? "bg-brand-deep lg:bg-snow" : "bg-snow"} ${
        scrolled && !open ? "shadow-[0_1px_0_var(--site-line)]" : ""
      }`}
    >
      <nav aria-label="Main" className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        <Link
          href="/"
          onClick={() => setOpenFor(null)}
          className={`text-lg font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 ${
            open ? "text-white focus-visible:outline-white" : "text-ink2 focus-visible:outline-brand"
          }`}
        >
          {name}
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {pages.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-brand ${
                  isActive(item.href) ? "bg-brand-soft text-brand-deep" : "text-text2 hover:text-brand"
                }`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          {contact && (
            <Link
              href={contact.href}
              className={`${open ? "hidden" : "hidden sm:inline-flex"} min-h-11 items-center rounded-full bg-brand px-5 text-[15px] font-medium text-white transition-colors hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand active:translate-y-px`}
            >
              {contact.label}
            </Link>
          )}
          <button
            type="button"
            className={`grid size-12 place-items-center rounded-full border focus-visible:outline-2 lg:hidden ${
              open ? "border-white/40 text-white focus-visible:outline-white" : "border-line text-ink2 focus-visible:outline-brand"
            }`}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpenFor(open ? null : pathname)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      {/* Phones and tablets: the menu fills the screen, its links spread from top to bottom. */}
      {open && (
        <div
          id="mobile-menu"
          className="fixed inset-x-0 bottom-0 top-18 overflow-y-auto overscroll-contain bg-brand-deep text-white lg:hidden"
        >
          <ul className="mx-auto flex min-h-full max-w-7xl flex-col px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2 sm:px-8">
            {menu.map((item, i) => {
              const active = item.href === "/" ? pathname === "/" : isActive(item.href);
              return (
                <li key={item.href} className="flex flex-1 border-b border-white/20 last:border-0">
                  <Link
                    href={item.href}
                    onClick={() => setOpenFor(null)}
                    aria-current={active ? "page" : undefined}
                    style={{ "--d": `${i * 0.05}s` } as React.CSSProperties}
                    className={`enter flex min-h-16 w-full items-center justify-between gap-4 text-[clamp(2.25rem,min(13vw,8.5svh),5rem)] font-bold leading-none tracking-[-0.035em] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white ${
                      active ? "underline decoration-2 underline-offset-[0.18em]" : ""
                    }`}
                  >
                    {item.label}
                    <ArrowRight className="size-7 shrink-0" aria-hidden />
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
