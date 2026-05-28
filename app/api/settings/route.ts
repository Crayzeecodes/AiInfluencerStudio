import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import {
  checkComfyUIConnection,
  fetchAvailableCheckpoints,
} from "@/lib/comfyui";
import {
  DEFAULT_CHECKPOINT,
  DEFAULT_CFG_SCALE,
  DEFAULT_IMAGE_SIZE,
  DEFAULT_SAMPLER,
  DEFAULT_SCHEDULER,
  DEFAULT_STEPS,
  DEFAULT_DENOISE_STRENGTH,
} from "@/lib/constants";

export async function GET() {
  const settings = await getSettings();
  const connected = await checkComfyUIConnection(settings.comfyUiUrl);
  const availableModels = connected
    ? await fetchAvailableCheckpoints(settings.comfyUiUrl)
    : [];

  let defaultModel = settings.defaultModel;
  if (
    availableModels.length > 0 &&
    !availableModels.includes(defaultModel)
  ) {
    const realistic = availableModels.find((m) =>
      m.toLowerCase().includes("realistic")
    );
    defaultModel = realistic ?? availableModels[0];
    await prisma.appSettings.update({
      where: { id: "default" },
      data: { defaultModel },
    });
  }

  return NextResponse.json({
    ...settings,
    defaultModel,
    comfyUiConnected: connected,
    availableModels,
  });
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const {
    comfyUiUrl,
    defaultModel,
    imageWidth,
    imageHeight,
    steps,
    cfgScale,
    samplerName,
    scheduler,
    denoiseStrength,
  } = body;

  const settings = await prisma.appSettings.upsert({
    where: { id: "default" },
    update: {
      comfyUiUrl,
      defaultModel,
      imageWidth: imageWidth ? parseInt(String(imageWidth), 10) : undefined,
      imageHeight: imageHeight ? parseInt(String(imageHeight), 10) : undefined,
      steps: steps ? parseInt(String(steps), 10) : undefined,
      cfgScale: cfgScale ? parseFloat(String(cfgScale)) : undefined,
      samplerName,
      scheduler,
      denoiseStrength:
        denoiseStrength != null
          ? parseFloat(String(denoiseStrength))
          : undefined,
    },
    create: {
      id: "default",
      comfyUiUrl: comfyUiUrl || "http://127.0.0.1:8188",
      defaultModel: defaultModel || DEFAULT_CHECKPOINT,
      imageWidth: imageWidth ? parseInt(String(imageWidth), 10) : DEFAULT_IMAGE_SIZE,
      imageHeight: imageHeight ? parseInt(String(imageHeight), 10) : DEFAULT_IMAGE_SIZE,
      steps: steps ? parseInt(String(steps), 10) : DEFAULT_STEPS,
      cfgScale: cfgScale ? parseFloat(String(cfgScale)) : DEFAULT_CFG_SCALE,
      samplerName: samplerName ?? DEFAULT_SAMPLER,
      scheduler: scheduler ?? DEFAULT_SCHEDULER,
      denoiseStrength:
        denoiseStrength != null
          ? parseFloat(String(denoiseStrength))
          : DEFAULT_DENOISE_STRENGTH,
    },
  });

  return NextResponse.json(settings);
}
