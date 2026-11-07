import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

export const COOKIE = "admin_session";
const SECRET = process.env.JWT_SECRET;
if (!SECRET || SECRET.length < 32) {
  throw new Error("JWT_SECRET (32+ chars) is not set. Run `npm run admin:create` to generate it.");
}

const isProd = process.env.NODE_ENV === "production";

export const cookieOptions = {
  httpOnly: true,
  secure: isProd,
  // Cross-site (separately hosted frontend) needs SameSite=None over HTTPS.
  sameSite: (isProd ? "none" : "lax") as "none" | "lax",
  maxAge: 12 * 60 * 60 * 1000,
  path: "/",
};

export function signSession(admin: { id: number; username: string }) {
  return jwt.sign({ sub: String(admin.id), username: admin.username }, SECRET!, { expiresIn: "12h" });
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.[COOKIE];
  if (!token) return res.status(401).json({ error: "Not signed in" });
  try {
    const payload = jwt.verify(token, SECRET!) as jwt.JwtPayload;
    res.locals.admin = { id: Number(payload.sub), username: payload.username as string };
    next();
  } catch {
    res.status(401).json({ error: "Session expired" });
  }
}
