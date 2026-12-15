import { googleHref } from "./fonts";

export type Colors = { paper: string; ink: string; muted: string; rule: string; accent: string; accent2: string };

export type FontChoice =
  | { kind: "default" }
  | { kind: "google"; family: string }
  | { kind: "custom"; fontId: number; family: string; url: string; format: string };

// Home page hero: the dark stage gradient, the glow, the outlined lettering and the card icons.
export type HeroStyle = {
  stageFrom: string;
  stageTo: string;
  angle: number;
  glow: string;
  outline: string;
  iconFrom: string;
  iconTo: string;
};

export type Theme = {
  colors: Colors;
  fonts: { heading: FontChoice; body: FontChoice; mono: FontChoice };
  hero: HeroStyle & { imageUrl: string | null };
};

export type Role = keyof Theme["fonts"];

// Same values as the built-in theme in globals.css.
export const DEFAULT_THEME: Theme = {
  colors: { paper: "#ffffff", ink: "#0f1b1d", muted: "#5a6b6e", rule: "#e2e9ea", accent: "#0e7c7b", accent2: "#0a5f5e" },
  fonts: { heading: { kind: "default" }, body: { kind: "default" }, mono: { kind: "default" } },
  hero: {
    stageFrom: "#1a1a22",
    stageTo: "#241c2e",
    angle: 160,
    glow: "#8c2f39",
    outline: "#f5f1e8",
    iconFrom: "#8c2f39",
    iconTo: "#1f5f5b",
    imageUrl: null,
  },
};

// The colours of the first design. They are still what the backend sends when nobody has chosen any.
const FIRST_COLORS: Colors = { paper: "#f5f1e8", ink: "#1a1a22", muted: "#6b675d", rule: "#d9d3c4", accent: "#8c2f39", accent2: "#1f5f5b" };
const untouched = (c?: Partial<Colors>) => !c || (Object.keys(FIRST_COLORS) as (keyof Colors)[]).every((k) => c[k]?.toLowerCase() === FIRST_COLORS[k]);
// The site already comes with Google Sans; an uploaded copy would only make visitors download it twice.
const known = (f: FontChoice): FontChoice => (f.kind === "custom" && /^google\s*sans/i.test(f.family) ? { kind: "default" } : f);

// Fill anything an older backend response doesn't have yet, so the site never breaks.
export function mergeTheme(data: Partial<Theme> | null | undefined): Theme {
  const fonts = { ...DEFAULT_THEME.fonts, ...data?.fonts };
  return {
    colors: untouched(data?.colors) ? DEFAULT_THEME.colors : { ...DEFAULT_THEME.colors, ...data?.colors },
    fonts: { heading: known(fonts.heading), body: known(fonts.body), mono: known(fonts.mono) },
    hero: { ...DEFAULT_THEME.hero, ...data?.hero },
  };
}

// Browsers load uploaded font files from this site too (/api/fonts/... is forwarded to the backend).
export const PUBLIC_API = "";

// The CSS variable each role sets: titles, and everything else. Nothing on the site uses "mono" any more.
export const ROLE_VAR: Record<Role, string> = { heading: "--font-titles", body: "--font-text", mono: "--font-labels" };
const FALLBACK: Record<Role, string> = {
  heading: "system-ui, sans-serif",
  body: "system-ui, sans-serif",
  mono: "ui-monospace, SFMono-Regular, monospace",
};

export function fontStack(choice: FontChoice, role: Role): string | null {
  if (choice.kind === "default") return null;
  return `"${choice.family}", ${FALLBACK[role]}`;
}

export function googleFamilies(theme: Theme): string[] {
  return [theme.fonts.heading, theme.fonts.body].flatMap((f) => (f.kind === "google" ? [f.family] : []));
}

export function themeHref(theme: Theme): string | null {
  return googleHref(googleFamilies(theme));
}

export function fontFaceCss(choice: FontChoice): string {
  if (choice.kind !== "custom") return "";
  return `@font-face{font-family:"${choice.family}";src:url("${PUBLIC_API}${choice.url}") format("${choice.format}");font-weight:100 900;font-style:normal;font-display:swap}`;
}

const mix = (a: string, b: string, share: number) =>
  "#" +
  [1, 3, 5]
    .map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - share) + parseInt(b.slice(i, i + 2), 16) * share))
    .map((n) => n.toString(16).padStart(2, "0"))
    .join("");

/** The site's colours worked out from the chosen ones. Untouched choices keep the exact values in globals.css. */
export function colorVars(c: Colors): Record<string, string> {
  const d = DEFAULT_THEME.colors;
  const out: Record<string, string> = {};
  if (c.accent !== d.accent) {
    out["--brand"] = c.accent;
    out["--brand-deep"] = mix(c.accent, "#000000", 0.24);
    out["--brand-soft"] = mix(c.accent, "#ffffff", 0.89);
    out["--site-wash"] = mix(c.accent, "#ffffff", 0.95);
  }
  if (c.ink !== d.ink) {
    out["--site-ink"] = c.ink;
    out["--site-text"] = mix(c.ink, "#ffffff", 0.19);
  }
  if (c.muted !== d.muted) out["--site-muted"] = c.muted;
  if (c.rule !== d.rule) out["--site-line"] = c.rule;
  return out;
}

// `html:root` out-ranks the defaults declared on :root.
export function themeCss(theme: Theme): string {
  const vars = Object.entries(colorVars(theme.colors)).map(([k, v]) => `${k}:${v}`);
  for (const role of ["heading", "body"] as const) {
    const stack = fontStack(theme.fonts[role], role);
    if (stack) vars.push(`${ROLE_VAR[role]}:${stack}`);
  }
  const faces = [theme.fonts.heading, theme.fonts.body].map(fontFaceCss).join("");
  return `${faces}html:root{${vars.join(";")}}`;
}
