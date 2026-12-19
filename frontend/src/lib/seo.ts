import { researchInterests, type Entry } from "@/data/cv";
import { PAGE_HREF, type Content, type DocKey } from "./content";
import { readRich } from "./rich";

/** A text from the dashboard without its bold, italic and bullet marks, short enough for a search result. */
export function plain(text: string, max = 165): string {
  const words = readRich(text).map((l) => l.runs.map((r) => r.text).join("")).join(" ").trim();
  return words.length <= max ? words : `${words.slice(0, words.lastIndexOf(" ", max - 1))}…`;
}

export type Head = { title: string; description: string; path: string; data: object[] };
export type PageKey = Exclude<DocKey, "site">;

const SCHOOL = { "@type": "CollegeOrUniversity", name: "University of Chittagong", url: "https://cu.ac.bd" };

/** The title, description and structured data of one page, for search engines and link previews. */
export function headOf(page: PageKey, content: Content, origin: string, papers: Entry[] = []): Head {
  const { site } = content;
  const home = `${origin}/`;
  const person = { "@type": "Person", "@id": `${home}#person`, name: site.name, url: home };
  const website = { "@type": "WebSite", "@id": `${home}#website`, url: home, name: site.name, inLanguage: "en", publisher: { "@id": person["@id"] } };

  if (page === "home") {
    const description = plain(site.seoText);
    return {
      title: site.seoTitle || site.name,
      description,
      path: "/",
      data: [
        website,
        {
          "@type": "ProfilePage",
          "@id": home,
          url: home,
          name: site.seoTitle || site.name,
          isPartOf: { "@id": website["@id"] },
          mainEntity: {
            ...person,
            ...(site.shortName && site.shortName !== site.name ? { alternateName: site.shortName } : {}),
            description,
            image: `${origin}/portrait-1365.webp`,
            jobTitle: "International Relations and AI governance researcher",
            alumniOf: SCHOOL,
            knowsAbout: researchInterests,
            sameAs: site.links.map((l) => l.link).filter((l) => /^https?:/i.test(l)),
          },
        },
      ],
    };
  }

  const { label, title, intro } = content[page];
  const path = PAGE_HREF[page];
  const url = origin + path;
  const name = `${label} — ${site.name}`;
  const description = plain(intro) || `${title}. ${site.name}.`;
  return {
    title: name,
    description,
    path,
    data: [
      website,
      person,
      { "@type": page === "contact" ? "ContactPage" : "WebPage", "@id": url, url, name, description, isPartOf: { "@id": website["@id"] }, about: { "@id": person["@id"] } },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: site.homeLabel, item: home },
          { "@type": "ListItem", position: 2, name: label, item: url },
        ],
      },
      ...papers.map((p) => ({
        "@type": "ScholarlyArticle",
        headline: p.title,
        name: p.title,
        author: (p.place ?? "").split(/,\s*/).filter(Boolean).map((a) => (a === site.name ? { "@id": person["@id"] } : { "@type": "Person", name: a })),
        ...(p.period.match(/\d{4}/) ? { datePublished: p.period.match(/\d{4}/)![0] } : {}),
        ...(p.org ? { isPartOf: { "@type": "PublicationEvent", name: p.org } } : {}),
        url: p.link && /^https?:/i.test(p.link) ? p.link : url,
      })),
    ],
  };
}
