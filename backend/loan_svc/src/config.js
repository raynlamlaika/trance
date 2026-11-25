import { z } from "zod";

const envSchema = z.object({
      NODE_ENV: z.enum(["development", "production", "test"]).default("production"),
      PORT: z.coerce.number().int().positive().default(8003),
      LOG_LEVEL: z
        .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
        .default("info"),
      DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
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