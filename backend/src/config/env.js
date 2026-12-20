import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const nodeEnv = process.env.NODE_ENV || "development";
const isProd = nodeEnv === "production";
const isServerless = Boolean(process.env.VERCEL);
const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";

function parseTrustProxy(raw, prodDefault) {
  if (raw === undefined || raw === "") return prodDefault ? 1 : false;
  if (raw === "true") return true;
  if (raw === "false") return false;
  const num = Number(raw);
  return Number.isInteger(num) && num >= 0 ? num : raw;
}

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  isProd,
  isServerless,
  clientUrl,
  allowedOrigins: clientUrl
    .split(",")
    .map((url) => url.trim().replace(/\/+$/, ""))
    .filter(Boolean),
  trustProxy: parseTrustProxy(process.env.TRUST_PROXY, isProd),
  mongodbUri:
    process.env.MONGODB_URI ||
    (isServerless ? "" : "mongodb://127.0.0.1:27017/manish_portfolio"),
  jwtSecret: process.env.JWT_SECRET || "",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "24h",
  adminName: process.env.ADMIN_NAME || "Manish Dewangan",
  adminEmail: (process.env.ADMIN_EMAIL || "").trim().toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || "",
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
    apiKey: process.env.CLOUDINARY_API_KEY || "",
    apiSecret: process.env.CLOUDINARY_API_SECRET || "",
  },
};

export const isCloudinaryConfigured = Boolean(
  env.cloudinary.cloudName &&
    env.cloudinary.apiKey &&
    env.cloudinary.apiSecret,
);

export function validateServerEnv() {
  if (!env.jwtSecret || env.jwtSecret.length < 32) {
    throw new Error(
      "FATAL: JWT_SECRET must be configured in backend/.env (or environment variables) and be at least 32 characters long.",
    );
  }
  if (env.isProd && !env.allowedOrigins.every((o) => o.startsWith("https://"))) {
    console.warn(
      "SECURITY WARNING: One or more CLIENT_URL origins do not use HTTPS in production.",
    );
  }
}
