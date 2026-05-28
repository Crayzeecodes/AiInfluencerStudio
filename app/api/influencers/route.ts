import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildBasePrompt, stringifyJsonArray } from "@/lib/prompts";
import { DEFAULT_CHECKPOINT } from "@/lib/constants";

export async function GET() {
  const influencers = await prisma.influencer.findMany({
    include: { _count: { select: { images: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(
    influencers.map((inf) => ({
      ...inf,
      imageCount: inf._count.images,
    }))
  );
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const {
    name,
    age,
    ethnicity,
    skinTone,
    hairStyle,
    hairColor,
    eyeColor,
    bodyType,
    bio,
    basePrompt,
    negativePrompt,
    seed,
    modelName,
    stylePresetIds = [],
  } = body;

  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  const finalBasePrompt =
    basePrompt ||
    buildBasePrompt({
      name,
      ethnicity,
      skinTone,
      hairStyle,
      hairColor,
      eyeColor,
      bodyType,
    });

  const influencer = await prisma.influencer.create({
    data: {
      name,
      age: age ? parseInt(String(age), 10) : null,
      ethnicity,
      skinTone,
      hairStyle,
      hairColor,
      eyeColor,
      bodyType,
      bio,
      basePrompt: finalBasePrompt,
      negativePrompt: negativePrompt || undefined,
      seed: seed ? parseInt(String(seed), 10) : 42,
      modelName: modelName || DEFAULT_CHECKPOINT,
      stylePresetIds: stringifyJsonArray(stylePresetIds),
    },
  });

  return NextResponse.json(influencer, { status: 201 });
}
