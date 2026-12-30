import React from "react";
import { previewPath, type ImageWidth } from "@shared/catalog-images";
import { getPublicImageUrl } from "@/lib/image";

type Props = Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet"> & {
  src?: string | null;
  size: ImageWidth;
  keepWhileLoading?: boolean;
  instantPreview?: boolean;
  fullResolution?: boolean;
};

// The picker already displays the 160px resource. Use that same URL on the
// first paint, then upgrade in place. A different SKU gets its own lifecycle.
function VariantPhoto({ small, large, original, onError, ...props }: Omit<Props, "size"> & {
  small: string; large: string; original: string;
}) {
  const [source, setSource] = React.useState(small);
  React.useEffect(() => {
    const photo = new Image();
    photo.fetchPriority = "high";
    photo.onload = () => setSource(photo.src);
    photo.onerror = () => {
      // If neither full-size URL works, keep the usable thumbnail.
      photo.onerror = null;
      if (large !== original) photo.src = original;
    };
    photo.src = large;
    return () => {
      photo.onload = photo.onerror = null;
    };
  }, [large, original]);

  return <img {...props} src={source} loading="eager" decoding={source === small ? "sync" : "async"}
    onError={event => {
      if (source === small) setSource(large);
      else if (source === large && large !== original) setSource(original);
      else onError?.(event);
    }} />;
}

// Only downsize display pictures. Zoom, sample downloads and social sharing still use the source.
export function CatalogImage({ src, size, onError, keepWhileLoading, instantPreview, fullResolution, ...props }: Props) {
  const original = getPublicImageUrl(src);
  const preview = fullResolution ? original : previewPath(original, size);
  if (!fullResolution && instantPreview && size !== 160) {
    const small = previewPath(original, 160);
    if (small !== preview) return <VariantPhoto key={original} {...props}
      small={small} large={preview} original={original} onError={onError} />;
  }
  return <img key={keepWhileLoading ? undefined : preview} loading="lazy" decoding="async" {...props} src={preview || undefined}
    onError={event => {
      const node = event.currentTarget;
      if (preview !== original && node.getAttribute("src") === preview) node.src = original;
      else onError?.(event);
    }} />;
}
