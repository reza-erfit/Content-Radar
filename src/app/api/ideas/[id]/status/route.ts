import { NextRequest, NextResponse } from "next/server";
import { IdeaStatus } from "@prisma/client";
import { prisma } from "@/lib/db";

const allowed = new Set(Object.values(IdeaStatus));

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const status = String(body.status ?? "");

  if (!allowed.has(status as IdeaStatus)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const idea = await prisma.dailyIdea.update({
    where: { id },
    data: { status: status as IdeaStatus }
  });

  return NextResponse.json({ idea });
}
