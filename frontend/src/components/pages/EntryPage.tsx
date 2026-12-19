import type { ComponentType } from "react";
import Scene, { type SceneId } from "@/components/three/Scene";
import type { Entry } from "@/data/cv";
import { PAGE_HREF, type Content, type EntryPage as Key, type Words } from "@/lib/content";
import type { Section } from "@/lib/entries";
import Activities from "./Activities";
import Awards from "./Awards";
import Degrees from "./Degrees";
import Jobs from "./Jobs";
import PageHero from "./PageHero";
import Papers from "./Papers";
import Projects from "./Projects";
import { container, ExtraSections, NextPage } from "./parts";
import Roles from "./Roles";

type Look = { section: Section; List: ComponentType<{ entries: Entry[]; words: Words }>; scene: SceneId; layout?: "left"; dark?: boolean };
const PAGES: Record<Key, Look> = {
  education: { section: "education", List: Degrees, scene: "Books" },
  experience: { section: "experience", List: Jobs, scene: "Briefcase", layout: "left" },
  publications: { section: "publication", List: Papers, scene: "Layers", dark: true },
  leadership: { section: "leadership", List: Roles, scene: "March" },
  activities: { section: "course", List: Activities, scene: "Promotion" },
  recognition: { section: "award", List: Awards, scene: "Trophy", layout: "left", dark: true },
};

/** The lists of entries a page shows. */
export const sectionsOf = (page: Key): Section[] => [PAGES[page].section, ...(page === "publications" ? (["project"] as const) : [])];

/** Every page in the menu but Contact: a 3D first screen, the entries, any extra sections, then the next page. */
export default function EntryPage({ page, content, entries }: { page: Key; content: Content; entries: Partial<Record<Section, Entry[]>> }) {
  const { title, intro, sections } = content[page];
  const { section, List, scene, layout, dark } = PAGES[page];
  const list = entries[section] ?? [];
  // Two scenes are drawn from words in the dashboard.
  const words = page === "education" ? list.flatMap((e) => e.tags ?? []) : page === "publications" ? content.publications.layers : undefined;
  return (
    <main>
      <PageHero title={title} intro={intro} scrollLabel={content.site.scrollLabel} scene={<Scene id={scene} words={words} />} layout={layout} dark={dark} />
      <div className={`${container} py-12 sm:py-28`}>
        <List entries={list} words={content.site} />
        <Projects title={content.publications.projectsTitle} entries={entries.project ?? []} />
      </div>
      <ExtraSections blocks={sections} />
      <NextPage content={content} href={PAGE_HREF[page]} />
    </main>
  );
}
