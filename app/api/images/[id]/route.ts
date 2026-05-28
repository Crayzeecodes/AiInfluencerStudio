import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import fs from "fs/promises";
import path from "path";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const image = await prisma.generatedImage.findUnique({
    where: { id: params.id },
  });

  if (!image) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const filepath = path.join(
    process.cwd(),
    "public",
    image.imageUrl.replace(/^\//, "")
  );

  try {
    await fs.unlink(filepath);
  } catch {
    // file may not exist
  }

  await prisma.generatedImage.delete({ where: { id: params.id } });

  return NextResponse.json({ success: true });
}
