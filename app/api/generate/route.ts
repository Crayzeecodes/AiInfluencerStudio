import { NextRequest, NextResponse } from "next/server";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import { prisma } from "@/lib/prisma";
import {
  generateImage,
  resolveCheckpointName,
  uploadImageToComfyUI,
} from "@/lib/comfyui";
import { getSettings } from "@/lib/settings";
import { parseJsonArray } from "@/lib/prompts";
import {
  buildGenerationNegativePrompt,
  buildPositivePrompt,
} from "@/lib/generation";
import {
  readReferenceBuffer,
  saveReferenceImage,
} from "@/lib/reference";
import { DEFAULT_DENOISE_STRENGTH } from "@/lib/constants";

export const maxDuration = 300;

function clampDenoise(value: unknown, fallback: number): number {
  const n = typeof value === "string" ? parseFloat(value) : Number(value);
  if (Number.isNaN(n)) return fallback;
  return Math.min(0.9, Math.max(0.3, n));
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || "";
    let influencerId: string;
    let scenePrompt = "";
    let stylePresetId: string | undefined;
    let denoiseStrength: number | undefined;
    let referenceFile: File | null = null;
    let saveReference = true;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      influencerId = formData.get("influencerId") as string;
      scenePrompt = (formData.get("scenePrompt") as string) || "";
      const styleId = formData.get("stylePresetId");
      stylePresetId = styleId ? String(styleId) : undefined;
      const denoise = formData.get("denoiseStrength");
      if (denoise != null) {
        denoiseStrength = clampDenoise(denoise, DEFAULT_DENOISE_STRENGTH);
      }
      saveReference = formData.get("saveReference") !== "false";
      const file = formData.get("referenceImage");
      if (file instanceof File && file.size > 0) {
        referenceFile = file;
      }
    } else {
      const body = await req.json();
      influencerId = body.influencerId;
      scenePrompt = body.scenePrompt || "";
      stylePresetId = body.stylePresetId;
      if (body.denoiseStrength != null) {
        denoiseStrength = clampDenoise(body.denoiseStrength, DEFAULT_DENOISE_STRENGTH);
      }
    }

    if (!influencerId) {
      return NextResponse.json(
        { error: "Influencer ID is required" },
        { status: 400 }
      );
    }

    const influencer = await prisma.influencer.findUnique({
      where: { id: influencerId },
    });

    if (!influencer) {
      return NextResponse.json({ error: "Influencer not found" }, { status: 404 });
    }

    const settings = await getSettings();
    const effectiveDenoise =
      denoiseStrength ??
      settings.denoiseStrength ??
      DEFAULT_DENOISE_STRENGTH;

    let referenceImagePath = influencer.referenceImagePath;
    let referenceBuffer: Buffer | null = null;

    if (referenceFile) {
      referenceBuffer = Buffer.from(await referenceFile.arrayBuffer());
      if (saveReference) {
        referenceImagePath = await saveReferenceImage(
          influencerId,
          referenceBuffer
        );
        await prisma.influencer.update({
          where: { id: influencerId },
          data: { referenceImagePath },
        });
      }
    } else if (referenceImagePath) {
      referenceBuffer = await readReferenceBuffer(referenceImagePath);
    }

    let styleAddition = "";
    if (stylePresetId) {
      const preset = await prisma.stylePreset.findUnique({
        where: { id: stylePresetId },
      });
      if (preset) styleAddition = preset.promptTemplate;
    } else {
      const styleIds = parseJsonArray(influencer.stylePresetIds);
      if (styleIds.length > 0) {
        const presets = await prisma.stylePreset.findMany({
          where: { id: { in: styleIds } },
        });
        if (presets.length > 0) {
          styleAddition = presets.map((p) => p.promptTemplate).join(", ");
        }
      }
    }

    const positivePrompt = buildPositivePrompt(
      influencer.basePrompt,
      styleAddition,
      scenePrompt
    );
    const negativePrompt = buildGenerationNegativePrompt(
      influencer.negativePrompt
    );
    const outputFilename = `${influencer.name.toLowerCase()}_${uuidv4()}.png`;
    const outputDir = path.join(process.cwd(), "public", "generated");

    const requestedModel = influencer.modelName || settings.defaultModel;
    const { model: resolvedModel, autoCorrected } = await resolveCheckpointName(
      settings.comfyUiUrl,
      requestedModel
    );

    if (autoCorrected && resolvedModel !== influencer.modelName) {
      await prisma.influencer.update({
        where: { id: influencerId },
        data: { modelName: resolvedModel },
      });
    }

    let referenceImageName: string | undefined;
    if (referenceBuffer) {
      const uploadName = `ref_${influencerId}_${Date.now()}.png`;
      referenceImageName = await uploadImageToComfyUI(
        settings.comfyUiUrl,
        referenceBuffer,
        uploadName
      );
    }

    const imageUrl = await generateImage(
      {
        comfyUiUrl: settings.comfyUiUrl,
        positivePrompt,
        negativePrompt,
        seed: influencer.seed,
        modelName: resolvedModel,
        width: settings.imageWidth,
        height: settings.imageHeight,
        steps: settings.steps,
        cfgScale: settings.cfgScale,
        samplerName: settings.samplerName,
        scheduler: settings.scheduler,
        referenceImageName,
        denoiseStrength: effectiveDenoise,
      },
      outputDir,
      outputFilename
    );

    const generatedImage = await prisma.generatedImage.create({
      data: {
        influencerId,
        imageUrl,
        scenePrompt: scenePrompt || null,
      },
    });

    if (!influencer.profilePic) {
      await prisma.influencer.update({
        where: { id: influencerId },
        data: { profilePic: imageUrl },
      });
    }

    return NextResponse.json({
      success: true,
      image: generatedImage,
      imageUrl,
      modelUsed: resolvedModel,
      modelAutoCorrected: autoCorrected,
      usedImg2Img: Boolean(referenceImageName),
      denoiseStrength: effectiveDenoise,
      referenceImagePath: referenceImagePath ?? null,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
