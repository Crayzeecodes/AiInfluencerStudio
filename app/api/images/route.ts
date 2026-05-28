import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { stringifyJsonArray } from "@/lib/prompts";

export async function GET(req: NextRequest) {
  const influencerId = req.nextUrl.searchParams.get("influencerId");

  const images = await prisma.generatedImage.findMany({
    where: influencerId ? { influencerId } : undefined,
    include: { influencer: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(images);
}

export async function PATCH(req: NextRequest) {
  const { id, tags } = await req.json();

  if (!id) {
    return NextResponse.json({ error: "Image ID required" }, { status: 400 });
  }

  const image = await prisma.generatedImage.update({
    where: { id },
    data: { tags: stringifyJsonArray(tags || []) },
  });

  return NextResponse.json(image);
}
