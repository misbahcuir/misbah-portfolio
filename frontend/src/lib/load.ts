import type { Entry } from "@/data/cv";
import { mergeContent, type Content } from "./content";
import { fallback, type Section } from "./entries";
import { DEFAULT_THEME, mergeTheme, type Theme } from "./theme";

const API_URL = (process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/$/, "");

async function read<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return (await res.json()) as T;
}

export type SiteData = { content: Content; theme: Theme; entries: Partial<Record<Section, Entry[]>>; whole: boolean };

/**
 * Everything one page needs from the backend. If any part can't be loaded its built-in version stands in and the
 * answer is marked 503: Vercel then goes on showing the last good copy of the page instead of keeping this one.
 */
export async function loadSite(response: { status?: number }, sections: Section[] = []): Promise<SiteData> {
  let whole = true;
  const or = <T,>(wanted: Promise<T>, instead: T) =>
    wanted.catch((err) => {
      console.error(err);
      whole = false;
      return instead;
    });
  const [content, theme, ...lists] = await Promise.all([
    or(read("/api/content").then(mergeContent), mergeContent(null)),
    or(read<Partial<Theme>>("/api/settings").then(mergeTheme), DEFAULT_THEME),
    ...sections.map((s) => or(read<Entry[]>(`/api/entries?section=${s}`), fallback[s])),
  ]);
  if (!whole) response.status = 503;
  return { content, theme, entries: Object.fromEntries(sections.map((s, i) => [s, lists[i]])), whole };
}
