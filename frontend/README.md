# The website

[Astro](https://astro.build) on Vercel. Pages are plain HTML with small scripts; React runs in the browser only in the dashboard at `/admin`.

- `src/pages` the addresses, `src/layouts` the frame round them, `src/components` what they show
- `src/scripts` the phone menu, scroll effects, contact form and 3D scenes in the browser
- `src/lib/load.ts` reads texts, entries and colours from the backend, `src/lib/seo.ts` writes titles and structured data

Each page is made once and kept for everyone. A change in the dashboard shows after about a minute: the first visit after that has the page made again, and the next one gets it.

```bash
npm run dev     # needs API_URL, see .env.example
npm run check   # types
npm run lint
npm run build
```
