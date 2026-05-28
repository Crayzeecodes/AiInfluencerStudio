import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildBasePrompt, stringifyJsonArray } from "@/lib/prompts";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const influencer = await prisma.influencer.findUnique({
    where: { id: params.id },
    include: {
      images: { orderBy: { createdAt: "desc" } },
      _count: { select: { images: true } },
    },
  });

  if (!influencer) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({
    ...influencer,
    imageCount: influencer._count.images,
  });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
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
    profilePic,
    stylePresetIds,
  } = body;

  const existing = await prisma.influencer.findUnique({
    where: { id: params.id },
  });

  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const influencer = await prisma.influencer.update({
    where: { id: params.id },
    data: {
      name: name ?? existing.name,
      age: age !== undefined ? (age ? parseInt(String(age), 10) : null) : existing.age,
      ethnicity: ethnicity ?? existing.ethnicity,
      skinTone: skinTone ?? existing.skinTone,
      hairStyle: hairStyle ?? existing.hairStyle,
      hairColor: hairColor ?? existing.hairColor,
      eyeColor: eyeColor ?? existing.eyeColor,
      bodyType: bodyType ?? existing.bodyType,
      bio: bio ?? existing.bio,
      basePrompt:
        basePrompt ||
        buildBasePrompt({
          name: name || existing.name,
          ethnicity: ethnicity ?? existing.ethnicity,
          skinTone: skinTone ?? existing.skinTone,
          hairStyle: hairStyle ?? existing.hairStyle,
          hairColor: hairColor ?? existing.hairColor,
          eyeColor: eyeColor ?? existing.eyeColor,
          bodyType: bodyType ?? existing.bodyType,
        }),
      negativePrompt: negativePrompt ?? existing.negativePrompt,
      seed: seed !== undefined ? parseInt(String(seed), 10) : existing.seed,
      modelName: modelName ?? existing.modelName,
      profilePic: profilePic ?? existing.profilePic,
      stylePresetIds:
        stylePresetIds !== undefined
          ? stringifyJsonArray(stylePresetIds)
          : existing.stylePresetIds,
    },
  });

  return NextResponse.json(influencer);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  await prisma.influencer.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
