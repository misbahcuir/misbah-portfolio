import { Router } from "express";
import { z } from "zod";
import { pool } from "../db.js";

const router = Router();

const schema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(200),
  message: z.string().trim().min(1).max(2000),
});

router.post("/", async (req, res) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors });
  }
  try {
    const { name, email, message } = parsed.data;
    await pool.query("INSERT INTO messages (name, email, message) VALUES ($1, $2, $3)", [name, email, message]);
    res.status(201).json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not save message" });
  }
});

export default router;
