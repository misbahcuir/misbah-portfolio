import { cacheLife } from "next/cache";
import { DEFAULT_THEME, mergeTheme, type Theme } from "./theme";

const API_URL = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

// Cached so the theme is part of the pre-rendered page (no flash of the default look).
// A change made in the dashboard shows up within about ten seconds.
export async function getTheme(): Promise<Theme> {
  "use cache";
  try {
    const res = await fetch(`${API_URL}/api/settings`);
    if (!res.ok) throw new Error(String(res.status));
    cacheLife({ stale: 300, revalidate: 10, expire: 3600 });
    return mergeTheme((await res.json()) as Partial<Theme>);
  } catch {
    // Backend unreachable: use the default look, and look again very soon.
    cacheLife({ stale: 300, revalidate: 1, expire: 60 });
    return DEFAULT_THEME;
  }
}
