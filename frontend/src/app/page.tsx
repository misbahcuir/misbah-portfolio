import Hero from "@/components/hero/Hero";
import { getTheme } from "@/lib/settings";
import HomeSection from "@/components/home/HomeSection";
import EntriesSection from "@/components/ui/EntriesSection";
import Reveal from "@/components/ui/Reveal";
import ContactForm from "@/components/ContactForm";
import { Mail, MapPin } from "lucide-react";
import { contact, researchInterests } from "@/data/cv";

export default async function Home() {
  const theme = await getTheme();

  return (
    <main>
      <Hero imageUrl={theme.hero.imageUrl} />

      <HomeSection id="education" index="01" label="Education" title="Academic training" href="/education">
        <EntriesSection section="education" />
        <Reveal className="mt-14">
          <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-muted">Research interests</h3>
          <ul className="mt-4 flex flex-wrap gap-3">
            {researchInterests.map((r) => (
              <li key={r} className="rounded-full border border-accent/40 px-4 py-2 font-serif text-lg text-accent">
                {r}
              </li>
            ))}
          </ul>
        </Reveal>
      </HomeSection>

      <HomeSection id="experience" index="02" label="Experience" title="Research and fieldwork" href="/experience">
        <EntriesSection section="experience" />
      </HomeSection>

      <HomeSection
        id="leadership"
        index="03"
        label="Leadership & Activities"
        title="Organizing and communicating research"
        href="/leadership"
      >
        <EntriesSection section="leadership" />
      </HomeSection>

      <HomeSection id="publications" index="04" label="Publications" title="Conference papers" href="/publications">
        <EntriesSection section="publication" />
      </HomeSection>

      <HomeSection id="contact" index="05" label="Contact" title="Get in touch" href="/contact">
        <div className="grid gap-12 md:grid-cols-[0.8fr_1.2fr]">
          <Reveal className="space-y-6 text-sm">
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
          </Reveal>
          <ContactForm />
        </div>
      </HomeSection>
    </main>
  );
}
