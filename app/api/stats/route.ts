import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkComfyUIConnection } from "@/lib/comfyui";
import { getSettings } from "@/lib/settings";

export async function GET() {
  const settings = await getSettings();
  const [influencerCount, imageCount, recentImages] = await Promise.all([
    prisma.influencer.count(),
    prisma.generatedImage.count(),
    prisma.generatedImage.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
      include: { influencer: { select: { name: true } } },
    }),
  ]);

  const comfyUiConnected = await checkComfyUIConnection(settings.comfyUiUrl);

  return NextResponse.json({
    influencerCount,
    imageCount,
    recentImages,
    comfyUiConnected,
  });
}
