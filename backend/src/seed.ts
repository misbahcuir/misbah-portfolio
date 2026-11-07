import { readFile } from "node:fs/promises";
import { pool } from "./db.js";

// Loads data/projects.json into the projects table, only when the table is empty.
const { rows } = await pool.query("SELECT count(*)::int AS n FROM projects");
if (rows[0].n > 0) {
  console.log("projects already seeded");
} else {
  const items: { title: string; description: string; tags: string[]; url?: string; repo?: string }[] = JSON.parse(
    await readFile(new URL("../data/projects.json", import.meta.url), "utf8"),
  );
  for (const p of items) {
    await pool.query("INSERT INTO projects (title, description, tags, url, repo) VALUES ($1, $2, $3, $4, $5)", [
      p.title,
      p.description,
      p.tags,
      p.url ?? null,
      p.repo ?? null,
    ]);
  }
  console.log(`seeded ${items.length} project(s)`);
}
await pool.end();
