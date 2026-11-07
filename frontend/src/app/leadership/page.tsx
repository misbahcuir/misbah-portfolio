import type { Metadata } from "next";
import PageHeader from "@/components/ui/PageHeader";
import EntriesSection from "@/components/ui/EntriesSection";


export const metadata: Metadata = { title: "Leadership — Misbah Uddin" };

export default function LeadershipPage() {
  return (
    <main className="mx-auto max-w-6xl px-6 pb-24 pt-32 lg:px-10">
      <PageHeader
        index="03"
        label="Leadership & Activities"
        title="Organizing, building, and communicating research"
        intro="Conferences, student research communities, and public-facing analysis of global politics."
      />
      <EntriesSection section="leadership" />
    </main>
  );
}
