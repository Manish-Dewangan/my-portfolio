import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { env } from "../config/env.js";
import { Admin } from "../models/Admin.js";
import { Project } from "../models/Project.js";
import { SiteSettings } from "../models/SiteSettings.js";

const EXISTING_PROJECTS = [
  {
    title: "MeetMovies",
    slug: "meetmovies",
    shortDescription: "An online movie ticket booking platform.",
    fullDescription:
      "MeetMovies is an online movie ticket booking platform built with the MERN stack and Tailwind CSS, offering a modern browsing experience for movies, theaters, and releases.",
    technologies: ["React", "MongoDB", "NodeJs", "ExpressJs", "Tailwind"],
    thumbnail: "/project_img/meet-movies-img.png",
    screenshots: ["/project_img/meet-movies-img.png"],
    githubUrl: "https://github.com/Manish-Dewangan/MeetMovies",
    liveDemoUrl: "https://meet-movies.vercel.app/",
    category: "fullstack",
    featured: true,
    status: "published",
    displayOrder: 0,
  },
  {
    title: "EmpTrack",
    slug: "emptrack",
    shortDescription:
      "Built a full-stack Employee Management System using the MERN stack with JWT-based authentication.",
    fullDescription:
      "EmpTrack is a full-stack Employee Management System engineered with React, Node.js, Express.js, MongoDB, and Tailwind CSS, featuring JWT-based authentication with dedicated Admin and Employee portals.",
    technologies: ["React", "MongoDB", "NodeJs", "ExpressJs", "Tailwind"],
    thumbnail: "/project_img/EmpTrack.png",
    screenshots: ["/project_img/EmpTrack.png"],
    githubUrl: "https://github.com/Manish-Dewangan/EmpTrack",
    liveDemoUrl: "https://emp-track-ems.vercel.app/",
    category: "fullstack",
    featured: true,
    status: "published",
    displayOrder: 1,
  },
  {
    title: "Media Search",
    slug: "media-search",
    shortDescription:
      "Developed a React-based media search app with real-time image and video search functionality using API integration and a responsive UI.",
    fullDescription:
      "Media Search is a responsive React application powered by Redux and LocalStorage that enables real-time photo and video search via API integration with collection saving support.",
    technologies: ["React", "Redux", "LocalStorage"],
    thumbnail: "/project_img/mediasearch.png",
    screenshots: ["/project_img/mediasearch.png"],
    githubUrl: "https://github.com/Manish-Dewangan/MediaSearch",
    liveDemoUrl: "https://media-searchh.vercel.app/",
    category: "basic",
    featured: true,
    status: "published",
    displayOrder: 2,
  },
  {
    title: "CountUp",
    slug: "countup",
    shortDescription:
      "Built a simple and responsive calculator using HTML, CSS, and JavaScript with support for basic arithmetic operations and an intuitive UI.",
    fullDescription:
      "CountUp is a clean, responsive web calculator crafted with HTML5, CSS, and vanilla JavaScript supporting arithmetic operations, delete, and reset controls in an intuitive interface.",
    technologies: ["HTML5", "CSS", "JavaScript"],
    thumbnail: "/project_img/countup.png",
    screenshots: ["/project_img/countup.png"],
    githubUrl: "https://github.com/Manish-Dewangan/CountUp_The-Calculator",
    liveDemoUrl: "https://count-up-the-calculator.vercel.app/",
    category: "basic",
    featured: false,
    status: "published",
    displayOrder: 3,
  },
];

async function runSeed() {
  const resetAdmin = process.argv.includes("--reset-admin");
  await connectDB();

  // 1. Seed initial Admin account from env variables (no hardcoded credentials)
  if (!env.adminEmail || !env.adminPassword) {
    console.warn(
      "Skipping admin seed: ADMIN_EMAIL or ADMIN_PASSWORD not set in backend/.env",
    );
  } else {
    const existingAdmin = await Admin.findOne({ email: env.adminEmail });
    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash(env.adminPassword, 12);
      await Admin.create({
        name: env.adminName,
        email: env.adminEmail,
        passwordHash,
        role: "admin",
      });
      console.log(`Admin account created for: ${env.adminEmail}`);
    } else if (resetAdmin) {
      existingAdmin.name = env.adminName;
      existingAdmin.passwordHash = await bcrypt.hash(env.adminPassword, 12);
      existingAdmin.tokenVersion = (existingAdmin.tokenVersion ?? 0) + 1;
      await existingAdmin.save();
      console.log(
        `Admin password synced & existing JWT sessions revoked for: ${env.adminEmail}`,
      );
    } else {
      console.log(
        `Admin account already exists for: ${env.adminEmail} (pass --reset-admin to sync password from backend/.env)`,
      );
    }
  }

  // 2. Idempotently migrate existing portfolio projects into MongoDB
  let inserted = 0;
  let skipped = 0;

  for (const project of EXISTING_PROJECTS) {
    const exists = await Project.exists({ slug: project.slug });
    if (exists) {
      skipped += 1;
      continue;
    }
    await Project.create(project);
    inserted += 1;
  }

  const total = await Project.countDocuments();
  console.log(
    `Project migration complete — inserted: ${inserted}, skipped (already existed): ${skipped}, total in DB: ${total}`,
  );

  // 3. Seed default site settings (Resume URL) without overwriting existing customization
  const existingSettings = await SiteSettings.exists({ key: "default" });
  if (!existingSettings) {
    await SiteSettings.create({
      key: "default",
      resumeUrl:
        "https://res.cloudinary.com/dm7lxtbgi/image/upload/v1781988329/Manish_Dewangan_Resume_iel698.pdf",
    });
    console.log("Default SiteSettings seeded with existing resume URL.");
  } else {
    console.log("SiteSettings already exists — preserved existing resume URL.");
  }
}

runSeed()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
