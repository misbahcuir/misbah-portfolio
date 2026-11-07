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
  colors: { paper: "#f5f1e8", ink: "#1a1a22", muted: "#6b675d", rule: "#d9d3c4", accent: "#8c2f39", accent2: "#1f5f5b" },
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

// Fill anything an older backend response doesn't have yet, so the site never breaks.
export function mergeTheme(data: Partial<Theme> | null | undefined): Theme {
  return {
    colors: { ...DEFAULT_THEME.colors, ...data?.colors },
    fonts: { ...DEFAULT_THEME.fonts, ...data?.fonts },
    hero: { ...DEFAULT_THEME.hero, ...data?.hero },
  };
}

// Public address that browsers use to reach the API (font files are loaded from here).
export const PUBLIC_API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

// The CSS variable each role overrides (they feed Tailwind's font-serif / font-sans / font-mono).
export const ROLE_VAR: Record<Role, string> = { heading: "--font-serif", body: "--font-inter", mono: "--font-jb-mono" };
const FALLBACK: Record<Role, string> = {
  heading: 'Georgia, "Times New Roman", serif',
  body: "system-ui, sans-serif",
  mono: "ui-monospace, SFMono-Regular, monospace",
};

export function fontStack(choice: FontChoice, role: Role): string | null {
  if (choice.kind === "default") return null;
  return `"${choice.family}", ${FALLBACK[role]}`;
}

export function googleFamilies(theme: Theme): string[] {
  return Object.values(theme.fonts).flatMap((f) => (f.kind === "google" ? [f.family] : []));
}

export function themeHref(theme: Theme): string | null {
  return googleHref(googleFamilies(theme));
}

export function fontFaceCss(choice: FontChoice): string {
  if (choice.kind !== "custom") return "";
  return `@font-face{font-family:"${choice.family}";src:url("${PUBLIC_API}${choice.url}") format("${choice.format}");font-weight:100 900;font-style:normal;font-display:swap}`;
}

// `html:root` out-ranks the defaults declared on :root and on next/font's class.
export function themeCss(theme: Theme): string {
  const vars = Object.entries(theme.colors).map(([k, v]) => `--${k === "accent2" ? "accent-2" : k}:${v}`);
  for (const role of Object.keys(theme.fonts) as Role[]) {
    const stack = fontStack(theme.fonts[role], role);
    if (stack) vars.push(`${ROLE_VAR[role]}:${stack}`);
  }
  const h = theme.hero;
  vars.push(
    `--hero-from:${h.stageFrom}`,
    `--hero-to:${h.stageTo}`,
    `--hero-angle:${h.angle}`,
    `--hero-glow:${h.glow}`,
    `--hero-outline:${h.outline}`,
    `--hero-icon-from:${h.iconFrom}`,
    `--hero-icon-to:${h.iconTo}`,
  );
  const faces = Object.values(theme.fonts).map(fontFaceCss).join("");
  return `${faces}html:root{${vars.join(";")}}`;
}
