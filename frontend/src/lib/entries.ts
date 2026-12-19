import { education, experience, leadership, publications, type Entry } from "@/data/cv";

export type Section = "education" | "experience" | "leadership" | "publication" | "project" | "course" | "award";

// Shown only if the API is unreachable, so the site never goes blank.
// Publications use: org = venue, place = authors, period = date, note = type.
export const fallback: Record<Section, Entry[]> = {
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
