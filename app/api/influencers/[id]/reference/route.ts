import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  deleteReferenceImage,
  saveReferenceImage,
} from "@/lib/reference";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const influencer = await prisma.influencer.findUnique({
    where: { id: params.id },
  });

  if (!influencer) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const formData = await req.formData();
  const file = formData.get("referenceImage");

  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json(
      { error: "Reference image file is required" },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  if (influencer.referenceImagePath) {
    await deleteReferenceImage(influencer.referenceImagePath);
  }

  const referenceImagePath = await saveReferenceImage(params.id, buffer);

  const updated = await prisma.influencer.update({
    where: { id: params.id },
    data: { referenceImagePath },
  });

  return NextResponse.json({
    success: true,
    referenceImagePath: updated.referenceImagePath,
  });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const influencer = await prisma.influencer.findUnique({
    where: { id: params.id },
  });

  if (!influencer) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await deleteReferenceImage(influencer.referenceImagePath);

  await prisma.influencer.update({
    where: { id: params.id },
    data: { referenceImagePath: null },
  });

  return NextResponse.json({ success: true });
}
