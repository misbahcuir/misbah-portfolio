import { Router } from "express";
import { pool } from "../db.js";
import { uploadPrefix } from "../storage.js";

export const DOCS = ["site", "home", "education", "experience", "publications", "leadership", "activities", "recognition", "contact"] as const;
export type DocKey = (typeof DOCS)[number];
export const isDoc = (v: string): v is DocKey => (DOCS as readonly string[]).includes(v);

const router = Router();

// Public: every saved document. Pages never edited are missing here; the site shows its built-in words for those.
router.get("/", async (_req, res) => {
  try {
    const { rows } = await pool.query<{ key: string; data: unknown }>("SELECT key, data FROM content");
    res.json(Object.fromEntries(rows.map((r) => [r.key, r.data])));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load content" });
  }
});

// The site defines which fields a page has (frontend/src/lib/content.ts) and ignores anything else.
// Here we only make sure a document is plain data of a sane size, with no unsafe addresses.
const LINK_KEYS = new Set(["link", "image", "file"]);
const SAFE_LINK = /^(https?:\/\/|mailto:|\/(?!\/)|#)/i;

export function contentProblem(value: unknown, key = "", depth = 0): string | null {
  if (depth > 8) return "This page is nested too deeply";
  if (typeof value === "string") {
    if (value.length > 5000) return "One of the texts is too long (5,000 characters at most)";
    if (LINK_KEYS.has(key) && value !== "" && !SAFE_LINK.test(value)) return `This link doesn't work: ${value.slice(0, 80)}`;
    return null;
  }
  if (typeof value === "boolean" || typeof value === "number" || value === null) return null;
  if (Array.isArray(value)) {
    if (value.length > 100) return "A list can have 100 items at most";
    for (const v of value) {
      const problem = contentProblem(v, key, depth + 1);
      if (problem) return problem;
    }
    return null;
  }
  for (const [k, v] of Object.entries(value as object)) {
    const problem = contentProblem(v, k, depth + 1);
    if (problem) return problem;
  }
  return null;
}

// Storage keys of the uploaded files a document uses.
export function uploadsIn(data: unknown): Set<string> {
  const prefix = uploadPrefix();
  const found = new Set<string>();
  const walk = (v: unknown) => {
    if (typeof v === "string") {
      if (prefix && v.startsWith(prefix)) found.add(`content/${v.slice(prefix.length)}`);
    } else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  walk(data);
  return found;
}

export default router;
