import { Router } from "express";
import { DEFAULT_RESUME_URL, SiteSettings } from "../models/SiteSettings.js";

const router = Router();

// GET /api/settings — intentionally public site settings (resume link only, zero internal fields)
router.get("/", async (_req, res, next) => {
  try {
    const doc = await SiteSettings.findOne({ key: "default" })
      .select("resumeUrl updatedAt -_id")
      .lean();

    res.json({
      resumeUrl: doc?.resumeUrl || DEFAULT_RESUME_URL,
    });
  } catch (err) {
    next(err);
  }
});

export default router;

