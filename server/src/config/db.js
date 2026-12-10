import mongoose from "mongoose";
import { env } from "./env.js";

const READY_STATES = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

export function getDbStatus() {
  return {
    state: READY_STATES[mongoose.connection.readyState] || "unknown",
    connected: mongoose.connection.readyState === 1,
    database: mongoose.connection.name || null,
  };
}

export async function connectDatabase() {
  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log(`[db] MongoDB connected: ${mongoose.connection.name}`);
    return true;
  } catch (err) {
    console.warn(`[db] MongoDB connection deferred/unavailable: ${err.message}`);
    return false;
  }
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.log("[db] MongoDB disconnected gracefully.");
  }
}
