import { readFile } from "node:fs/promises";
import { pool } from "./db.js";

// Loads data/entries.json (exported from the original CV content) when the table is empty. The sample course, award and project come from a migration and don't count.
const { rows } = await pool.query("SELECT count(*)::int AS n FROM entries WHERE section NOT IN ('course', 'award', 'project')");
if (rows[0].n > 0) {
  console.log("entries already seeded");
} else {
  const items: Record<string, unknown>[] = JSON.parse(await readFile(new URL("../data/entries.json", import.meta.url), "utf8"));
  for (const e of items) {
    await pool.query(
      `INSERT INTO entries (section, title, org, place, period, note, bullets, tags, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [e.section, e.title, e.org, e.place, e.period, e.note, e.bullets, e.tags, e.sort_order],
    );
  }
  console.log(`seeded ${items.length} entries`);
}
await pool.end();
