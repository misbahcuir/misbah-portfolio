import { Suspense, type ComponentType } from "react";
import { placesIn } from "@/components/three/districts";
import { Books, FieldMap, Hall, Layers } from "@/components/three/scenes";
import type { Entry } from "@/data/cv";
import { PAGE_HREF, type Content, type EntryPage as Key, type Words } from "@/lib/content";
import { getEntries, type Section } from "@/lib/entries";
import { getContent } from "@/lib/getContent";
import Degrees from "./Degrees";
import Jobs from "./Jobs";
import PageHero from "./PageHero";
import Papers from "./Papers";
import Projects from "./Projects";
import { container, ExtraSections, NextPage } from "./parts";
import Roles from "./Roles";

// Two scenes are drawn from the entries themselves, so they change with the dashboard.
async function CourseBooks() {
  return <Books titles={(await getEntries("education")).flatMap((e) => e.tags ?? [])} />;
}
async function WorkMap() {
  const text = (await getEntries("experience")).map((e) => [e.title, e.org, e.place, e.note, ...(e.bullets ?? [])].join(" ")).join(" ");
  return <FieldMap places={placesIn(text)} />;
}

async function ResearchLayers() {
  return <Layers names={(await getContent()).publications.layers} />;
}

const PAGES: Record<Key, { section: Section; List: ComponentType<{ entries: Entry[]; words: Words }>; hero: Pick<Parameters<typeof PageHero>[0], "scene" | "layout" | "dark"> }> = {
  education: { section: "education", List: Degrees, hero: { scene: <CourseBooks /> } },
  experience: { section: "experience", List: Jobs, hero: { scene: <WorkMap />, layout: "left" } },
  publications: { section: "publication", List: Papers, hero: { scene: <ResearchLayers />, dark: true } },
  leadership: { section: "leadership", List: Roles, hero: { scene: <Hall />, layout: "wide" } },
};

async function Loaded({ page, content }: { page: Key; content: Content }) {
  const { section, List } = PAGES[page];
  const [entries, projects] = await Promise.all([getEntries(section), page === "publications" ? getEntries("project") : []]);
  return (
    <>
      <List entries={entries} words={content.site} />
      <Projects title={content.publications.projectsTitle} entries={projects} />
    </>
  );
}

function Skeleton() {
  return (
    <div aria-hidden className="space-y-6 motion-safe:animate-pulse">
      {[0, 1].map((i) => (
        <div key={i} className="h-72 rounded-3xl bg-wash" />
      ))}
    </div>
  );
}

/** Academia, Experience, Research and Leadership: a 3D first screen, the entries, any extra sections, then the next page. */
export default async function EntryPage({ page }: { page: Key }) {
  const content = await getContent();
  const { title, intro, sections } = content[page];
  const { scene, ...hero } = PAGES[page].hero;
  return (
    <main>
      <PageHero title={title} intro={intro} scene={<Suspense>{scene}</Suspense>} {...hero} />
      <div className={`${container} py-20 sm:py-28`}>
        {/* Fresh on every request, streamed in behind a skeleton. */}
        <Suspense fallback={<Skeleton />}>
          <Loaded page={page} content={content} />
        </Suspense>
      </div>
      <ExtraSections blocks={sections} />
      <NextPage content={content} href={PAGE_HREF[page]} />
    </main>
  );
}
