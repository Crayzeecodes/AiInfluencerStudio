import { MANDATORY_NEGATIVE_PROMPT, SCENE_SAFETY_PREFIX } from "./constants";

/** Build final negative prompt with mandatory safety terms always included */
export function buildGenerationNegativePrompt(
  influencerNegativePrompt: string
): string {
  const userPart = influencerNegativePrompt.trim();
  if (!userPart) return MANDATORY_NEGATIVE_PROMPT;
  return `${userPart}, ${MANDATORY_NEGATIVE_PROMPT}`;
}

/** Prefix scene text; always inject safety prefix even when scene is empty */
export function buildScenePromptSegment(scenePrompt: string): string {
  const scene = scenePrompt.trim();
  if (!scene) return SCENE_SAFETY_PREFIX;
  return `${SCENE_SAFETY_PREFIX} ${scene}`;
}

export function buildPositivePrompt(
  basePrompt: string,
  styleAddition: string,
  scenePrompt: string
): string {
  const parts = [basePrompt, buildScenePromptSegment(scenePrompt)];
  if (styleAddition.trim()) parts.push(styleAddition.trim());
  return parts.join(", ");
}
