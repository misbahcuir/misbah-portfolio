import { createHash } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { pool } from "./db.js";

export const COOKIE = "admin_session";
const SECRET = process.env.JWT_SECRET;
if (!SECRET || SECRET.length < 32) {
  throw new Error("JWT_SECRET (32+ chars) is not set. Run `npm run admin:create` to generate it.");
}

const isProd = process.env.NODE_ENV === "production";

const SHORT_SESSION_S = 12 * 60 * 60;
const LONG_SESSION_S = 30 * 24 * 60 * 60; // "Keep me signed in"

export const cookieOptions = {
  httpOnly: true,
  secure: isProd,
  // Cross-site (separately hosted frontend) needs SameSite=None over HTTPS.
  sameSite: (isProd ? "none" : "lax") as "none" | "lax",
  path: "/",
};

type Admin = { id: number; username: string; password_hash: string };

// Ties a session to the password it was opened with, so changing the password ends every other session.
const passwordStamp = (hash: string) => createHash("sha256").update(hash).digest("base64url").slice(0, 22);

export function startSession(res: Response, admin: Admin, remember: boolean) {
  const seconds = remember ? LONG_SESSION_S : SHORT_SESSION_S;
  const token = jwt.sign({ sub: String(admin.id), stamp: passwordStamp(admin.password_hash), remember }, SECRET!, {
    expiresIn: seconds,
  });
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: seconds * 1000 });
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.[COOKIE];
  if (!token) return res.status(401).json({ error: "Not signed in" });

  let payload: jwt.JwtPayload;
  try {
    payload = jwt.verify(token, SECRET!) as jwt.JwtPayload;
  } catch {
    return res.status(401).json({ error: "Session expired" });
  }

  try {
    const { rows } = await pool.query<Admin>("SELECT id, username, password_hash FROM admin_users WHERE id = $1", [
      Number(payload.sub),
    ]);
    const admin = rows[0];
    if (!admin || payload.stamp !== passwordStamp(admin.password_hash)) {
      return res.status(401).json({ error: "Session expired" });
    }
    res.locals.admin = { id: admin.id, username: admin.username, remember: payload.remember === true };
    next();
  } catch (err) {
    console.error(err);
    res.status(503).json({ error: "The database is not responding. Try again in a moment." });
  }
}
