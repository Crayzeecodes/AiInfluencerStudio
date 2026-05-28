import fs from "fs/promises";
import path from "path";
import {
  DEFAULT_DENOISE_STRENGTH,
  DEFAULT_SAMPLER,
  DEFAULT_SCHEDULER,
} from "./constants";

export interface GenerationParams {
  comfyUiUrl: string;
  positivePrompt: string;
  negativePrompt: string;
  seed: number;
  modelName: string;
  width: number;
  height: number;
  steps: number;
  cfgScale: number;
  samplerName?: string;
  scheduler?: string;
  /** ComfyUI input filename after upload — enables img2img when set */
  referenceImageName?: string;
  denoiseStrength?: number;
}

export interface GenerationProgress {
  status: "queued" | "generating" | "completed" | "error";
  progress: number;
  message: string;
}

function buildTxt2ImgWorkflow(params: GenerationParams) {
  return {
    "3": {
      class_type: "KSampler",
      inputs: {
        seed: params.seed,
        steps: params.steps,
        cfg: params.cfgScale,
        sampler_name: params.samplerName ?? DEFAULT_SAMPLER,
        scheduler: params.scheduler ?? DEFAULT_SCHEDULER,
        denoise: 1,
        model: ["4", 0],
        positive: ["6", 0],
        negative: ["7", 0],
        latent_image: ["5", 0],
      },
    },
    "4": {
      class_type: "CheckpointLoaderSimple",
      inputs: { ckpt_name: params.modelName },
    },
    "5": {
      class_type: "EmptyLatentImage",
      inputs: {
        width: params.width,
        height: params.height,
        batch_size: 1,
      },
    },
    "6": {
      class_type: "CLIPTextEncode",
      inputs: { text: params.positivePrompt, clip: ["4", 1] },
    },
    "7": {
      class_type: "CLIPTextEncode",
      inputs: { text: params.negativePrompt, clip: ["4", 1] },
    },
    "8": {
      class_type: "VAEDecode",
      inputs: { samples: ["3", 0], vae: ["4", 2] },
    },
    "9": {
      class_type: "SaveImage",
      inputs: { filename_prefix: "ai_influencer", images: ["8", 0] },
    },
  };
}

function buildImg2ImgWorkflow(params: GenerationParams & { referenceImageName: string }) {
  const denoise = params.denoiseStrength ?? DEFAULT_DENOISE_STRENGTH;

  return {
    "3": {
      class_type: "KSampler",
      inputs: {
        seed: params.seed,
        steps: params.steps,
        cfg: params.cfgScale,
        sampler_name: params.samplerName ?? DEFAULT_SAMPLER,
        scheduler: params.scheduler ?? DEFAULT_SCHEDULER,
        denoise,
        model: ["4", 0],
        positive: ["6", 0],
        negative: ["7", 0],
        latent_image: ["11", 0],
      },
    },
    "4": {
      class_type: "CheckpointLoaderSimple",
      inputs: { ckpt_name: params.modelName },
    },
    "6": {
      class_type: "CLIPTextEncode",
      inputs: { text: params.positivePrompt, clip: ["4", 1] },
    },
    "7": {
      class_type: "CLIPTextEncode",
      inputs: { text: params.negativePrompt, clip: ["4", 1] },
    },
    "8": {
      class_type: "VAEDecode",
      inputs: { samples: ["3", 0], vae: ["4", 2] },
    },
    "9": {
      class_type: "SaveImage",
      inputs: { filename_prefix: "ai_influencer", images: ["8", 0] },
    },
    "10": {
      class_type: "LoadImage",
      inputs: { image: params.referenceImageName },
    },
    "12": {
      class_type: "ImageScale",
      inputs: {
        image: ["10", 0],
        upscale_method: "lanczos",
        width: params.width,
        height: params.height,
        crop: "center",
      },
    },
    "11": {
      class_type: "VAEEncode",
      inputs: {
        pixels: ["12", 0],
        vae: ["4", 2],
      },
    },
  };
}

export function buildWorkflow(params: GenerationParams): Record<string, unknown> {
  if (params.referenceImageName) {
    return buildImg2ImgWorkflow({
      ...params,
      referenceImageName: params.referenceImageName,
    });
  }
  return buildTxt2ImgWorkflow(params);
}

export async function uploadImageToComfyUI(
  comfyUiUrl: string,
  imageBuffer: Buffer,
  filename: string
): Promise<string> {
  const formData = new FormData();
  const blob = new Blob([new Uint8Array(imageBuffer)], { type: "image/png" });
  formData.append("image", blob, filename);
  formData.append("overwrite", "true");

  const res = await fetch(`${comfyUiUrl}/upload/image`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to upload reference image to ComfyUI: ${text}`);
  }

  const data = (await res.json()) as { name: string };
  return data.name;
}

export async function fetchAvailableCheckpoints(
  comfyUiUrl: string
): Promise<string[]> {
  try {
    const res = await fetch(`${comfyUiUrl}/object_info`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return [];

    const data = (await res.json()) as Record<
      string,
      { input?: { required?: Record<string, unknown[]> } }
    >;

    const ckptConfig = data?.CheckpointLoaderSimple?.input?.required?.ckpt_name;
    const list = ckptConfig?.[0];
    return Array.isArray(list) ? (list as string[]) : [];
  } catch {
    return [];
  }
}

export async function resolveCheckpointName(
  comfyUiUrl: string,
  requested: string
): Promise<{ model: string; autoCorrected: boolean }> {
  const available = await fetchAvailableCheckpoints(comfyUiUrl);

  if (available.length === 0) {
    throw new Error(
      "No checkpoint models found in ComfyUI. Add a .safetensors file to ~/ComfyUI/models/checkpoints/"
    );
  }

  if (available.includes(requested)) {
    return { model: requested, autoCorrected: false };
  }

  const realistic = available.find((m) =>
    m.toLowerCase().includes("realistic")
  );
  const model = realistic ?? available[0];

  return { model, autoCorrected: true };
}

export async function checkComfyUIConnection(
  comfyUiUrl: string
): Promise<boolean> {
  try {
    const res = await fetch(`${comfyUiUrl}/system_stats`, {
      signal: AbortSignal.timeout(5000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function queuePrompt(
  comfyUiUrl: string,
  workflow: Record<string, unknown>
): Promise<string> {
  const res = await fetch(`${comfyUiUrl}/prompt`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt: workflow }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`ComfyUI queue failed: ${text}`);
  }

  const data = (await res.json()) as { prompt_id: string };
  return data.prompt_id;
}

export async function waitForCompletion(
  comfyUiUrl: string,
  promptId: string,
  onProgress?: (progress: GenerationProgress) => void,
  maxWaitMs = 300000
): Promise<{ filename: string; subfolder: string; type: string }> {
  const start = Date.now();

  while (Date.now() - start < maxWaitMs) {
    const historyRes = await fetch(`${comfyUiUrl}/history/${promptId}`);
    if (historyRes.ok) {
      const history = (await historyRes.json()) as Record<
        string,
        {
          outputs?: Record<
            string,
            { images?: Array<{ filename: string; subfolder: string; type: string }> }
          >;
          status?: { status_str?: string; completed?: boolean };
        }
      >;

      const entry = history[promptId];
      if (entry?.outputs) {
        for (const nodeId of Object.keys(entry.outputs)) {
          const images = entry.outputs[nodeId]?.images;
          if (images && images.length > 0) {
            onProgress?.({
              status: "completed",
              progress: 100,
              message: "Generation complete!",
            });
            return images[0];
          }
        }
      }
    }

    const queueRes = await fetch(`${comfyUiUrl}/queue`);
    if (queueRes.ok) {
      const queue = (await queueRes.json()) as {
        queue_running?: Array<[number, string]>;
        queue_pending?: Array<[number, string]>;
      };

      const running = queue.queue_running?.some(([, id]) => id === promptId);
      const pending = queue.queue_pending?.some(([, id]) => id === promptId);

      if (running) {
        onProgress?.({
          status: "generating",
          progress: 50,
          message: "Generating image...",
        });
      } else if (pending) {
        onProgress?.({
          status: "queued",
          progress: 10,
          message: "Waiting in queue...",
        });
      }
    }

    await new Promise((r) => setTimeout(r, 1500));
  }

  throw new Error("Generation timed out. Is ComfyUI running?");
}

export async function downloadImage(
  comfyUiUrl: string,
  imageInfo: { filename: string; subfolder: string; type: string },
  outputDir: string,
  outputFilename: string
): Promise<string> {
  const params = new URLSearchParams({
    filename: imageInfo.filename,
    subfolder: imageInfo.subfolder,
    type: imageInfo.type,
  });

  const res = await fetch(`${comfyUiUrl}/view?${params}`);
  if (!res.ok) {
    throw new Error("Failed to download generated image from ComfyUI");
  }

  const buffer = Buffer.from(await res.arrayBuffer());
  await fs.mkdir(outputDir, { recursive: true });
  const filepath = path.join(outputDir, outputFilename);
  await fs.writeFile(filepath, buffer);

  return `/generated/${outputFilename}`;
}

export async function generateImage(
  params: GenerationParams,
  outputDir: string,
  outputFilename: string,
  onProgress?: (progress: GenerationProgress) => void
): Promise<string> {
  const connected = await checkComfyUIConnection(params.comfyUiUrl);
  if (!connected) {
    throw new Error(
      "Cannot connect to ComfyUI. Make sure it is running on " + params.comfyUiUrl
    );
  }

  onProgress?.({
    status: "queued",
    progress: 5,
    message: params.referenceImageName
      ? "Connecting to ComfyUI (img2img)..."
      : "Connecting to ComfyUI...",
  });

  const { model: resolvedModel } = await resolveCheckpointName(
    params.comfyUiUrl,
    params.modelName
  );

  const workflow = buildWorkflow({ ...params, modelName: resolvedModel });
  const promptId = await queuePrompt(params.comfyUiUrl, workflow);

  onProgress?.({
    status: "generating",
    progress: 20,
    message: params.referenceImageName
      ? "img2img queued, generating..."
      : "Prompt queued, generating...",
  });

  const imageInfo = await waitForCompletion(
    params.comfyUiUrl,
    promptId,
    onProgress
  );

  const imageUrl = await downloadImage(
    params.comfyUiUrl,
    imageInfo,
    outputDir,
    outputFilename
  );

  return imageUrl;
}
