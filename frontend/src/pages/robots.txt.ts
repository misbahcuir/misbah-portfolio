import type { APIRoute } from "astro";

export const prerender = true;

// The dashboard asks not to be listed in its own head, which crawlers must be able to read.
export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${new URL("/sitemap.xml", site).href}\n`);
