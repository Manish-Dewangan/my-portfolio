import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Project title is required"],
      trim: true,
      maxlength: [120, "Title cannot exceed 120 characters"],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    shortDescription: {
      type: String,
      required: [true, "Short description is required"],
      trim: true,
      maxlength: [320, "Short description cannot exceed 320 characters"],
    },
    fullDescription: {
      type: String,
      default: "",
      trim: true,
      maxlength: [5000, "Full description cannot exceed 5000 characters"],
    },
    technologies: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length <= 25,
        message: "Cannot specify more than 25 technologies",
      },
    },
    thumbnail: {
      type: String,
      default: "",
      trim: true,
    },
    screenshots: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length <= 12,
        message: "Cannot attach more than 12 screenshots",
      },
    },
    githubUrl: {
      type: String,
      default: "",
      trim: true,
    },
    liveDemoUrl: {
      type: String,
      default: "",
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      default: "fullstack",
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      index: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

projectSchema.index({ status: 1, displayOrder: 1, createdAt: -1 });

export const Project = mongoose.model("Project", projectSchema);
