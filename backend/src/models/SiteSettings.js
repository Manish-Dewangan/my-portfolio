import mongoose from "mongoose";

export const DEFAULT_RESUME_URL = "/Manish_Dewangan_Resume.pdf";

const siteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: "default",
      immutable: true,
    },
    resumeUrl: {
      type: String,
      trim: true,
      default: DEFAULT_RESUME_URL,
      maxlength: [1000, "Resume URL cannot exceed 1000 characters"],
    },
  },
  {
    timestamps: true,
  },
);

export const SiteSettings = mongoose.model("SiteSettings", siteSettingsSchema);

