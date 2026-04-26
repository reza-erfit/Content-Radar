import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { openclaw } from "@/lib/openclaw";
import { carouselPrompt, SYSTEM_PROMPT } from "@/lib/prompts";

export async function POST(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const idea = await prisma.dailyIdea.findUnique({ where: { id } });
  if (!idea) return NextResponse.json({ error: "Idea not found" }, { status: 404 });

  try {
    const content = await openclaw.chat(
      [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: carouselPrompt(JSON.stringify(idea, null, 2)) }
      ],
      { temperature: 0.5, maxTokens: 4500 }
    );

    await prisma.ideaAsset.create({
      data: { ideaId: id, type: "carousel", content }
    });

    return NextResponse.json({ content });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
