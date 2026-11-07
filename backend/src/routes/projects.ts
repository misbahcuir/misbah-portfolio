import { Router } from "express";
import { pool } from "../db.js";

const router = Router();
const columns = "id, title, description, tags, url, repo";

router.get("/", async (_req, res) => {
  try {
    const { rows } = await pool.query(`SELECT ${columns} FROM projects ORDER BY id`);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load projects" });
  }
});

router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(404).json({ error: "Project not found" });
  try {
    const { rows } = await pool.query(`SELECT ${columns} FROM projects WHERE id = $1`, [id]);
    if (!rows[0]) return res.status(404).json({ error: "Project not found" });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load projects" });
  }
});

export default router;
