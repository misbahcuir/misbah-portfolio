import express from "express";
import cors from "cors";
import projects from "./routes/projects.js";
import contact from "./routes/contact.js";
import cookieParser from "cookie-parser";
import admin from "./routes/admin.js";
import entries from "./routes/entries.js";
import settingsRoutes from "./routes/settings.js";
import { pool } from "./db.js";

const app = express();
const port = Number(process.env.PORT ?? 4000);

app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? "http://localhost:3000", credentials: true }));
app.use(cookieParser());
app.use(express.json({ limit: "10kb" }));

app.get("/", (_req, res) => {
  res.json({
    message: "Misbah's portfolio API is up and running 🎉",
    endpoints: ["/api/health", "/api/projects", "/api/entries", "/api/contact (POST)"],
  });
});

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", db: "up" });
  } catch {
    res.status(503).json({ status: "degraded", db: "down" });
  }
});
app.use("/api/projects", projects);
app.use("/api/contact", contact);
app.use("/api/entries", entries);
app.use("/api", settingsRoutes);
app.use("/api/admin", admin);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
