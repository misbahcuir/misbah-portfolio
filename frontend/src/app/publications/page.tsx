import type { Metadata } from "next";
import PageHeader from "@/components/ui/PageHeader";
import EntriesSection from "@/components/ui/EntriesSection";

export const metadata: Metadata = { title: "Publications — Misbah Uddin" };

export default function PublicationsPage() {
  return (
    <main className="mx-auto max-w-6xl px-6 pb-24 pt-32 lg:px-10">
      <PageHeader
        index="04"
        label="Publications"
        title="Conference papers"
        intro="Research on critical minerals, the Global South, and the politics of the energy transition."
      />
      <EntriesSection section="publication" />
    </main>
  );
}
