"use client";

import { Heart, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import ProfileIcon from "@/components/ProfileIcon";
import SmartLink, { telLink } from "@/components/SmartLink";
import type { NavItem, Site } from "@/lib/content";

const link = "inline-flex min-h-11 items-center gap-3 text-text2 transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-brand";
const icon = "size-[18px] shrink-0 text-brand";

export default function Footer({ site, nav }: { site: Site; nav: NavItem[] }) {
  if (usePathname().startsWith("/admin")) return null;

  const profiles = site.links.filter((l) => l.label && l.link);
  const reach: ReactNode[] = [
    site.location && (
      <p className="flex items-start gap-3 py-2 text-text2">
        <MapPin className={`mt-1 ${icon}`} aria-hidden />
        {site.location}
      </p>
    ),
    site.phone && (
      <a href={telLink(site.phone)} className={link}>
        <Phone className={icon} aria-hidden />
        {site.phone}
      </a>
    ),
    ...site.emails.map((e) => (
      <a key={e} href={`mailto:${e}`} className={`${link} break-all`}>
        <Mail className={icon} aria-hidden />
        {e}
      </a>
    )),
  ].filter(Boolean);

  return (
    <footer className="bg-wash">
      <div className="mx-auto max-w-7xl px-5 pb-28 pt-12 sm:px-8 lg:pb-12 lg:pt-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="md:col-span-2 lg:col-span-4">
            <Link href="/" className="inline-flex min-h-11 items-center text-2xl font-bold tracking-tight text-ink2 hover:text-brand-deep">
              {site.name}
            </Link>
            <p className="mt-1 text-text2">{site.tagline}</p>
            {profiles.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <p className="font-medium text-ink2">{site.reachLabel}</p>
                {profiles.map((l) => (
                  <SmartLink
                    key={l.link}
                    href={l.link}
                    aria-label={l.label}
                    title={l.label}
                    className="btn-step grid size-11 place-items-center rounded-full bg-brand text-white hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                  >
                    <ProfileIcon href={l.link} className="size-5" />
                  </SmartLink>
                ))}
              </div>
            )}
          </div>
          <ul className="lg:col-span-5">
            {reach.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
          <ul className="grid grid-cols-2 gap-x-6 self-start lg:col-span-3">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className={link}>
                  {n.label}
                </Link>
              </li>
            ))}
            {site.cvLabel && site.file && (
              <li>
                <SmartLink href={site.file} className={`${link} min-w-11`}>
                  {site.cvLabel}
                </SmartLink>
              </li>
            )}
          </ul>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <p className="flex items-center gap-3 text-text2">
            {site.avatar && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={site.avatar} alt="" width={40} height={40} loading="lazy" className="size-10 rounded-full object-cover" />
            )}
            <span>
              {site.madeLabel}
              <Heart aria-hidden className="heartbeat ml-1.5 inline size-4 fill-current align-[-0.12em] text-brand" />
            </span>
          </p>
          <p className="text-sm text-muted2">&copy; {site.name}</p>
        </div>
      </div>
    </footer>
  );
}
