"use client";

import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import ProfileButton from "@/components/ProfileButton";
import ProfileIcon from "@/components/ProfileIcon";
import SmartLink, { telLink } from "@/components/SmartLink";
import type { NavItem, Site } from "@/lib/content";

const link = "inline-flex min-h-11 items-center gap-3 text-text2 transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-brand";
const icon = "size-[18px] shrink-0 text-brand";

export default function Footer({ site, nav }: { site: Site; nav: NavItem[] }) {
  if (usePathname().startsWith("/admin")) return null;

  const [first, ...others] = site.links.filter((l) => l.label && l.link);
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
          <div className="w-60 md:col-span-2 lg:col-span-4">
            <Link href="/" className="block text-center text-2xl font-bold tracking-tight text-ink2 hover:text-brand-deep">
              {site.avatar && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={site.avatar} alt="" width={240} height={240} loading="lazy" className="mb-4 size-60 rounded-3xl border-4 border-brand object-cover" />
              )}
              {site.name}
            </Link>
            {first && <ProfileButton text={site.reachLabel} link={first.link} className="mt-4 w-full justify-center gap-2! whitespace-nowrap pr-4!" />}
            {others.length > 0 && (
              <div className="mt-3 flex flex-wrap justify-center gap-3">
                {others.map((l) => (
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
      </div>
    </footer>
  );
}
