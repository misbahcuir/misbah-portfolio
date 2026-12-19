import { Router } from "express";
import { pool } from "../db.js";
import { imageUrl } from "../storage.js";

const router = Router();

export const SECTIONS = ["education", "experience", "leadership", "publication", "project", "course", "award"] as const;
export const COLUMNS = "id, section, title, org, place, period, note, bullets, tags, link, image_key, sort_order";

export type EntryRow = {
  id: number;
  section: string;
  title: string;
  org: string;
  place: string;
  period: string;
  note: string;
  bullets: string[];
  tags: string[];
  link: string | null;
  image_key: string | null;
  sort_order: number;
};

export function toEntry({ image_key, ...row }: EntryRow) {
  return { ...row, image_url: imageUrl(image_key) };
}

// Public: GET /api/entries or /api/entries?section=education
router.get("/", async (req, res) => {
  const section = typeof req.query.section === "string" ? req.query.section : null;
  if (section && !(SECTIONS as readonly string[]).includes(section)) return res.status(400).json({ error: "Unknown section" });
  try {
    const { rows } = await pool.query<EntryRow>(
      `SELECT ${COLUMNS} FROM entries ${section ? "WHERE section = $1" : ""} ORDER BY section, sort_order, id`,
      section ? [section] : [],
    );
    res.json(rows.map(toEntry));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load entries" });
  }
});

export default router;
