import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const [stylePresets, scenePresets] = await Promise.all([
    prisma.stylePreset.findMany({ orderBy: { name: "asc" } }),
    prisma.scenePreset.findMany({ orderBy: { name: "asc" } }),
  ]);

  return NextResponse.json({ stylePresets, scenePresets });
}
