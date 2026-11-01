import jwt from "jsonwebtoken";
import { Admin } from "../models/Admin.js";
import { env } from "../config/env.js";

export const COOKIE_NAME = "admin_token";

export function getCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? "strict" : "lax",
    maxAge: 24 * 60 * 60 * 1000,
    path: "/",
  };
}

export function getClearCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? "strict" : "lax",
    path: "/",
  };
}

export function setNoStoreHeaders(res) {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  res.set("Pragma", "no-cache");
}

export function signAdminToken(admin) {
  if (!env.jwtSecret || env.jwtSecret.length < 32) {
    throw new Error("JWT_SECRET is missing or too short.");
  }
  return jwt.sign(
    {
      sub: admin._id.toString(),
      email: admin.email,
      role: admin.role,
      ver: admin.tokenVersion ?? 0,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn },
  );
}

// Explicit Origin/Referer CSRF defense for state-changing admin endpoints
export function verifyTrustedOrigin(req, res, next) {
  const safeMethods = new Set(["GET", "HEAD", "OPTIONS"]);
  if (safeMethods.has(req.method)) return next();

  const originHeader = req.headers.origin;
  const refererHeader = req.headers.referer;

  let requestOrigin = "";
  if (originHeader) {
    requestOrigin = String(originHeader).trim().replace(/\/+$/, "");
  } else if (refererHeader) {
    try {
      requestOrigin = new URL(String(refererHeader)).origin.replace(/\/+$/, "");
    } catch {
      return res.status(403).json({ message: "Forbidden: invalid request referer." });
    }
  }

  // If browser sent Origin/Referer, enforce exact allowlist match
  if (requestOrigin) {
    if (!env.allowedOrigins.includes(requestOrigin)) {
      return res.status(403).json({ message: "Forbidden: untrusted request origin." });
    }
    return next();
  }

  // Reject cookie-authenticated state-changing requests with no Origin/Referer (CSRF defense-in-depth)
  if (req.cookies?.[COOKIE_NAME]) {
    return res
      .status(403)
      .json({ message: "Forbidden: missing Origin header on authenticated request." });
  }

  // Allow non-cookie login requests from trusted same-host clients when no Origin is present
  return next();
}

export async function requireAdmin(req, res, next) {
  setNoStoreHeaders(res);

  try {
    if (!env.jwtSecret) {
      return res
        .status(500)
        .json({ message: "Server authentication secret is not configured." });
    }

    // Strict HttpOnly cookie authentication only (no unused Bearer header fallback)
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) {
      return res.status(401).json({ message: "Authentication required." });
    }

    const payload = jwt.verify(token, env.jwtSecret);
    if (!payload?.sub || payload.role !== "admin") {
      return res.status(403).json({ message: "Admin access required." });
    }

    const admin = await Admin.findById(payload.sub).select(
      "_id name email role tokenVersion lastLoginAt",
    );
    if (!admin) {
      return res.status(401).json({ message: "Admin account not found." });
    }

    // Instant server-side revocation check against tokenVersion
    const currentVersion = admin.tokenVersion ?? 0;
    if (typeof payload.ver !== "number" || payload.ver !== currentVersion) {
      res.clearCookie(COOKIE_NAME, getClearCookieOptions());
      return res.status(401).json({ message: "Session has been revoked. Please sign in again." });
    }

    req.admin = admin;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Session expired. Please log in again." });
    }
    if (err.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "Invalid authentication token." });
    }
    next(err);
  }
}
