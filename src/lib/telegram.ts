import { env } from "@/lib/env";
import { prisma } from "@/lib/db";

export async function sendTelegramDailyBrief(dateKey: string) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return { sent: false };

  const ideas = await prisma.dailyIdea.findMany({
    where: { date: dateKey },
    orderBy: [{ confidenceScore: "desc" }, { createdAt: "asc" }],
    take: 10
  });

  const text = [
    `🚀 Reza Content Radar — ${dateKey}`,
    "",
    ...ideas.map((idea, index) => `${index + 1}. ${idea.title}\n${idea.bestPlatform} · Score ${idea.confidenceScore}/10 · ${idea.priority}`),
    "",
    `${env.APP_URL}/dashboard`
  ].join("\n");

  const response = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: env.TELEGRAM_CHAT_ID,
      text,
      disable_web_page_preview: true
    })
  });

  if (!response.ok) {
    throw new Error(`Telegram failed: ${await response.text()}`);
  }

  return { sent: true };
}
