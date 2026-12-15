import { ExternalLink, Mail, MapPin } from "lucide-react";
import ContactForm from "@/components/ContactForm";
import SmartLink from "@/components/SmartLink";
import PageBlocks from "@/components/ui/PageBlocks";
import PageHeader from "@/components/ui/PageHeader";
import { navItems } from "@/lib/content";
import { getContent, pageMetadata } from "@/lib/getContent";

export const generateMetadata = () => pageMetadata("contact");

export default async function ContactPage() {
  const content = await getContent();
  const { site, contact } = content;
  return (
    <main className="mx-auto max-w-4xl px-6 pb-24 pt-32 lg:px-10">
      <PageHeader
        index={String(navItems(content).pages.length + 1).padStart(2, "0")}
        label={contact.label}
        title={contact.title}
        intro={contact.intro}
      />
      <div className="grid gap-12 md:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-6 text-sm">
          {site.emails.length > 0 && (
            <div className="flex gap-3">
              <Mail className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
              <ul className="space-y-1">
                {site.emails.map((e) => (
                  <li key={e}>
                    <a href={`mailto:${e}`} className="break-all transition hover:text-accent">
                      {e}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {site.links.some((l) => l.link) && (
            <div className="flex gap-3">
              <ExternalLink className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
              <ul className="space-y-1">
                {site.links
                  .filter((l) => l.link)
                  .map((l, i) => (
                    <li key={i}>
                      <SmartLink href={l.link} className="transition hover:text-accent">
                        {l.label}
                      </SmartLink>
                    </li>
                  ))}
              </ul>
            </div>
          )}
          {site.location && (
            <div className="flex gap-3 text-muted">
              <MapPin className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
              {site.location}
            </div>
          )}
        </div>
        <ContactForm title={contact.formTitle} text={contact.formText} />
      </div>
      <PageBlocks blocks={contact.sections} />
    </main>
  );
}
