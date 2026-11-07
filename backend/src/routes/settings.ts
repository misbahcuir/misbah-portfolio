import { Router } from "express";
import { pool } from "../db.js";
import { DEFAULT_SETTINGS, settingsSchema, type Settings } from "../settings.js";
import { imageUrl } from "../storage.js";

const router = Router();

type ResolvedFont =
  | { kind: "default" }
  | { kind: "google"; family: string }
  | { kind: "custom"; fontId: number; family: string; url: string; format: string };

export async function loadSettings(): Promise<Settings> {
  const { rows } = await pool.query("SELECT data FROM site_settings WHERE id = 1");
  const parsed = settingsSchema.safeParse(rows[0]?.data);
  return parsed.success ? parsed.data : DEFAULT_SETTINGS;
}

// Public: the active theme, with uploaded fonts resolved to their names and file URLs.
router.get("/settings", async (_req, res) => {
  try {
    const settings = await loadSettings();
    const ids = Object.values(settings.fonts).flatMap((f) => (f.kind === "custom" ? [f.fontId] : []));
    const { rows } = ids.length
      ? await pool.query("SELECT id, name, format FROM fonts WHERE id = ANY($1::int[])", [ids])
      : { rows: [] as { id: number; name: string; format: string }[] };
    const byId = new Map(rows.map((r) => [r.id as number, r]));

    const resolve = (f: Settings["fonts"]["heading"]): ResolvedFont => {
      if (f.kind !== "custom") return f;
      const font = byId.get(f.fontId);
      // A deleted font falls back to the default so the site never breaks.
      if (!font) return { kind: "default" };
      return { kind: "custom", fontId: f.fontId, family: font.name, url: `/api/fonts/${f.fontId}/file`, format: font.format };
    };

    const { imageKey, ...heroStyle } = settings.hero;
    res.json({
      hero: { ...heroStyle, imageUrl: imageUrl(imageKey) },
      colors: settings.colors,
      fonts: { heading: resolve(settings.fonts.heading), body: resolve(settings.fonts.body), mono: resolve(settings.fonts.mono) },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load settings" });
  }
});

// Public: the font file itself. Content never changes for a given id, so it can be cached for a year.
router.get("/fonts/:id/file", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(404).json({ error: "Font not found" });
  try {
    const { rows } = await pool.query("SELECT mime, data FROM fonts WHERE id = $1", [id]);
    if (!rows[0]) return res.status(404).json({ error: "Font not found" });
    res.set({
      "Content-Type": rows[0].mime,
      "Cache-Control": "public, max-age=31536000, immutable",
      "Cross-Origin-Resource-Policy": "cross-origin",
      "X-Content-Type-Options": "nosniff",
    });
    res.send(rows[0].data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load font" });
  }
});

export default router;
