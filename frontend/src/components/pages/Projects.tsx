import { h2, inner } from "@/components/home/HomeBlocks";
import ScrollHere from "@/components/ScrollHere";
import type { Entry } from "@/data/cv";

// Project fields: org = partners, period = dates, note = status, bullets = paragraphs.

/** Research projects as cards under the papers. Nothing shows until the first one is added in the dashboard. */
export default function Projects({ title, entries }: { title: string; entries: Entry[] }) {
  if (!entries.length) return null;
  return (
    <section id="projects" aria-labelledby="projects-label" className="mt-20 scroll-mt-28 sm:mt-28">
      <ScrollHere id="projects" />
      <h2 id="projects-label" className={h2}>
        {title}
      </h2>
      <div className="mt-8 sm:mt-10">
        {inner({
          id: "projects",
          type: "cards",
          hidden: false,
          label: title,
          items: entries.map((e) => ({
            title: e.title,
            status: [e.note, e.period].filter(Boolean).join(", "),
            text: [e.org, ...(e.bullets ?? [])].filter(Boolean).join("\n\n"),
            tags: e.tags ?? [],
            image: e.image_url ?? "",
            link: e.link ?? "",
          })),
        })}
      </div>
    </section>
  );
}
