import { germanyLegendsCover, germanyLegendsSlug } from "./germany-legends-listing";
import { getPublicImageUrl } from "./catalog-covers";
import { imageSource } from "./catalog-images";

export const retroSlug = "ao-bong-da-retro-dai-tay-in-ten-so";
const origin = "https://dhlstores.com";
export const retroShareImage = origin + "/share/retro-long-sleeve-9.jpg";
export const shareSize = 1200;
export const oldPatchSlug = "fifa-asean-cup-2026-patch-tay";
export const currentPatchSlug = "patch-ui-nhiet-aff-cup-2026-asean-hyundai-cup-logo-tay-ao-bong-da-vai-det-co-keo-san";

export function productShareUrl(slug: string) {
  return origin + "/product/" + encodeURIComponent(slug);
}

// Sources are limited to storefront catalogue images. Never use the purchased file URL.
export function productShareImage(slug: string, image?: string | null) {
  if (slug === retroSlug) return retroShareImage;
  if (slug === germanyLegendsSlug) return germanyLegendsCover;
  const value = getPublicImageUrl(image);
  if (!/^(?:https?:\/\/|\/(?!\/))/i.test(value)) return "";
  try {
    const url = new URL(value, origin);
    if (url.username || url.password || !/^https?:$/.test(url.protocol)) return "";
    if (url.origin === origin) {
      if (url.pathname === "/products/halloween-cute-cover.svg") return origin + url.pathname;
      return imageSource(url.pathname) ? origin+url.pathname : "";
    }
    if (url.protocol !== "https:" || url.port) return "";
    if (url.hostname === "lh3.googleusercontent.com" && /^\/d\/[\w-]+(?:=w\d+)?$/.test(url.pathname))
      return url.origin + url.pathname;
    if (url.hostname === "bizweb.dktcdn.net" && /^\/100\/549\/005\/products\/[\w.-]+\.(?:jpg|png|jpeg|webp)$/i.test(url.pathname))
      return url.origin + url.pathname;
    if (url.hostname === "files.manuscdn.com" && /^\/user_upload_by_module\/session_file\/310519663887957752\/[\w-]+\.(?:png|webp|jpg)$/i.test(url.pathname))
      return url.origin + url.pathname;
    if (url.hostname === "cuahangtoit-9a4r8wsz.manus.space" && /^\/manus-storage\/[\w-]+\.(?:jpg|webp|png)$/i.test(url.pathname))
      return url.origin + url.pathname;
    if (url.hostname === "images.unsplash.com" && /^\/photo-[\w-]+$/.test(url.pathname))
      return url.origin + url.pathname + "?w=1200&fit=max&fm=jpg";
  } catch { /* Ignore malformed photos in older listings. */ }
  return "";
}

export function publicCovers(slug:string, image?:string|null, gallery:readonly string[] = []) {
  const selected = productShareImage(slug,image);
  const alternatives = [image,...gallery].map(value=>productShareImage("", value)).filter(Boolean);
  return Array.from(new Set([selected,...alternatives].filter(Boolean)));
}

// Stable revision for a cover change. Keep the SEO canonical free of share parameters.
export function sharePreview(slug:string, image?:string|null, gallery:readonly string[] = []) {
  const canonical = productShareUrl(slug);
  const original = publicCovers(slug,image,gallery)[0] || "";
  let version = 5381;
  for (let i=0;i<original.length;i++) version = (Math.imul(version,33) ^ original.charCodeAt(i)) >>> 0;
  const rev = "p1-" + version.toString(36);
  const path = "/share/products/" + encodeURIComponent(slug) + ".jpg?v=" + rev;
  return {
    canonical, rev, original,
    url: canonical + "?share=" + rev,
    path, image: origin + path,
  };
}
