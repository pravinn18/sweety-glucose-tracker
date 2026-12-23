import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce.number().int().min(1).max(65535).default(5000),

  DATABASE_URL: z.string().min(1),

  JWT_SECRET: z.string().min(32),

  JWT_EXPIRES_IN: z.string().default("7d"),

  CLIENT_URL: z.string().url().default("http://localhost:5173"),

  QUEUE_REDIS_URL: z.string().trim().default(""),

  REMINDER_CRON: z.string().min(1).default("0 21 * * *"),

  APP_TIMEZONE: z.string().default("Asia/Kolkata"),
  REDIS_URL: z
    .string()
    .trim()
    .default("")
    .refine((value) => {
      if (!value) return true;

      try {
        const url = new URL(value);

        return (
          ["redis:", "rediss:"].includes(url.protocol) && Boolean(url.hostname)
        );
      } catch {
        return false;
      }
    }, "REDIS_URL must be a valid Redis connection URL."),

  REPORT_CACHE_TTL_SECONDS: z.coerce.number().int().min(1).max(300).default(60),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error(
    "Invalid environment variables:",
    result.error.flatten().fieldErrors,
  );

  throw new Error("Invalid environment configuration");
}

export const env = result.data;
