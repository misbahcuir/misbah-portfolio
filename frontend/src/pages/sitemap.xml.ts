import type { APIRoute } from "astro";
import { navItems } from "@/lib/content";
import { loadSite } from "@/lib/load";

/** The pages in the menu. One taken out of the menu in the dashboard leaves the sitemap too. */
export const GET: APIRoute = async ({ site }) => {
  const answer: { status?: number } = {};
  const { pages, contact } = navItems((await loadSite(answer)).content);
  const urls = ["/", ...pages.map((p) => p.href), ...(contact ? [contact.href] : [])].map((p) => `  <url><loc>${new URL(p, site).href}</loc></url>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`, {
    status: answer.status ?? 200,
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
