import type { Metadata } from "next";
import { Mail, MapPin } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import ContactForm from "@/components/ContactForm";
import { contact } from "@/data/cv";

export const metadata: Metadata = { title: "Contact — Misbah Uddin" };

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 pb-24 pt-32 lg:px-10">
      <PageHeader
        index="05"
        label="Contact"
        title="Get in touch"
        intro="For research collaboration, conference or editorial enquiries, or just to say hello."
      />
      <div className="grid gap-12 md:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-6 text-sm">
          <div className="flex gap-3">
            <Mail className="mt-0.5 size-4 shrink-0 text-accent" />
            <ul className="space-y-1">
              {contact.emails.map((e) => (
                <li key={e}>
                  <a href={`mailto:${e}`} className="break-all transition hover:text-accent">
                    {e}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex gap-3 text-muted">
            <MapPin className="mt-0.5 size-4 shrink-0 text-accent" />
            {contact.location}
          </div>
        </div>
        <ContactForm />
      </div>
    </main>
  );
}
