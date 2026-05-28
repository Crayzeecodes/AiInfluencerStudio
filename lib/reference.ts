import fs from "fs/promises";
import path from "path";

export function getReferencesDir(): string {
  return path.join(process.cwd(), "public", "references");
}

export function getReferenceAbsPath(referenceImagePath: string): string {
  return path.join(process.cwd(), "public", referenceImagePath.replace(/^\//, ""));
}

export async function saveReferenceImage(
  influencerId: string,
  buffer: Buffer
): Promise<string> {
  const dir = getReferencesDir();
  await fs.mkdir(dir, { recursive: true });
  const filename = `${influencerId}.png`;
  await fs.writeFile(path.join(dir, filename), buffer);
  return `/references/${filename}`;
}

export async function readReferenceBuffer(
  referenceImagePath: string
): Promise<Buffer | null> {
  try {
    const abs = getReferenceAbsPath(referenceImagePath);
    return await fs.readFile(abs);
  } catch {
    return null;
  }
}

export async function deleteReferenceImage(
  referenceImagePath: string | null
): Promise<void> {
  if (!referenceImagePath) return;
  try {
    await fs.unlink(getReferenceAbsPath(referenceImagePath));
  } catch {
    // file may not exist
  }
}
