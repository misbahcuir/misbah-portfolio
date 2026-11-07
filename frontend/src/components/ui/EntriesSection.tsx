import { Suspense } from "react";
import { getEntries, type Section } from "@/lib/entries";
import PublicationList from "./PublicationList";
import Timeline from "./Timeline";

async function Loaded({ section }: { section: Section }) {
  const entries = await getEntries(section);
  return section === "publication" ? <PublicationList entries={entries} /> : <Timeline entries={entries} />;
}

function Skeleton() {
  return (
    <div aria-hidden className="space-y-8 border-l border-rule pl-8">
      {[0, 1].map((i) => (
        <div key={i} className="animate-pulse space-y-3">
          <div className="h-3 w-32 rounded bg-rule" />
          <div className="h-7 w-2/3 rounded bg-rule" />
          <div className="h-4 w-1/2 rounded bg-rule" />
        </div>
      ))}
    </div>
  );
}

// Fresh data on every request, streamed in behind a skeleton.
export default function EntriesSection({ section }: { section: Section }) {
  return (
    <Suspense fallback={<Skeleton />}>
      <Loaded section={section} />
    </Suspense>
  );
}
