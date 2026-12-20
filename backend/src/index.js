import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";
import { env, validateServerEnv } from "./config/env.js";
import { connectDB } from "./config/db.js";
import { uploadsDir } from "./middleware/upload.js";
import { errorHandler } from "./middleware/errorHandler.js";
import projectRoutes from "./routes/projectRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

const app = express();

// Trust upstream reverse proxy in production (required for accurate rate-limit IPs & Secure cookies)
app.set("trust proxy", env.trustProxy);

// Strict Helmet defaults (CORP stays same-origin for JSON APIs)
app.use(helmet());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || env.allowedOrigins.includes(origin.replace(/\/+$/, ""))) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  }),
);

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many requests. Please try again later." },
});

app.use("/api", apiLimiter);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

// Scope cross-origin CORP strictly to static uploaded images with nosniff (local/non-serverless only)
if (!env.isServerless) {
  app.use(
    "/uploads",
    (_req, res, next) => {
      res.set("Cross-Origin-Resource-Policy", "cross-origin");
      res.set("X-Content-Type-Options", "nosniff");
      next();
    },
    express.static(uploadsDir),
  );
}

// Minimal health check (no internal storage/provider disclosure)
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

// Lazily establish (and reuse) MongoDB connection for serverless requests
async function ensureDatabase(_req, _res, next) {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
}

// Public & Admin API routes
app.use("/api/projects", ensureDatabase, projectRoutes);
app.use("/api/settings", ensureDatabase, settingsRoutes);
app.use("/api/admin", ensureDatabase, adminRoutes);

// 404 handler for unknown API routes
app.use("/api", (_req, res) => {
  res.status(404).json({ message: "API endpoint not found." });
});

app.use(errorHandler);

async function start() {
  validateServerEnv();
  await connectDB();
  app.listen(env.port, () => {
    console.log(`Portfolio API running at http://localhost:${env.port} (${env.nodeEnv})`);
  });
}

export default app;

if (env.isServerless) {
  if (!env.jwtSecret || env.jwtSecret.length < 32) {
    console.error(
      "CONFIGURATION ERROR: JWT_SECRET must be set in Vercel Environment Variables and be at least 32 characters long.",
    );
  }
  if (!env.mongodbUri) {
    console.error(
      "CONFIGURATION ERROR: MONGODB_URI must be set in Vercel Environment Variables.",
    );
  }
} else {
  start().catch((err) => {
    console.error("Failed to start server:", err.message || err);
    process.exit(1);
  });
}
