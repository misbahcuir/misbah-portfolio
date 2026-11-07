import { cacheLife } from "next/cache";
import { DEFAULT_THEME, mergeTheme, type Theme } from "./theme";

const API_URL = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

// Cached so the theme is part of the pre-rendered page (no flash of the default look).
// A change made in the dashboard shows up within about ten seconds.
export async function getTheme(): Promise<Theme> {
  "use cache";
  // One lifetime for every outcome. It must not be very short, even when the backend is unreachable:
  // a cache entry that expires within a minute counts as dynamic data, which makes Next.js refuse to
  // pre-render every page that uses this layout (the build fails). "revalidate" is what makes the site
  // look again after ten seconds, so a backend that comes online later is picked up automatically.
  cacheLife({ stale: 300, revalidate: 10, expire: 3600 });
  try {
    const res = await fetch(`${API_URL}/api/settings`);
    if (!res.ok) throw new Error(String(res.status));
    return mergeTheme((await res.json()) as Partial<Theme>);
  } catch {
    // Backend unreachable (for example during a build before it is deployed): use the default look.
    return DEFAULT_THEME;
  }
}
