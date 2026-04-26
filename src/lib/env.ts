import { z } from "zod";

const envSchema = z.object({
  APP_URL: z.string().default("http://localhost:3000"),
  DASHBOARD_PASSWORD: z.string().default("changeme"),
  SESSION_SECRET: z.string().default("dev-secret-change-me"),
  CRON_SECRET: z.string().default("dev-cron-secret"),
  TIMEZONE: z.string().default("Asia/Jakarta"),
  CRON_TIME: z.string().default("0 5 * * *"),

  DATABASE_URL: z.string().optional(),

  OPENCLAW_BASE_URL: z.string().default("http://host.docker.internal:18789/v1"),
  OPENCLAW_API_KEY: z.string().optional(),
  OPENCLAW_MODEL: z.string().default("openclaw/default"),
  OPENCLAW_TIMEOUT_MS: z.coerce.number().default(90000),

  YOUTUBE_API_KEY: z.string().optional(),
  YOUTUBE_KEYWORDS: z.string().default("AI Indonesia,Gemini AI,Claude AI,OpenAI,AI video,deepfake Indonesia,tools AI"),

  X_BEARER_TOKEN: z.string().optional(),
  X_SEARCH_QUERY: z.string().default('(AI OR Gemini OR Claude OR OpenAI OR "AI video" OR deepfake) lang:id OR lang:en'),

  NEWS_API_KEY: z.string().optional(),
  NEWS_QUERY: z.string().default('AI OR Gemini OR Claude OR OpenAI OR "AI video" OR "artificial intelligence"'),

  RSS_FEEDS: z.string().default(""),
  GOOGLE_TRENDS_GEO: z.string().default("ID"),

  TELEGRAM_BOT_TOKEN: z.string().optional(),
  TELEGRAM_CHAT_ID: z.string().optional()
});

export const env = envSchema.parse(process.env);

export function csv(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}
