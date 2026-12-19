import { readFile, writeFile } from "node:fs/promises";
import react from "@astrojs/react";
import vercel from "@astrojs/vercel";
import tailwindcss from "@tailwindcss/vite";
import type { AstroIntegration } from "astro";
import { defineConfig, fontProviders } from "astro/config";
import { loadEnv } from "vite";

// Settings from .env files reach the pages too; on Vercel they are already in place.
for (const [key, value] of Object.entries(loadEnv("", process.cwd(), ["API_URL", "NEXT_PUBLIC_API_URL", "SITE_URL"]))) process.env[key] ??= value;

const BACKEND = (process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/$/, "");
const SITE = (process.env.SITE_URL ?? "https://web-misbu.vercel.app").replace(/\/$/, "");

// The browser only ever talks to this site's own /api/... address. Vercel forwards those requests to the backend, so
// the admin login cookie belongs to this site (works in Safari and with third-party cookies blocked) and no
// cross-site (CORS) setup is needed. API_URL is read when the site is built. Runs after the adapter has written its file.
const forwardApi = (): AstroIntegration => ({
  name: "forward-api",
  hooks: {
    "astro:build:done": async () => {
      const file = new URL("./.vercel/output/config.json", import.meta.url);
      const config = JSON.parse(await readFile(file, "utf8"));
      config.routes.unshift({ src: "^/api/(.*)$", dest: `${BACKEND}/api/$1` });
      await writeFile(file, JSON.stringify(config, null, 2));
    },
  },
});

const font = { provider: fontProviders.google(), styles: ["normal"], subsets: ["latin"] } as const;

export default defineConfig({
  site: SITE,
  // Pages are made on request and then kept for everyone, so they open like plain files. A minute after a page was
  // made, the next visit has it made again in the background: that is how dashboard changes reach the site.
  output: "server",
  adapter: vercel({ isr: { expiration: 60, exposeErrBody: true } }),
  integrations: [react(), forwardApi()],
  trailingSlash: "ignore",
  devToolbar: { enabled: false },
  // A page starts to load when its link is pointed at or touched.
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  fonts: [
    { ...font, styles: [...font.styles], subsets: [...font.subsets], name: "Google Sans", cssVariable: "--font-google-sans", weights: [400, 500, 700], fallbacks: ["system-ui", "sans-serif"] },
    // A coding face for the large text that opens each page.
    { ...font, styles: [...font.styles], subsets: [...font.subsets], name: "JetBrains Mono", cssVariable: "--font-code", weights: [500, 700], fallbacks: ["ui-monospace", "monospace"] },
  ],
  vite: {
    plugins: [tailwindcss()],
    server: { proxy: { "/api": { target: BACKEND, changeOrigin: true } } },
  },
});
