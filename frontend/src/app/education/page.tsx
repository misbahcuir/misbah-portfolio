import type { Metadata } from "next";
import PageHeader from "@/components/ui/PageHeader";
import EntriesSection from "@/components/ui/EntriesSection";
import Reveal from "@/components/ui/Reveal";
import { researchInterests } from "@/data/cv";

export const metadata: Metadata = { title: "Education — Misbah Uddin" };

export default function EducationPage() {
  return (
    <main className="mx-auto max-w-6xl px-6 pb-24 pt-32 lg:px-10">
      <PageHeader
        index="01"
        label="Education"
        title="Academic training in International Relations"
        intro="Postgraduate and undergraduate study at the University of Chittagong, with a methods-heavy grounding in qualitative and quantitative research."
      />
      <EntriesSection section="education" />

      <Reveal className="mt-20 border-t border-rule pt-10">
        <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-muted">Research interests</h2>
        <ul className="mt-5 flex flex-wrap gap-3">
          {researchInterests.map((r) => (
            <li key={r} className="rounded-full border border-accent/40 px-4 py-2 font-serif text-lg text-accent">
              {r}
            </li>
          ))}
        </ul>
      </Reveal>
    </main>
  );
}
