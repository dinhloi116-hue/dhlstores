import React from "react";
import { previewPath, type ImageWidth } from "@shared/catalog-images";
import { getPublicImageUrl } from "@/lib/image";

type Props = Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet"> & {
  src?: string | null;
  size: ImageWidth;
  keepWhileLoading?: boolean;
};

// Only downsize display pictures. Zoom, sample downloads and social sharing still use the source.
export function CatalogImage({ src, size, onError, keepWhileLoading, ...props }: Props) {
  const original = getPublicImageUrl(src);
  const preview = previewPath(original, size);
  return <img key={keepWhileLoading ? undefined : preview} loading="lazy" decoding="async" {...props} src={preview || undefined}
    onError={event => {
      const node = event.currentTarget;
      if (preview !== original && node.getAttribute("src") === preview) node.src = original;
      else onError?.(event);
    }} />;
}
