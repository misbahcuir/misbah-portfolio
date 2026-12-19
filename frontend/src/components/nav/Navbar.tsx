import { X } from "lucide-react";
import { PIECES } from "@/components/pieces";
import type { NavItem, Words } from "@/lib/content";

/** The menu on every page. scripts/menu.ts opens and closes the phone version. */
export default function Navbar({ words, pages, contact, pathname }: { words: Words; pages: NavItem[]; contact: NavItem | null; pathname: string }) {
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
        <a
          href="/"
          className="text-lg font-bold tracking-tight text-ink2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
        >
          {words.shortName}
        </a>

        <ul className="flex items-center gap-1">
          {links.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`rounded-full px-2.5 py-2 text-[15px] xl:px-4 transition-colors focus-visible:outline-2 focus-visible:outline-brand ${
                  isActive(item.href) ? "bg-brand-soft text-brand-deep" : "text-text2 hover:text-brand"
                }`}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        {contact && (
          <a
            href={contact.href}
            className="inline-flex min-h-11 items-center rounded-full bg-brand px-5 text-[15px] font-medium text-white transition-colors hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand active:translate-y-px"
          >
            {contact.label}
          </a>
        )}
      </nav>

      {/* Phones and tablets: no bar, one button within reach of the thumb. It opens a menu that fills the screen. */}
      <button
        type="button"
        className="group fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-5 z-50 flex h-14 items-center justify-center gap-3 rounded-full border border-white/50 bg-brand-deep px-6 text-base font-medium text-white shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand active:translate-y-px aria-expanded:w-14 aria-expanded:px-0 sm:right-8 lg:hidden"
        aria-expanded={false}
        aria-controls="mobile-menu"
        aria-label={words.menuLabel}
        data-label={words.menuLabel}
      >
        <X className="hidden size-6 group-aria-expanded:block" aria-hidden />
        <span className="contents group-aria-expanded:hidden">
          {words.menuLabel}
          <span aria-hidden className="grid size-4 grid-cols-2 overflow-hidden rounded-[3px]">
            <i className="bg-white" />
            <i className="bg-white/30" />
            <i className="bg-white/30" />
            <i className="bg-white" />
          </span>
        </span>
      </button>

      {/* The menu: rows coloured like a chessboard, opening out of the button. */}
      <div id="mobile-menu" hidden className="menu-open fixed inset-0 z-40 overflow-y-auto overscroll-contain bg-brand-deep lg:hidden">
        <ul className="flex min-h-full flex-col">
          {menu.map((item, i) => {
            const active = isActive(item.href);
            const Piece = PIECES[i % PIECES.length];
            const dark = i % 2 === 0;
            return (
              <li key={item.href} className={`flex flex-1 ${dark ? "bg-brand-deep text-white" : "bg-snow text-ink2"}`}>
                <a
                  href={item.href}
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
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </header>
  );
}
