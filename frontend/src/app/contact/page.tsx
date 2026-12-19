import { Mail, MapPin, Phone } from "lucide-react";
import ContactForm from "@/components/ContactForm";
import { container, ExtraSections } from "@/components/pages/parts";
import PageHero from "@/components/pages/PageHero";
import ProfileIcon from "@/components/ProfileIcon";
import SmartLink, { telLink } from "@/components/SmartLink";
import { Plane } from "@/components/three/scenes";
import { getContent, pageMetadata } from "@/lib/getContent";

export const generateMetadata = () => pageMetadata("contact");

const row =
  "flex min-h-14 items-center gap-4 break-all py-3 text-base sm:text-lg font-medium text-ink2 hover:text-brand-deep focus-visible:outline-2 focus-visible:outline-brand";

export default async function ContactPage() {
  const { site, contact } = await getContent();
  const links = site.links.filter((l) => l.link);
  return (
    <main>
      <PageHero title={contact.title} intro={contact.intro} scene={<Plane />} scrollLabel={site.scrollLabel}>
        <a
          href="#write"
          className="enter btn-step mt-8 inline-flex min-h-12 items-center rounded-full bg-brand px-6 font-medium text-white [--d:.3s] hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          {contact.writeLabel}
        </a>
      </PageHero>
      <section id="write" className={`${container} grid gap-12 py-12 sm:py-28 lg:grid-cols-12 lg:gap-14`}>
        <h2 className="sr-only">{contact.writeLabel}</h2>
        <ul className="divide-y divide-line self-start border-y border-line lg:col-span-5">
          {site.emails.map((e) => (
            <li key={e}>
              <a href={`mailto:${e}`} className={row}>
                <Mail className="size-5 shrink-0 text-brand" aria-hidden />
                {e}
              </a>
            </li>
          ))}
          {site.phone && (
            <li>
              <a href={telLink(site.phone)} className={row}>
                <Phone className="size-5 shrink-0 text-brand" aria-hidden />
                {site.phone}
              </a>
            </li>
          )}
          {links.map((l, i) => (
            <li key={i}>
              <SmartLink href={l.link} className={row}>
                <ProfileIcon href={l.link} className="size-5 shrink-0 text-brand" />
                {l.label}
              </SmartLink>
            </li>
          ))}
          {site.location && (
            <li className="flex min-h-14 items-center gap-4 py-3 text-base sm:text-lg text-text2">
              <MapPin className="size-5 shrink-0 text-brand" aria-hidden />
              {site.location}
            </li>
          )}
        </ul>
        <div className="rounded-3xl border border-line bg-wash p-6 sm:p-10 lg:col-span-7">
          <ContactForm words={contact} />
        </div>
      </section>
      <ExtraSections blocks={contact.sections} />
    </main>
  );
}
