import { education, experience, leadership, publications, type Entry } from "@/data/cv";

export type Section = "education" | "experience" | "leadership" | "publication" | "project" | "course" | "award";

const API_URL = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

// Shown only if the API is unreachable, so the site never goes blank.
// Publications use: org = venue, place = authors, period = date, note = type.
const fallback: Record<Section, Entry[]> = {
  education,
  experience,
  leadership,
  publication: publications.map((p) => ({
    title: p.title,
    org: p.venue,
    place: p.authors,
    period: p.date,
    note: p.type,
  })),
  project: [],
  course: [],
  award: [],
};

export async function getEntries(section: Section): Promise<Entry[]> {
  try {
    const res = await fetch(`${API_URL}/api/entries?section=${section}`, { cache: "no-store" });
    if (!res.ok) throw new Error(String(res.status));
    return (await res.json()) as Entry[];
  } catch {
    return fallback[section];
  }
}
