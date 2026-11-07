// Curated Google Fonts offered in the dashboard. Weights listed are known to exist,
// because Google's CSS API rejects the whole request if one requested weight is missing.
export type GoogleFont = { family: string; role: "serif" | "sans" | "mono"; weights: number[]; italic: boolean };

export const GOOGLE_FONTS: GoogleFont[] = [
  { family: "Newsreader", role: "serif", weights: [400, 500, 600], italic: true },
  { family: "Playfair Display", role: "serif", weights: [400, 500, 600, 700], italic: true },
  { family: "Lora", role: "serif", weights: [400, 500, 600, 700], italic: true },
  { family: "Merriweather", role: "serif", weights: [400, 700], italic: true },
  { family: "Cormorant Garamond", role: "serif", weights: [400, 500, 600, 700], italic: true },
  { family: "EB Garamond", role: "serif", weights: [400, 500, 600, 700], italic: true },
  { family: "Libre Baskerville", role: "serif", weights: [400, 700], italic: true },
  { family: "Source Serif 4", role: "serif", weights: [400, 500, 600, 700], italic: true },
  { family: "DM Serif Display", role: "serif", weights: [400], italic: true },
  { family: "Fraunces", role: "serif", weights: [400, 500, 600, 700], italic: true },
  { family: "Spectral", role: "serif", weights: [400, 500, 600, 700], italic: true },
  { family: "Crimson Pro", role: "serif", weights: [400, 500, 600, 700], italic: true },
  { family: "Inter", role: "sans", weights: [400, 500, 600, 700], italic: false },
  { family: "DM Sans", role: "sans", weights: [400, 500, 600, 700], italic: false },
  { family: "Manrope", role: "sans", weights: [400, 500, 600, 700], italic: false },
  { family: "Work Sans", role: "sans", weights: [400, 500, 600, 700], italic: false },
  { family: "IBM Plex Sans", role: "sans", weights: [400, 500, 600, 700], italic: false },
  { family: "Source Sans 3", role: "sans", weights: [400, 500, 600, 700], italic: false },
  { family: "Open Sans", role: "sans", weights: [400, 500, 600, 700], italic: false },
  { family: "Lato", role: "sans", weights: [400, 700], italic: false },
  { family: "Poppins", role: "sans", weights: [400, 500, 600, 700], italic: false },
  { family: "Nunito Sans", role: "sans", weights: [400, 600, 700], italic: false },
  { family: "JetBrains Mono", role: "mono", weights: [400, 500, 700], italic: false },
  { family: "IBM Plex Mono", role: "mono", weights: [400, 500, 600], italic: false },
  { family: "Space Mono", role: "mono", weights: [400, 700], italic: false },
  { family: "Fira Code", role: "mono", weights: [400, 500, 600], italic: false },
  { family: "Roboto Mono", role: "mono", weights: [400, 500, 700], italic: false },
  { family: "DM Mono", role: "mono", weights: [400, 500], italic: false },
];

function familyParam(f: GoogleFont | undefined, name: string) {
  const plus = name.replace(/ /g, "+");
  if (!f) return plus; // unknown family: request the regular weight only
  const upright = f.weights.map((w) => (f.italic ? `0,${w}` : String(w)));
  const italics = f.italic ? [`1,${f.weights[0]}`] : [];
  return `${plus}:${f.italic ? "ital," : ""}wght@${[...upright, ...italics].join(";")}`;
}

export function googleHref(families: string[]): string | null {
  const unique = [...new Set(families)];
  if (unique.length === 0) return null;
  const params = unique.map((name) => `family=${familyParam(GOOGLE_FONTS.find((g) => g.family === name), name)}`);
  return `https://fonts.googleapis.com/css2?${params.join("&")}&display=swap`;
}
