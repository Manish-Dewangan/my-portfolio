import { Router } from "express";
import { Project } from "../models/Project.js";

const router = Router();

// Strip internal Mongoose / editorial metadata from public API responses
const PUBLIC_PROJECTION = "-__v -status";

// GET /api/projects — all published projects sorted by displayOrder
router.get("/", async (req, res, next) => {
  try {
    const filter = { status: "published" };
    if (req.query.category && req.query.category !== "all") {
      filter.category = String(req.query.category).trim().toLowerCase();
    }

    const projects = await Project.find(filter)
      .select(PUBLIC_PROJECTION)
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();

    res.json({ projects });
  } catch (err) {
    next(err);
  }
});

// GET /api/projects/featured — published featured projects
router.get("/featured", async (_req, res, next) => {
  try {
    const projects = await Project.find({
      status: "published",
      featured: true,
    })
      .select(PUBLIC_PROJECTION)
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();

    res.json({ projects });
  } catch (err) {
    next(err);
  }
});

// GET /api/projects/:slug — single published project by slug
router.get("/:slug", async (req, res, next) => {
  try {
    const slug = String(req.params.slug).trim().toLowerCase();
    const project = await Project.findOne({
      slug,
      status: "published",
    })
      .select(PUBLIC_PROJECTION)
      .lean();

    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    res.json({ project });
  } catch (err) {
    next(err);
  }
});

export default router;
