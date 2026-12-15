import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { mergeContent, type Content, type EntryPage } from "./content";

const API_URL = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

// Cached like the theme (see settings.ts for why these numbers): dashboard changes show within about ten seconds.
export async function getContent(): Promise<Content> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 10, expire: 3600 });
  try {
    const res = await fetch(`${API_URL}/api/content`);
    if (!res.ok) throw new Error(String(res.status));
    return mergeContent(await res.json());
  } catch {
    return mergeContent(null); // backend unreachable: the built-in words
  }
}

export async function pageMetadata(key: EntryPage | "contact"): Promise<Metadata> {
  const c = await getContent();
  return { title: `${c[key].label} — ${c.site.name}`, description: c[key].intro || undefined };
}
