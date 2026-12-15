import { navItems, PAGE_HREF, type EntryPage as Key } from "@/lib/content";
import type { Section } from "@/lib/entries";
import { getContent } from "@/lib/getContent";
import EntriesSection from "./EntriesSection";
import PageBlocks from "./PageBlocks";
import PageHeader from "./PageHeader";

/** Academia, Work, Research and Leadership: a heading, the entries, then any extra sections. */
export default async function EntryPage({ page, section }: { page: Key; section: Section }) {
  const content = await getContent();
  const { label, title, intro, sections } = content[page];
  const place = navItems(content).pages.findIndex((p) => p.href === PAGE_HREF[page]);
  return (
    <main className="mx-auto max-w-6xl px-6 pb-24 pt-32 lg:px-10">
      <PageHeader index={place < 0 ? "" : String(place + 1).padStart(2, "0")} label={label} title={title} intro={intro} />
      <EntriesSection section={section} />
      <PageBlocks blocks={sections} />
    </main>
  );
}
