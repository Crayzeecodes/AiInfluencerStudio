/** Default checkpoint — must exist in ~/ComfyUI/models/checkpoints/ */
export const DEFAULT_CHECKPOINT =
  "realisticVisionV60B1_v51HyperVAE.safetensors";

/** Generation defaults (AppSettings schema should match) */
export const DEFAULT_IMAGE_SIZE = 768;
export const DEFAULT_STEPS = 40;
export const DEFAULT_CFG_SCALE = 6;
export const DEFAULT_SAMPLER = "dpmpp_2m";
export const DEFAULT_SCHEDULER = "karras";
export const DEFAULT_DENOISE_STRENGTH = 0.65;

/** Prepended to every generation's scene portion — not editable by user */
export const SCENE_SAFETY_PREFIX = "fully clothed, appropriate attire,";

/**
 * Always appended to negative prompt on every generation.
 * Hardcoded — cannot be removed via UI or influencer settings.
 */
export const MANDATORY_NEGATIVE_PROMPT =
  "nude, naked, topless, nsfw, explicit, bare chest, exposed skin, undressed, sexual";
