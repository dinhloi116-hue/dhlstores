import { germanyLegendsCover, germanyLegendsSlug } from "./germany-legends-listing";

export const retroSlug = "ao-bong-da-retro-dai-tay-in-ten-so";
const origin = "https://dhlstores.com";
export const retroShareImage = origin + "/share/retro-long-sleeve-9.jpg";

export function productShareUrl(slug: string) {
  return origin + "/product/" + encodeURIComponent(slug);
}

// Only the public cover is eligible. Never use a download or order URL.
export function productShareImage(slug: string, image?: string | null) {
  if (slug === retroSlug) return retroShareImage;
  if (slug === germanyLegendsSlug) return germanyLegendsCover;
  if (!image || !/^(?:https?:\/\/|\/(?!\/))/i.test(image.trim())) return "";
  try {
    const url = new URL(image.trim(), origin);
    if (url.username || url.password || !/^https?:$/.test(url.protocol)) return "";
    return url.href;
  } catch {
    return "";
  }
}
