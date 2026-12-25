import sharp from "sharp";
import type { ImageWidth } from "../shared/catalog-images";

// Limit work for uploaded photography on small instances. Never upscale small sources.
sharp.cache(false);
sharp.concurrency(1);

export async function resizePhoto(input: Buffer | string, width: ImageWidth) {
  const image = sharp(input, { limitInputPixels: 25_000_000, failOn: "error" });
  const meta = await image.metadata();
  if (!["png", "jpeg", "webp"].includes(meta.format) || (meta.pages ?? 1) !== 1)
    throw new Error("Unsupported catalog photo");
  return image.autoOrient()
    .resize({ width, height: width, fit: "inside", withoutEnlargement: true })
    .webp({ quality: width === 960 ? 86 : 78, effort: 3 })
    .toBuffer();
}
