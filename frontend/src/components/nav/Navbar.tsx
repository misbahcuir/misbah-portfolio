"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export const NAV = [
  { href: "/education", label: "Academia" },
  { href: "/experience", label: "Work" },
  { href: "/publications", label: "Research" },
  { href: "/leadership", label: "Leadership" },
];

export default function Navbar() {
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
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // The admin area has its own layout.
  if (pathname.startsWith("/admin")) return null;

  const isActive = (href: string) => pathname.startsWith(href);

  return (
    <header
      className={`sticky top-0 z-50 bg-snow transition-shadow duration-200 ${scrolled || open ? "shadow-[0_1px_0_var(--site-line)]" : ""}`}
    >
      <nav aria-label="Main" className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        <Link
          href="/"
          className="text-lg font-bold tracking-tight text-ink2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
        >
          Misbah Uddin
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => (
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
          <Link
            href="/contact"
            className="hidden min-h-11 items-center rounded-full bg-brand px-5 text-[15px] font-medium text-white transition-colors hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand active:translate-y-px sm:inline-flex"
          >
            Contact
          </Link>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full border border-line text-ink2 focus-visible:outline-2 focus-visible:outline-brand lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpenFor(open ? null : pathname)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" className="border-t border-line bg-snow lg:hidden">
          <ul className="mx-auto max-w-7xl px-5 py-3 sm:px-8">
            {[...NAV, { href: "/contact", label: "Contact" }].map((item) => (
              <li key={item.href} className="border-b border-line last:border-0">
                <Link
                  href={item.href}
                  onClick={() => setOpenFor(null)}
                  className={`flex min-h-14 items-center text-xl ${isActive(item.href) ? "text-brand" : "text-ink2"}`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
