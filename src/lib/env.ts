import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_APP_URL: z.string().default("http://localhost:3000"),
  PLATFORM_BASE_DOMAIN: z.string().default("isomorphic.in"),
  PLATFORM_PROTOCOL: z.enum(["http", "https"]).default("http"),
  MONGODB_URI: z.string().default("mongodb://127.0.0.1:27017/isopharmacy"),
  MONGODB_DB_NAME: z.string().default("isopharmacy"),
  SESSION_SECRET: z.string().default("dev-only-session-secret-change-in-production-32b"),
  ENCRYPTION_KEY: z.string().default("dev-only-encryption-key-change-in-production-32"),
  SESSION_TTL_DAYS: z.coerce.number().int().positive().default(7),
  STALE_PUBLICATION_DAYS: z.coerce.number().int().positive().default(7),
  STORAGE_PROVIDER: z.enum(["local", "r2", "mongodb"]).default("mongodb"),
  LOCAL_STORAGE_DIR: z.string().default(".storage"),
  R2_ACCOUNT_ID: z.string().optional(),
  R2_ACCESS_KEY_ID: z.string().optional(),
  R2_SECRET_ACCESS_KEY: z.string().optional(),
  R2_BUCKET_NAME: z.string().optional(),
  R2_PUBLIC_BASE_URL: z.string().optional(),
  EMAIL_PROVIDER: z.enum(["console", "resend"]).default("console"),
  EMAIL_FROM: z.string().default("noreply@isomorphic.in"),
  RESEND_API_KEY: z.string().optional(),
  WHATSAPP_API_ENABLED: z.string().default("false"),
  RAZORPAY_ENABLED: z.string().default("false"),
  RAZORPAY_KEY_ID: z.string().optional(),
  RAZORPAY_KEY_SECRET: z.string().optional(),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional(),
});

export type AppEnv = z.infer<typeof envSchema>;

let cachedEnv: AppEnv | null = null;

export function getEnv(): AppEnv {
  if (!cachedEnv) {
    cachedEnv = envSchema.parse(process.env);
  }
  return cachedEnv;
}
