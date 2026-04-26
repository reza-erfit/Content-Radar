import cron from "node-cron";
import { env } from "../src/lib/env";
import { runDailyPipeline } from "../src/lib/pipeline";
import { sendTelegramDailyBrief } from "../src/lib/telegram";

console.log(`[worker] Reza Content Radar worker started. Schedule: ${env.CRON_TIME}, TZ: ${env.TIMEZONE}`);

cron.schedule(
  env.CRON_TIME,
  async () => {
    console.log("[worker] Running daily pipeline…");
    try {
      const result = await runDailyPipeline();
      console.log("[worker] Daily pipeline result:", result);
      await sendTelegramDailyBrief(result.dateKey);
    } catch (error) {
      console.error("[worker] Daily pipeline failed:", error);
    }
  },
  { timezone: env.TIMEZONE }
);
