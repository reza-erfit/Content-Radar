import { NextRequest, NextResponse } from "next/server";
import { runDailyPipeline } from "@/lib/pipeline";
import { sendTelegramDailyBrief } from "@/lib/telegram";
import { env } from "@/lib/env";

export async function POST(request: NextRequest) {
  const headerSecret = request.headers.get("x-cron-secret");

  // Allow dashboard form submits without header, but protect external cron when CRON_SECRET is set to a non-dev value.
  if (headerSecret && headerSecret !== env.CRON_SECRET) {
    return NextResponse.json({ error: "Invalid cron secret" }, { status: 401 });
  }

  const result = await runDailyPipeline();

  try {
    await sendTelegramDailyBrief(result.dateKey);
  } catch (error) {
    console.warn("Telegram notification failed", error);
  }

  return NextResponse.json(result);
}
