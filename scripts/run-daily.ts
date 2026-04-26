import { runDailyPipeline } from "../src/lib/pipeline";
import { sendTelegramDailyBrief } from "../src/lib/telegram";
import { prisma } from "../src/lib/db";

async function main() {
  const result = await runDailyPipeline();
  console.log(JSON.stringify(result, null, 2));

  await sendTelegramDailyBrief(result.dateKey).catch((error) => {
    console.warn("Telegram failed:", error);
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
