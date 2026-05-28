export interface InfluencerAttributes {
  name: string;
  ethnicity?: string | null;
  skinTone?: string | null;
  hairStyle?: string | null;
  hairColor?: string | null;
  eyeColor?: string | null;
  bodyType?: string | null;
  bio?: string | null;
}

export function buildBasePrompt(attrs: InfluencerAttributes): string {
  const parts: string[] = [`photo of ${attrs.name.toLowerCase()}`];

  if (attrs.ethnicity) parts.push(attrs.ethnicity);
  if (attrs.skinTone) parts.push(`${attrs.skinTone} skin`);
  if (attrs.hairStyle || attrs.hairColor) {
    const hair = [attrs.hairColor, attrs.hairStyle].filter(Boolean).join(" ");
    if (hair) parts.push(hair);
  }
  if (attrs.eyeColor) parts.push(`${attrs.eyeColor} eyes`);
  if (attrs.bodyType) parts.push(attrs.bodyType);

  parts.push(
    "beautiful",
    "elegant",
    "photorealistic",
    "8k",
    "sharp focus",
    "professional photography"
  );

  return parts.join(", ");
}

export const DEFAULT_NEGATIVE_PROMPT =
  "cartoon, anime, distorted, deformed, ugly, blurry, low quality, extra limbs, bad anatomy, watermark";

export function parseJsonArray(value: string): string[] {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function stringifyJsonArray(arr: string[]): string {
  return JSON.stringify(arr);
}
