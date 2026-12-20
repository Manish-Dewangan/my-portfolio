import mongoose from "mongoose";
import { env } from "./env.js";

const GLOBAL_KEY = "__portfolioMongooseCache";

function getCache() {
  if (!globalThis[GLOBAL_KEY]) {
    globalThis[GLOBAL_KEY] = { conn: null, promise: null };
  }
  return globalThis[GLOBAL_KEY];
}

export async function connectDB() {
  const cache = getCache();

  // Reuse an established healthy connection across warm serverless invocations
  if (mongoose.connection.readyState === 1 && cache.conn) {
    return cache.conn;
  }

  // Clear stale cached state if the connection dropped
  if (mongoose.connection.readyState === 0 && cache.conn) {
    cache.conn = null;
    cache.promise = null;
  }

  if (!env.mongodbUri) {
    const err = new Error(
      "MONGODB_URI environment variable is not configured.",
    );
    err.statusCode = 500;
    throw err;
  }

  if (!cache.promise) {
    mongoose.set("strictQuery", true);
    cache.promise = mongoose
      .connect(env.mongodbUri, {
        serverSelectionTimeoutMS: 10000,
        bufferCommands: false,
      })
      .then((instance) => {
        cache.conn = instance;
        console.log(
          `MongoDB connected: ${instance.connection.host}/${instance.connection.name}`,
        );
        return instance;
      })
      .catch((err) => {
        cache.promise = null;
        cache.conn = null;
        throw err;
      });
  }

  return cache.promise;
}
