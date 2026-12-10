import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  MONGODB_URI: z.string().min(1).default("mongodb://127.0.0.1:27017/daily_brew"),
  CORS_ORIGIN: z
    .string()
    .default("http://localhost:5173,http://127.0.0.1:5173"),
  JWT_SECRET: z.string().default("dev-only-jwt-secret-change-me"),
  JWT_EXPIRES_IN: z.string().default("7d"),
  ADMIN_SEED_EMAIL: z.string().email().default("support@dailybrew.in"),
  ADMIN_SEED_PASSWORD: z.string().min(8).default("AdminBrew@2026"),
  AI_SERVICE_URL: z.string().url().default("http://127.0.0.1:8000"),
  INTERNAL_SERVICE_KEY: z.string().default("dev-internal-key"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid server environment configuration:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
