"use client";

import { ArrowRight, Download, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import ProfileButton from "@/components/ProfileButton";
import ProfileIcon from "@/components/ProfileIcon";
import Rich from "@/components/Rich";
import SmartLink, { telLink } from "@/components/SmartLink";
import type { BlockOf, Site } from "@/lib/content";

const row = "flex min-h-14 items-center gap-4 py-3 text-base sm:text-lg text-ink2";
const link = `${row} transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-brand`;
const icon = "size-5 shrink-0 text-brand";
const button = "btn-step inline-flex min-h-14 items-center gap-2 rounded-full px-6 font-medium max-sm:justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

/** The end of every page: an invitation with its buttons on the left, the contact details on the right. */
export default function Footer({ site, touch }: { site: Site; touch?: BlockOf<"contact"> }) {
  const path = usePathname();
  if (path.startsWith("/admin") || path === "/contact") return null; // the contact page is all of this already

  const [first, ...others] = site.links.filter((l) => l.label && l.link);
  const details: ReactNode[] = [
    site.location && (
      <p className={row}>
        <MapPin className={icon} aria-hidden />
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
    ...others.map((l) => (
      <SmartLink key={l.link} href={l.link} className={link}>
        <ProfileIcon href={l.link} className={icon} />
        {l.label}
      </SmartLink>
    )),
  ].filter(Boolean);

  return (
    <footer id={touch?.id} className="border-t border-line bg-wash">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-28 pt-12 sm:px-8 sm:pt-20 lg:grid-cols-12 lg:gap-14 lg:py-28">
        <div className="lg:col-span-7">
          {touch && (
            <>
              <h2 className="text-balance break-words text-[clamp(2.125rem,6.5vw,5.5rem)] font-bold leading-none tracking-[-0.045em] text-ink2">{touch.label}</h2>
              <Rich text={touch.line} className="mt-6 max-w-md text-[17px] sm:text-xl leading-snug text-text2" />
            </>
          )}
          <div className={`flex flex-wrap gap-3 max-sm:flex-col ${touch ? "mt-8" : ""}`}>
            {touch?.linkLabel && (
              <Link href="/contact" className={`${button} bg-brand text-white hover:bg-brand-deep`}>
                {touch.linkLabel}
                <ArrowRight className="arrow-nudge size-4" aria-hidden />
              </Link>
            )}
            {first && <ProfileButton text={`${site.connectLabel} ${first.label}`.trim()} link={first.link} className="max-sm:justify-center" />}
            {site.file && site.cvButton && (
              <a href={site.file} className={`${button} border border-brand bg-snow text-brand-deep hover:bg-brand-soft`}>
                <Download className="size-4" aria-hidden />
                {site.cvButton}
              </a>
            )}
          </div>
        </div>
        <ul className="divide-y divide-line border-y border-line lg:col-span-5">
          {details.map((d, i) => (
            <li key={i}>{d}</li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
