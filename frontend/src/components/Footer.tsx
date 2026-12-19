"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import SmartLink from "@/components/SmartLink";
import type { NavItem, Site } from "@/lib/content";

export default function Footer({ site, nav }: { site: Site; nav: NavItem[] }) {
  if (usePathname().startsWith("/admin")) return null;

  return (
    <footer className="bg-wash">
      <div className="mx-auto max-w-7xl px-5 pb-28 pt-12 sm:px-8 lg:pb-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <Link href="/" className="inline-flex min-h-11 items-center text-2xl font-bold tracking-tight text-ink2 hover:text-brand-deep">
              {site.name}
            </Link>
            <p className="mt-1 text-text2">
              {site.tagline}
            </p>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="inline-flex min-h-11 items-center text-text2 transition-colors hover:text-brand">
                  {n.label}
                </Link>
              </li>
            ))}
            {[...site.links, { label: site.cvLabel, link: site.file }]
              .filter((l) => l.label && l.link)
              .map((l, i) => (
                <li key={i}>
                  <SmartLink href={l.link} className="inline-flex min-h-11 min-w-11 items-center text-text2 transition-colors hover:text-brand">
                    {l.label}
                  </SmartLink>
                </li>
              ))}
          </ul>
        </div>
        <div className="mt-10 text-sm text-muted2">
          <p>&copy; {site.name}</p>
        </div>
      </div>
    </footer>
  );
}
