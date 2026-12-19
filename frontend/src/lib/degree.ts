import type { Entry } from "@/data/cv";

/*
 * A degree keeps its thesis and course details in the entry's own text lines, so it needs no extra storage:
 *   tags    = the course names
 *   bullets = "Thesis: …", "Course name: what it covered", and any other points
 */
export type Course = { name: string; detail: string };
export type Degree = { thesis: string; courses: Course[]; points: string[] };

const THESIS = "Thesis: ";

export function readDegree(e: Pick<Entry, "tags" | "bullets">): Degree {
  const courses = (e.tags ?? []).map((name) => ({ name, detail: "" }));
  const out: Degree = { thesis: "", courses, points: [] };
  for (const line of e.bullets ?? []) {
    const course = courses.find((c) => !c.detail && line.startsWith(`${c.name}: `));
    if (!out.thesis && line.startsWith(THESIS)) out.thesis = line.slice(THESIS.length);
    else if (course) course.detail = line.slice(course.name.length + 2);
    else out.points.push(line);
  }
  return out;
}

export function writeDegree({ thesis, courses, points }: Degree): { tags: string[]; bullets: string[] } {
  const one = (v: string) => v.replace(/\s+/g, " ").trim();
  const named = courses.map((c) => ({ name: one(c.name), detail: one(c.detail) })).filter((c) => c.name);
  return {
    tags: named.map((c) => c.name),
    bullets: [
      ...(one(thesis) ? [THESIS + one(thesis)] : []),
      ...named.filter((c) => c.detail).map((c) => `${c.name}: ${c.detail}`),
      ...points.map(one).filter(Boolean),
    ],
  };
}
