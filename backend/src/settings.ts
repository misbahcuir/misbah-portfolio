import { z } from "zod";

const color = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a #rrggbb colour");

export const fontChoice = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("default") }),
  z.object({ kind: z.literal("google"), family: z.string().regex(/^[A-Za-z0-9 ]{1,40}$/) }),
  z.object({ kind: z.literal("custom"), fontId: z.number().int().positive() }),
]);

// Home page hero: colours of the dark stage, glow, lettering and card icons, plus the profile image.
export const heroStyleSchema = z.object({
  stageFrom: color,
  stageTo: color,
  angle: z.number().int().min(0).max(360),
  glow: color,
  outline: color,
  iconFrom: color,
  iconTo: color,
});

export const DEFAULT_HERO_STYLE: z.infer<typeof heroStyleSchema> = {
  stageFrom: "#1a1a22",
  stageTo: "#241c2e",
  angle: 160,
  glow: "#8c2f39",
  outline: "#f5f1e8",
  iconFrom: "#8c2f39",
  iconTo: "#1f5f5b",
};

// imageKey is the uploaded profile image in object storage. It is only changed by the upload routes.
export const heroSchema = heroStyleSchema.extend({ imageKey: z.string().max(200).nullable().default(null) });

export const settingsSchema = z.object({
  colors: z.object({
    paper: color,
    ink: color,
    muted: color,
    rule: color,
    accent: color,
    accent2: color,
  }),
  fonts: z.object({ heading: fontChoice, body: fontChoice, mono: fontChoice }),
  // Older saved settings have no hero block yet: fall back to the defaults instead of discarding everything.
  hero: heroSchema.default({ ...DEFAULT_HERO_STYLE, imageKey: null }),
});

export type Settings = z.infer<typeof settingsSchema>;

// Matches the built-in theme in the frontend's globals.css.
export const DEFAULT_SETTINGS: Settings = {
  colors: {
    paper: "#f5f1e8",
    ink: "#1a1a22",
    muted: "#6b675d",
    rule: "#d9d3c4",
    accent: "#8c2f39",
    accent2: "#1f5f5b",
  },
  fonts: { heading: { kind: "default" }, body: { kind: "default" }, mono: { kind: "default" } },
  hero: { ...DEFAULT_HERO_STYLE, imageKey: null },
};

// Identify the real font format from its first bytes instead of trusting the file name.
export function detectFont(buf: Buffer): { format: "woff2" | "woff" | "truetype" | "opentype"; mime: string } | null {
  const tag = buf.subarray(0, 4).toString("latin1");
  if (tag === "wOF2") return { format: "woff2", mime: "font/woff2" };
  if (tag === "wOFF") return { format: "woff", mime: "font/woff" };
  if (tag === "OTTO") return { format: "opentype", mime: "font/otf" };
  if (buf.length > 4 && (buf.readUInt32BE(0) === 0x00010000 || tag === "true")) return { format: "truetype", mime: "font/ttf" };
  return null;
}
