"use client";

import { Heart, Mail, MapPin, Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import ProfileIcon from "@/components/ProfileIcon";
import SmartLink, { telLink } from "@/components/SmartLink";
import type { NavItem, Site } from "@/lib/content";

const link = "inline-flex min-h-11 items-center gap-3 text-text2 transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-brand";
const icon = "size-[18px] shrink-0 text-brand";

/** A signed box: the portrait standing on its lower edge, and a round button for each profile. */
function Signature({ site, photo }: { site: Site; photo: string }) {
  const profiles = site.links.filter((l) => l.label && l.link);
  return (
    <div className="relative mt-4 flex flex-col items-center gap-7 rounded-3xl bg-brand-deep px-6 pb-8 text-center text-white md:flex-row md:gap-10 md:px-10 md:pb-0 md:text-left">
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt="" loading="lazy" className="-mt-10 size-36 shrink-0 rounded-full border-4 border-white object-cover md:my-8" />
      ) : (
        <div className="relative -mt-14 h-52 w-44 shrink-0 self-center border-b border-white/25 md:self-end md:border-0">
          <Image src="/profile-hero.png" alt="" fill sizes="11rem" className="object-contain object-bottom" />
        </div>
      )}
      <p className="flex-1 text-balance text-3xl font-bold leading-tight tracking-[-0.025em] lg:text-4xl">
        {site.madeLabel}
        <Heart aria-hidden className="heartbeat ml-3 inline size-7 fill-current align-[-0.08em] lg:size-8" />
      </p>
      {profiles.length > 0 && (
        <div className="shrink-0">
          <p className="font-medium text-white/85">{site.reachLabel}</p>
          <ul className="mt-3 flex flex-wrap justify-center gap-3 md:justify-start">
            {profiles.map((l) => (
              <li key={l.link}>
                <SmartLink
                  href={l.link}
                  aria-label={l.label}
                  title={l.label}
                  className="btn-step grid size-14 place-items-center rounded-full bg-white text-brand-deep hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <ProfileIcon href={l.link} className="size-6" />
                </SmartLink>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function Footer({ site, nav, photo }: { site: Site; nav: NavItem[]; photo: string }) {
  if (usePathname().startsWith("/admin")) return null;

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
        <Signature site={site} photo={photo} />
        <div className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="md:col-span-2 lg:col-span-4">
            <Link href="/" className="inline-flex min-h-11 items-center text-2xl font-bold tracking-tight text-ink2 hover:text-brand-deep">
              {site.name}
            </Link>
            <p className="mt-1 text-text2">{site.tagline}</p>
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
        <div className="mt-10 text-sm text-muted2">
          <p>&copy; {site.name}</p>
        </div>
      </div>
    </footer>
  );
}
