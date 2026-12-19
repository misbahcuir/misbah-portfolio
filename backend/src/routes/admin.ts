import { Router } from "express";
import bcrypt from "bcryptjs";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { pool } from "../db.js";
import multer from "multer";
import { COOKIE, cookieOptions, requireAdmin, startSession } from "../auth.js";
import { COLUMNS, SECTIONS, toEntry, type EntryRow } from "./entries.js";
import { contentProblem, isDoc, uploadsIn } from "./content.js";
import { MAX_IMAGE_BYTES, deleteImage, detectImage, detectPdf, imageUrl, putImage } from "../storage.js";
import { DEFAULT_SETTINGS, detectFont, heroStyleSchema, settingsSchema } from "../settings.js";
import { loadSettings } from "./settings.js";

const router = Router();

const attemptLimiter = () =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many attempts. Try again in 15 minutes." },
  });

// Compared against when the username doesn't exist, so timing doesn't reveal valid usernames.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);

const loginSchema = z.object({
  username: z.string().trim().min(1).max(100),
  password: z.string().min(1).max(200),
  remember: z.boolean().default(false),
});

router.post("/login", attemptLimiter(), async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Enter your username and password" });
  try {
    const { rows } = await pool.query("SELECT id, username, password_hash FROM admin_users WHERE username = $1", [
      parsed.data.username,
    ]);
    const admin = rows[0];
    const ok = await bcrypt.compare(parsed.data.password, admin?.password_hash ?? DUMMY_HASH);
    if (!admin || !ok) return res.status(401).json({ error: "Incorrect username or password" });
    startSession(res, admin, parsed.data.remember);
    res.json({ ok: true, username: admin.username });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Sign-in failed" });
  }
});

router.post("/logout", (_req, res) => {
  res.clearCookie(COOKIE, cookieOptions);
  res.json({ ok: true });
});

// Everything below needs a valid admin session.
router.use(requireAdmin);

router.get("/me", (_req, res) => {
  res.json({ username: res.locals.admin.username });
});

// Change the username, the password, or both. Always asks for the current password.
const accountSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password").max(200),
  username: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9._@-]{3,60}$/, "Username: 3 to 60 letters, numbers or . _ @ -")
    .optional(),
  newPassword: z
    .string()
    .min(12, "New password must be at least 12 characters")
    // bcrypt only reads the first 72 bytes, so anything longer would be silently cut off.
    .refine((v) => Buffer.byteLength(v) <= 72, "New password is too long")
    .optional(),
});

router.put("/account", attemptLimiter(), async (req, res) => {
  const parsed = accountSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid request" });
  const { currentPassword, username, newPassword } = parsed.data;
  if (!username && !newPassword) return res.status(400).json({ error: "Nothing to change" });
  const { id, remember } = res.locals.admin as { id: number; remember: boolean };
  try {
    const { rows } = await pool.query("SELECT username, password_hash FROM admin_users WHERE id = $1", [id]);
    // 400, not 401: the session itself is fine.
    if (!rows[0] || !(await bcrypt.compare(currentPassword, rows[0].password_hash))) {
      return res.status(400).json({ error: "Current password is incorrect" });
    }
    const hash = newPassword ? await bcrypt.hash(newPassword, 12) : rows[0].password_hash;
    const { rows: saved } = await pool.query(
      "UPDATE admin_users SET username = $1, password_hash = $2 WHERE id = $3 RETURNING id, username, password_hash",
      [username ?? rows[0].username, hash, id],
    );
    startSession(res, saved[0], remember);
    res.json({ ok: true, username: saved[0].username });
  } catch (err) {
    if ((err as { code?: string }).code === "23505") return res.status(409).json({ error: "That username is taken" });
    console.error(err);
    res.status(500).json({ error: "Could not save your sign-in details" });
  }
});

router.get("/stats", async (_req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT
        (SELECT count(*)::int FROM messages) AS messages,
        (SELECT count(*)::int FROM messages WHERE NOT read) AS unread,
        (SELECT count(*)::int FROM projects) AS projects,
        (SELECT count(*)::int FROM messages WHERE received_at > now() - interval '7 days') AS last_7_days
    `);
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load stats" });
  }
});

router.get("/messages", async (_req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, name, email, message, read, received_at FROM messages ORDER BY received_at DESC LIMIT 200",
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load messages" });
  }
});

router.patch("/messages/:id", async (req, res) => {
  const id = Number(req.params.id);
  const parsed = z.object({ read: z.boolean() }).safeParse(req.body);
  if (!Number.isInteger(id) || !parsed.success) return res.status(400).json({ error: "Invalid request" });
  try {
    const { rowCount } = await pool.query("UPDATE messages SET read = $1 WHERE id = $2", [parsed.data.read, id]);
    if (!rowCount) return res.status(404).json({ error: "Message not found" });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not update message" });
  }
});

router.delete("/messages/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid request" });
  try {
    const { rowCount } = await pool.query("DELETE FROM messages WHERE id = $1", [id]);
    if (!rowCount) return res.status(404).json({ error: "Message not found" });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not delete message" });
  }
});

const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https?:\/\//i.test(v), "Must start with http:// or https://")
  .optional();

const projectSchema = z.object({
  title: z.string().trim().min(1).max(150),
  description: z.string().trim().min(1).max(1000),
  tags: z.array(z.string().trim().min(1).max(40)).max(12).default([]),
  url: optionalUrl,
  repo: optionalUrl,
});

router.post("/projects", async (req, res) => {
  const parsed = projectSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid project", details: parsed.error.flatten().fieldErrors });
  const p = parsed.data;
  try {
    const { rows } = await pool.query(
      "INSERT INTO projects (title, description, tags, url, repo) VALUES ($1, $2, $3, $4, $5) RETURNING id, title, description, tags, url, repo",
      [p.title, p.description, p.tags, p.url || null, p.repo || null],
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not save project" });
  }
});

router.delete("/projects/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid request" });
  try {
    const { rowCount } = await pool.query("DELETE FROM projects WHERE id = $1", [id]);
    if (!rowCount) return res.status(404).json({ error: "Project not found" });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not delete project" });
  }
});

// ---- CV entries (education, experience, leadership, publications) ----

const lines = z.array(z.string().trim().min(1).max(5000)).max(80).default([]); // a paragraph each
const entrySchema = z.object({
  section: z.enum(SECTIONS),
  title: z.string().trim().min(1).max(300),
  org: z.string().trim().max(300).default(""),
  place: z.string().trim().max(300).default(""),
  period: z.string().trim().max(100).default(""),
  note: z.string().trim().max(500).default(""),
  bullets: lines,
  tags: z.array(z.string().trim().min(1).max(120)).max(60).default([]),
  link: optionalUrl,
});

router.post("/entries", async (req, res) => {
  const parsed = entrySchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid entry", details: parsed.error.flatten().fieldErrors });
  const e = parsed.data;
  try {
    const { rows } = await pool.query<EntryRow>(
      `INSERT INTO entries (section, title, org, place, period, note, bullets, tags, link, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9,
               COALESCE((SELECT max(sort_order) + 1 FROM entries WHERE section = $1), 0))
       RETURNING ${COLUMNS}`,
      [e.section, e.title, e.org, e.place, e.period, e.note, e.bullets, e.tags, e.link || null],
    );
    res.status(201).json(toEntry(rows[0]));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not save entry" });
  }
});

router.put("/entries/:id", async (req, res) => {
  const id = Number(req.params.id);
  const parsed = entrySchema.omit({ section: true }).safeParse(req.body);
  if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid request" });
  if (!parsed.success) return res.status(400).json({ error: "Invalid entry", details: parsed.error.flatten().fieldErrors });
  const e = parsed.data;
  try {
    const { rows } = await pool.query<EntryRow>(
      `UPDATE entries SET title = $1, org = $2, place = $3, period = $4, note = $5, bullets = $6, tags = $7, link = $8
       WHERE id = $9 RETURNING ${COLUMNS}`,
      [e.title, e.org, e.place, e.period, e.note, e.bullets, e.tags, e.link || null, id],
    );
    if (!rows[0]) return res.status(404).json({ error: "Entry not found" });
    res.json(toEntry(rows[0]));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not update entry" });
  }
});

router.delete("/entries/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid request" });
  try {
    const { rows } = await pool.query("DELETE FROM entries WHERE id = $1 RETURNING image_key", [id]);
    if (!rows[0]) return res.status(404).json({ error: "Entry not found" });
    await deleteImage(rows[0].image_key);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not delete entry" });
  }
});

// Swap an entry with its neighbour in the same section.
router.post("/entries/:id/move", async (req, res) => {
  const id = Number(req.params.id);
  const parsed = z.object({ direction: z.enum(["up", "down"]) }).safeParse(req.body);
  if (!Number.isInteger(id) || !parsed.success) return res.status(400).json({ error: "Invalid request" });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows: me } = await client.query("SELECT section FROM entries WHERE id = $1", [id]);
    if (!me[0]) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "Entry not found" });
    }
    // Renumber the section 0..n-1 in current order, then swap the two neighbours.
    const { rows } = await client.query("SELECT id FROM entries WHERE section = $1 ORDER BY sort_order, id", [me[0].section]);
    const ids: number[] = rows.map((r) => r.id);
    const i = ids.indexOf(id);
    const j = parsed.data.direction === "up" ? i - 1 : i + 1;
    if (j >= 0 && j < ids.length) [ids[i], ids[j]] = [ids[j], ids[i]];
    await client.query("UPDATE entries e SET sort_order = o.ord FROM unnest($1::int[]) WITH ORDINALITY AS o(id, ord) WHERE e.id = o.id", [ids]);
    await client.query("COMMIT");
    res.json({ ok: true });
  } catch (err) {
    await client.query("ROLLBACK").catch(() => null);
    console.error(err);
    res.status(500).json({ error: "Could not reorder" });
  } finally {
    client.release();
  }
});

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_IMAGE_BYTES, files: 1 } });

router.post("/entries/:id/image", (req, res) => {
  upload.single("image")(req, res, async (uploadErr) => {
    const id = Number(req.params.id);
    if (uploadErr) {
      const tooBig = uploadErr instanceof multer.MulterError && uploadErr.code === "LIMIT_FILE_SIZE";
      return res.status(400).json({ error: tooBig ? "Image must be 4 MB or smaller" : "Upload failed" });
    }
    if (!Number.isInteger(id) || !req.file) return res.status(400).json({ error: "Choose an image to upload" });
    const kind = detectImage(req.file.buffer);
    if (!kind) return res.status(400).json({ error: "Only JPEG, PNG or WebP images are allowed" });
    try {
      const { rows: old } = await pool.query("SELECT image_key FROM entries WHERE id = $1", [id]);
      if (!old[0]) return res.status(404).json({ error: "Entry not found" });
      const key = await putImage(req.file.buffer, kind);
      const { rows } = await pool.query<EntryRow>(`UPDATE entries SET image_key = $1 WHERE id = $2 RETURNING ${COLUMNS}`, [key, id]);
      await deleteImage(old[0].image_key);
      res.json(toEntry(rows[0]));
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Could not store image" });
    }
  });
});

router.delete("/entries/:id/image", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid request" });
  try {
    const { rows: old } = await pool.query("SELECT image_key FROM entries WHERE id = $1", [id]);
    if (!old[0]) return res.status(404).json({ error: "Entry not found" });
    const { rows } = await pool.query<EntryRow>(`UPDATE entries SET image_key = NULL WHERE id = $1 RETURNING ${COLUMNS}`, [id]);
    await deleteImage(old[0].image_key);
    res.json(toEntry(rows[0]));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not remove image" });
  }
});

// ---- Pages: every word, list, link and picture that isn't a CV entry ----

router.put("/content/:key", async (req, res) => {
  const { key } = req.params;
  const data: unknown = req.body;
  if (!isDoc(key)) return res.status(404).json({ error: "Page not found" });
  if (!data || typeof data !== "object" || Array.isArray(data)) return res.status(400).json({ error: "Invalid request" });
  const problem = contentProblem(data);
  if (problem) return res.status(400).json({ error: problem });
  try {
    const { rows: old } = await pool.query("SELECT data FROM content WHERE key = $1", [key]);
    await pool.query(
      `INSERT INTO content (key, data) VALUES ($1, $2)
       ON CONFLICT (key) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`,
      [key, data],
    );
    // Files this page used before and no longer does.
    const kept = uploadsIn(data);
    await Promise.all([...uploadsIn(old[0]?.data)].filter((k) => !kept.has(k)).map(deleteImage));
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not save the page" });
  }
});

// A picture, or a PDF for the CV. Returns its address, which is then saved with the page.
router.post("/uploads", (req, res) => {
  upload.single("file")(req, res, async (uploadErr) => {
    if (uploadErr) {
      const tooBig = uploadErr instanceof multer.MulterError && uploadErr.code === "LIMIT_FILE_SIZE";
      return res.status(400).json({ error: tooBig ? "The file must be 4 MB or smaller" : "Upload failed" });
    }
    if (!req.file) return res.status(400).json({ error: "Choose a file to upload" });
    const kind = detectImage(req.file.buffer) ?? detectPdf(req.file.buffer);
    if (!kind) return res.status(400).json({ error: "Only JPEG, PNG, WebP or PDF files are allowed" });
    try {
      res.status(201).json({ url: imageUrl(await putImage(req.file.buffer, kind, "content")) });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Could not store the file" });
    }
  });
});

// ---- Appearance: colours, fonts and uploaded font files ----

router.get("/settings", async (_req, res) => {
  try {
    res.json(await loadSettings());
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load settings" });
  }
});

// Saving appearance never touches the profile image: that has its own upload routes.
const settingsInput = settingsSchema.omit({ hero: true }).extend({ hero: heroStyleSchema.optional() });

router.put("/settings", async (req, res) => {
  const parsed = settingsInput.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid settings", details: parsed.error.flatten() });
  const ids = Object.values(parsed.data.fonts).flatMap((f) => (f.kind === "custom" ? [f.fontId] : []));
  try {
    if (ids.length) {
      const { rows } = await pool.query("SELECT id FROM fonts WHERE id = ANY($1::int[])", [ids]);
      if (rows.length !== new Set(ids).size) return res.status(400).json({ error: "An uploaded font no longer exists" });
    }
    const current = await loadSettings();
    const next = {
      colors: parsed.data.colors,
      fonts: parsed.data.fonts,
      hero: { ...(parsed.data.hero ?? current.hero), imageKey: current.hero.imageKey },
    };
    await saveSettings(next);
    res.json(next);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not save settings" });
  }
});

router.post("/settings/reset", async (_req, res) => {
  try {
    const current = await loadSettings();
    await pool.query("DELETE FROM site_settings WHERE id = 1");
    await deleteImage(current.hero.imageKey);
    res.json(DEFAULT_SETTINGS);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not reset settings" });
  }
});

async function saveSettings(settings: Awaited<ReturnType<typeof loadSettings>>) {
  await pool.query(
    `INSERT INTO site_settings (id, data) VALUES (1, $1)
     ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`,
    [settings],
  );
}

const heroUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_IMAGE_BYTES, files: 1 } });

// Profile image for the home page hero (a cutout with a transparent background works best).
router.post("/hero-image", (req, res) => {
  heroUpload.single("image")(req, res, async (uploadErr) => {
    if (uploadErr) {
      const tooBig = uploadErr instanceof multer.MulterError && uploadErr.code === "LIMIT_FILE_SIZE";
      return res.status(400).json({ error: tooBig ? "Image must be 4 MB or smaller" : "Upload failed" });
    }
    if (!req.file) return res.status(400).json({ error: "Choose an image to upload" });
    const kind = detectImage(req.file.buffer);
    if (!kind) return res.status(400).json({ error: "Only JPEG, PNG or WebP images are allowed" });
    try {
      const current = await loadSettings();
      const key = await putImage(req.file.buffer, kind, "hero");
      await saveSettings({ ...current, hero: { ...current.hero, imageKey: key } });
      await deleteImage(current.hero.imageKey);
      res.json({ imageUrl: imageUrl(key) });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Could not store image" });
    }
  });
});

router.delete("/hero-image", async (_req, res) => {
  try {
    const current = await loadSettings();
    await saveSettings({ ...current, hero: { ...current.hero, imageKey: null } });
    await deleteImage(current.hero.imageKey);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not remove image" });
  }
});

const MAX_FONT_BYTES = 2 * 1024 * 1024;
const fontUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_FONT_BYTES, files: 1 } });

router.get("/fonts", async (_req, res) => {
  try {
    const { rows } = await pool.query("SELECT id, name, format, size, created_at FROM fonts ORDER BY name");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load fonts" });
  }
});

router.post("/fonts", (req, res) => {
  fontUpload.single("font")(req, res, async (uploadErr) => {
    if (uploadErr) {
      const tooBig = uploadErr instanceof multer.MulterError && uploadErr.code === "LIMIT_FILE_SIZE";
      return res.status(400).json({ error: tooBig ? "Font must be 2 MB or smaller" : "Upload failed" });
    }
    if (!req.file) return res.status(400).json({ error: "Choose a font file to upload" });
    const name = String(req.body?.name ?? "").trim();
    if (!/^[A-Za-z0-9 _-]{1,40}$/.test(name)) {
      return res.status(400).json({ error: "Name: 1 to 40 letters, numbers, spaces, dashes or underscores" });
    }
    const kind = detectFont(req.file.buffer);
    if (!kind) return res.status(400).json({ error: "Only WOFF2, WOFF, TTF or OTF font files are allowed" });
    try {
      const { rows } = await pool.query(
        "INSERT INTO fonts (name, format, mime, data, size) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, format, size, created_at",
        [name, kind.format, kind.mime, req.file.buffer, req.file.size],
      );
      res.status(201).json(rows[0]);
    } catch (err) {
      if ((err as { code?: string }).code === "23505") return res.status(409).json({ error: "A font with that name already exists" });
      console.error(err);
      res.status(500).json({ error: "Could not save font" });
    }
  });
});

router.delete("/fonts/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid request" });
  try {
    const { rowCount } = await pool.query("DELETE FROM fonts WHERE id = $1", [id]);
    if (!rowCount) return res.status(404).json({ error: "Font not found" });
    // Anything using this font goes back to the default.
    const settings = await loadSettings();
    let changed = false;
    for (const role of ["heading", "body", "mono"] as const) {
      const f = settings.fonts[role];
      if (f.kind === "custom" && f.fontId === id) {
        settings.fonts[role] = { kind: "default" };
        changed = true;
      }
    }
    if (changed) {
      await pool.query("UPDATE site_settings SET data = $1, updated_at = now() WHERE id = 1", [settings]);
    }
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not delete font" });
  }
});

export default router;
