import { z } from "zod";

const envSchema = z.object({
      NODE_ENV: z.enum(["development", "production", "test"]).default("production"),
      PORT: z.coerce.number().int().positive().default(8003),
      LOG_LEVEL: z
        .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
        .default("info"),
      DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
      JWT_SECRET: z
        .string()
        .min(1, "JWT_SECRET is required (the same secret auth signs tokens with)"),
      JWT_ALGO: z.enum(["HS256", "HS384", "HS512"]).default("HS256"),
      POOL_SVC_URL: z.url().default("http://pool_svc:8000"),
      MIN_MEMBERSHIP_DAYS: z.coerce.number().int().nonnegative().default(30),
      MAX_CONTRIBUTION_MULTIPLIER: z.coerce.number().int().positive().default(2),
      MAX_POOL_SHARE_PERCENT: z.coerce.number().int().min(1).max(100).default(20),
      NOTIFY_BASE_URL: z.url().default("http://notif-api:3001"),
      DEFAULT_AFTER_DAYS: z.coerce.number().int().nonnegative().default(30),
      AUTH_BASE_URL: z.url().default("http://auth-backend:3000"),
      INTERNAL_SERVICE_TOKEN: z.string().min(1),
});

function loadConfig() {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `  ${issue.path.join(".")}: ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid environment configuration:\n${details}`);
  }
  return parsed.data;
}

export const config = loadConfig();
export const ALLOWED_INSTALLMENTS = [3, 6, 12];