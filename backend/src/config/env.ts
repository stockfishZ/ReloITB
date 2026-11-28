import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  HOST: z.string().trim().min(1).default("0.0.0.0"),
  DB_PATH: z.string().trim().min(1).default("./data/reloitb.sqlite"),
  PRESENTER_PIN: z.string().trim().min(4).max(32).default("2011"),
  GOOGLE_FORM_URL: z
    .string()
    .trim()
    .url()
    .refine((u) => u.startsWith("http://") || u.startsWith("https://"), {
      message: "GOOGLE_FORM_URL must use http:// or https://"
    })
    .default("https://forms.gle/CONTOH-SURVEI-RELOITB"),
  PUBLIC_APP_URL: z
    .string()
    .trim()
    .url()
    .refine((u) => u.startsWith("http://") || u.startsWith("https://"), {
      message: "PUBLIC_APP_URL must use http:// or https://"
    })
    .default("http://localhost:5173"),
  CORS_ORIGINS: z.string().trim().min(1).default("*"),
  SERVE_STATIC_DIR: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined))
});

export type AppEnv = z.infer<typeof envSchema>;

export function loadEnv(overrides?: Partial<Record<string, string | undefined>>): AppEnv {
  const merged = {
    ...process.env,
    ...(overrides ?? {})
  };
  const parsed = envSchema.safeParse(merged);
  if (!parsed.success) {
    const flattened = z.flattenError(parsed.error);
    throw new Error(`Invalid environment configuration: ${JSON.stringify(flattened)}`);
  }
  return parsed.data;
}
