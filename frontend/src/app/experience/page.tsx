import type { Metadata } from "next";
import PageHeader from "@/components/ui/PageHeader";
import EntriesSection from "@/components/ui/EntriesSection";
import Reveal from "@/components/ui/Reveal";
import { skills } from "@/data/cv";

export const metadata: Metadata = { title: "Experience — Misbah Uddin" };

export default function ExperiencePage() {
  return (
    <main className="mx-auto max-w-6xl px-6 pb-24 pt-32 lg:px-10">
      <PageHeader
        index="02"
        label="Experience"
        title="Research and fieldwork"
        intro="From literature reviews and field surveys to election observation, work that turns evidence into insight."
      />
      <EntriesSection section="experience" />

      <Reveal className="mt-20 border-t border-rule pt-10">
        <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-muted">Skills</h2>
        <dl className="mt-6 grid gap-8 sm:grid-cols-2">
          {skills.map((s) => (
            <div key={s.group}>
              <dt className="font-serif text-xl">{s.group}</dt>
              <dd className="mt-3 flex flex-wrap gap-2">
                {s.items.map((i) => (
                  <span key={i} className="rounded-full border border-rule px-3 py-1 font-mono text-[11px] text-muted">
                    {i}
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </main>
  );
}
