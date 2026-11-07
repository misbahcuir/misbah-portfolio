import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { appendFile, chmod, writeFile } from "node:fs/promises";
import bcrypt from "bcryptjs";
import pg from "pg";

// Creates (or resets) the admin login.
//   npm run admin:create                      -> username "admin", random password
//   ADMIN_USERNAME=me ADMIN_PASSWORD=... npm run admin:create
// The plaintext password is written to backend/.admin-credentials (git-ignored), never logged.
const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL_UNPOOLED is not set.");

const username = process.env.ADMIN_USERNAME ?? "admin";
const generated = !process.env.ADMIN_PASSWORD;
const password = process.env.ADMIN_PASSWORD ?? randomBytes(15).toString("base64url");
if (password.length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters.");

const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  const hash = await bcrypt.hash(password, 12);
  await client.query(
    `INSERT INTO admin_users (username, password_hash) VALUES ($1, $2)
     ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
    [username, hash],
  );
} finally {
  await client.end();
}

const envFile = new URL("../.env", import.meta.url);
if (!existsSync(envFile) || !(await import("node:fs/promises").then((f) => f.readFile(envFile, "utf8"))).includes("JWT_SECRET=")) {
  await appendFile(envFile, `JWT_SECRET=${randomBytes(48).toString("base64url")}\n`);
  console.log("generated JWT_SECRET in backend/.env");
}

if (generated) {
  const file = new URL("../.admin-credentials", import.meta.url);
  await writeFile(file, `username: ${username}\npassword: ${password}\n`, { mode: 0o600 });
  await chmod(file, 0o600);
  console.log(`admin "${username}" saved. Password written to backend/.admin-credentials`);
} else {
  console.log(`admin "${username}" saved with the password you supplied`);
}
