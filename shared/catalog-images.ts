import { artPhotoDir } from "./marked-art";
// Only public catalog pictures get derivatives. Downloads, signed URLs and QR codes keep their original URL.
export const imageWidths = [160, 480, 960] as const;
export type ImageWidth = typeof imageWidths[number];
export const imageRoot = "/catalog-images/v1";
export const staticCollections = ["previews", "clearance", "retro-ls", "store", "teams"];

export function imageSource(path: string) {
  if (path.length > 512 || !/^\/(?:[\w-]+\/)+[\w-][\w.-]*\.(?:png|jpe?g|webp)$/i.test(path)) return;
  if (path.startsWith("/teams/") && path !== "/teams/ac-milan.png") return;
  if (staticCollections.includes(path.split("/")[1])) return "static";
  if (/^\/(?:storage\/catalog\/(?:drive\/|excel-drive\/|art-hd\/)?|manus-storage\/(?:public\/|Scotland_Retro_))[^/]+_[a-f0-9]{8}\.(?:png|jpe?g|webp)$/i.test(path)) return "stored";
}

export function previewPath(src: string, width: ImageWidth) {
  const local = src.replace(/^https:\/\/(?:www\.)?dhlstores\.com\//i, "/");
  if (width===960 && local.startsWith(artPhotoDir)) return src;
  if (imageSource(local) && (!local.startsWith("/teams/") || width === 160)) return imageRoot + "/" + width + local + ".webp";
  if (/^https:\/\/lh3\.googleusercontent\.com\/d\/[\w-]+=w\d+$/.test(src))
    return src.replace(/=w(\d+)$/, (_, px) => "=w" + Math.min(width, Number(px)));
  if (/^https:\/\/images\.unsplash\.com\/photo-[\w-]+(?:\?|$)/.test(src)) {
    const url = new URL(src);
    if (!url.searchParams.has("s")) {
      url.searchParams.set("w", String(width));
      url.searchParams.set("auto", "format");
      return url.href;
    }
  }
  return src;
}
