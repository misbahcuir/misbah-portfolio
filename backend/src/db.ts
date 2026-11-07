import pg from "pg";

// Pooled connection string (PgBouncer) for normal app traffic.
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set. Run `neon env pull` or set it in the environment.");
}

// node-postgres suits this long-running Express server: the pool is reused across requests.
export const pool = new pg.Pool({ connectionString, max: 10 });

pool.on("error", (err) => {
  console.error("Unexpected idle database client error", err);
});
