import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { normalizeUrl } from "@/lib/utils";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const url = normalizeUrl(String(body.url ?? ""));
  const note = body.note ? String(body.note) : null;

  if (!url.startsWith("http")) {
    return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
  }

  const manual = await prisma.manualSource.create({
    data: { url, note }
  });

  await prisma.source.upsert({
    where: { url },
    update: {
      title: note ?? url,
      rawText: note ?? undefined,
      collectedAt: new Date()
    },
    create: {
      platform: "manual",
      url,
      title: note ?? url,
      rawText: note ?? undefined,
      metrics: { manualSourceId: manual.id }
    }
  });

  return NextResponse.json({ ok: true, manual });
}
