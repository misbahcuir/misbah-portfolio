"use client";

import type { Section } from "@/lib/entries";
import Entries, { ENTRY_KINDS } from "./Entries";
import { Tabs } from "./ui";

/** The "Add" screen: one tab per list, each shown on the website as soon as it is saved. */
export default function EntriesManager({ section }: { section: Section }) {
  return (
    <div>
      <Tabs label="Lists" current={section} items={ENTRY_KINDS.map((k) => ({ id: k.section, label: k.name, href: `#entries/${k.section}` }))} />
      <div className="mt-6">
        <Entries key={section} section={section} />
      </div>
    </div>
  );
}
