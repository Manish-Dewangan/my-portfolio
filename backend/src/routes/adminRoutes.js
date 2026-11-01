import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { rateLimit } from "express-rate-limit";
import mongoose from "mongoose";
import { Admin } from "../models/Admin.js";
import { Project } from "../models/Project.js";
import { DEFAULT_RESUME_URL, SiteSettings } from "../models/SiteSettings.js";
import { env } from "../config/env.js";
import {
  COOKIE_NAME,
  getClearCookieOptions,
  getCookieOptions,
  requireAdmin,
  setNoStoreHeaders,
  signAdminToken,
  verifyTrustedOrigin,
} from "../middleware/auth.js";
import {
  persistUploadedImage,
  uploadSingleImage,
} from "../middleware/upload.js";
import { generateUniqueSlug } from "../utils/slugify.js";
import {
  isValidUrlOrRelativePath,
  validateProjectPayload,
} from "../utils/validators.js";

const router = Router();

// Strict brute-force protection on login (only counts failed attempts)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many failed login attempts. Try again in 15 minutes." },
});

const adminActionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many admin requests. Please slow down." },
});

const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Upload rate limit reached. Please try again later." },
});

// Enforce explicit Origin/Referer allowlist on all state-changing admin endpoints (CSRF protection)
router.use(verifyTrustedOrigin);

// POST /api/admin/login
router.post("/login", loginLimiter, async (req, res, next) => {
  setNoStoreHeaders(res);
  try {
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";
    const password =
      typeof req.body?.password === "string" ? req.body.password : "";

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required." });
    }

    const admin = await Admin.findOne({ email }).select("+passwordHash");
    if (!admin) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const match = await bcrypt.compare(password, admin.passwordHash);
    if (!match) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const token = signAdminToken(admin);
    res.cookie(COOKIE_NAME, token, getCookieOptions());

    res.json({
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        lastLoginAt: admin.lastLoginAt,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/logout — Revokes JWT server-side (increments tokenVersion) AND clears cookie with matching attributes
router.post("/logout", async (req, res) => {
  setNoStoreHeaders(res);
  const token = req.cookies?.[COOKIE_NAME];

  if (token && env.jwtSecret) {
    try {
      const payload = jwt.verify(token, env.jwtSecret);
      if (payload?.sub && mongoose.Types.ObjectId.isValid(payload.sub)) {
        await Admin.findByIdAndUpdate(payload.sub, {
          $inc: { tokenVersion: 1 },
        });
      }
    } catch {
      // Token invalid/expired — still clear cookie cleanly
    }
  }

  res.clearCookie(COOKIE_NAME, getClearCookieOptions());
  res.json({ message: "Logged out and session revoked." });
});

// All routes below require valid, non-revoked HttpOnly cookie session
router.use(requireAdmin);
router.use(adminActionLimiter);

// GET /api/admin/me
router.get("/me", (req, res) => {
  res.json({
    admin: {
      id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role,
      lastLoginAt: req.admin.lastLoginAt,
    },
  });
});

// GET /api/admin/stats
router.get("/stats", async (_req, res, next) => {
  try {
    const [total, published, draft, featured] = await Promise.all([
      Project.countDocuments(),
      Project.countDocuments({ status: "published" }),
      Project.countDocuments({ status: "draft" }),
      Project.countDocuments({ featured: true }),
    ]);

    res.json({
      stats: { total, published, draft, featured },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/projects
router.get("/projects", async (req, res, next) => {
  try {
    const filter = {};
    const { status, category, search, featured } = req.query;

    if (status && ["draft", "published"].includes(status)) {
      filter.status = status;
    }
    if (category && category !== "all") {
      filter.category = String(category).trim().toLowerCase();
    }
    if (featured === "true") {
      filter.featured = true;
    } else if (featured === "false") {
      filter.featured = false;
    }
    if (search && typeof search === "string" && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const rx = new RegExp(escaped, "i");
      filter.$or = [
        { title: rx },
        { shortDescription: rx },
        { technologies: rx },
        { category: rx },
      ];
    }

    const projects = await Project.find(filter)
      .select("-__v")
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();

    res.json({ projects });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/projects
router.post("/projects", async (req, res, next) => {
  try {
    const { isValid, errors, data } = validateProjectPayload(req.body || {}, {
      isCreate: true,
    });
    if (!isValid) {
      return res.status(400).json({ message: "Validation failed", errors });
    }

    data.slug = await generateUniqueSlug(Project, data.slug || data.title);

    if (data.displayOrder === undefined) {
      const last = await Project.findOne()
        .sort({ displayOrder: -1 })
        .select("displayOrder")
        .lean();
      data.displayOrder = last ? last.displayOrder + 1 : 0;
    }

    const project = await Project.create(data);
    res.status(201).json({ project });
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/projects/:id
router.put("/projects/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid project ID." });
    }

    const existing = await Project.findById(id);
    if (!existing) {
      return res.status(404).json({ message: "Project not found." });
    }

    const { isValid, errors, data } = validateProjectPayload(req.body || {}, {
      isCreate: false,
    });
    if (!isValid) {
      return res.status(400).json({ message: "Validation failed", errors });
    }

    if (data.slug !== undefined && data.slug !== existing.slug) {
      data.slug = await generateUniqueSlug(
        Project,
        data.slug || data.title || existing.title,
        id,
      );
    }

    Object.assign(existing, data);
    await existing.save();

    res.json({ project: existing });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/admin/projects/:id
router.delete("/projects/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid project ID." });
    }

    const deleted = await Project.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "Project not found." });
    }

    res.json({ message: "Project deleted successfully.", id });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/settings — fetch editable site settings (Resume PDF URL)
router.get("/settings", async (_req, res, next) => {
  try {
    const doc = await SiteSettings.findOne({ key: "default" })
      .select("resumeUrl updatedAt -_id")
      .lean();

    res.json({
      settings: {
        resumeUrl: doc?.resumeUrl || DEFAULT_RESUME_URL,
        updatedAt: doc?.updatedAt || null,
      },
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/settings — update Resume PDF link (strict http/https or relative path validation)
router.put("/settings", async (req, res, next) => {
  try {
    const raw =
      typeof req.body?.resumeUrl === "string" ? req.body.resumeUrl.trim() : null;

    if (raw === null) {
      return res.status(400).json({ message: "Resume URL must be a string." });
    }
    if (raw.length > 1000) {
      return res
        .status(400)
        .json({ message: "Resume URL cannot exceed 1000 characters." });
    }
    if (raw && !isValidUrlOrRelativePath(raw)) {
      return res.status(400).json({
        message: "Resume URL must start with https://, http://, or /.",
      });
    }

    const updated = await SiteSettings.findOneAndUpdate(
      { key: "default" },
      { $set: { resumeUrl: raw || DEFAULT_RESUME_URL } },
      { upsert: true, returnDocument: "after", runValidators: true },
    )
      .select("resumeUrl updatedAt -_id")
      .lean();

    res.json({ settings: updated });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/upload — Upload validated real image (magic bytes verified)
router.post("/upload", uploadLimiter, (req, res, next) => {
  uploadSingleImage(req, res, async (err) => {
    if (err) return next(err);
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image file provided." });
      }
      const saved = await persistUploadedImage(req.file);
      res.status(201).json(saved);
    } catch (uploadErr) {
      next(uploadErr);
    }
  });
});

export default router;
