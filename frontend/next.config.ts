import type { NextConfig } from "next";

// The browser only ever talks to this site's own /api/... address. These rules forward those requests to
// the backend, so the admin login cookie belongs to this site (works in Safari and with third-party cookies
// blocked) and no cross-site (CORS) setup is needed. API_URL is read when the site is built.
const BACKEND = (process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/$/, "");

const nextConfig: NextConfig = {
  /* config options here */
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${BACKEND}/api/:path*` }];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
