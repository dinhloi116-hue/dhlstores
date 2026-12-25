import { CatalogImage } from "@/components/CatalogImage";
import React, { useEffect, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { CollectionCover, collectionPhotos } from "@/components/CollectionCover";
import { ProductShare } from "@/components/ProductShare";
import { type Language } from "@/lib/i18n";
import { catalogName } from "@/lib/catalogLocale";
import { getProductImagePlaceholder, getPublicImageUrl, getStoragePreviewFallback, isRenderableImageUrl } from "@/lib/image";
import { formatLocalizedPrice } from "@/lib/pricing";
import { ProductSku } from "@/components/ProductSku";

type CardProduct = {
  id: number;
  slug: string;
  sku?: string | null;
  name: string;
  nameEn?: string | null;
  type: string;
  image: string;
  gallery?: unknown;
  price: string | number;
  retailPriceRange?: { min: number; max: number };
  priceUsd?: string | number | null;
};

export function catalogPriceLabel(product: Pick<CardProduct, "type" | "price" | "priceUsd" | "retailPriceRange">,
  lang: Language, price = product.price, priceUsd = product.priceUsd) {
  const range = product.type === "physical" && Number(price) > 0 ? product.retailPriceRange : undefined;
  if (!range) return formatLocalizedPrice(Number(price), lang, product.type === "digital" ? priceUsd : undefined);
  const low = formatLocalizedPrice(range.min, lang);
  const high = formatLocalizedPrice(range.max, lang);
  return low === high ? low : `${low} – ${high}`;
}

export function productCardGallery(product: CardProduct) {
  return Array.from(new Set([product.image, ...(Array.isArray(product.gallery) ? product.gallery : [])]
    .filter((value): value is string => typeof value === "string")
    .map(getPublicImageUrl)
    .filter(value => isRenderableImageUrl(value) || /^\/(?!\/)[^?#]+\.(?:png|jpe?g|webp|avif|gif|svg)(?:[?#].*)?$/i.test(value))));
}

export function ProductCard({product, lang, price = product.price, priceUsd = product.priceUsd,
  share = true, eager = false, actions, supplemental}: {
  product: CardProduct;
  lang: Language;
  price?: string | number;
  priceUsd?: string | number | null;
  share?: boolean;
  eager?: boolean;
  actions?: ReactNode;
  supplemental?: ReactNode;
}) {
  const name = catalogName(product, lang);
  const gallery = productCardGallery(product);
  const photos = collectionPhotos(product);
  const placeholder = getProductImagePlaceholder(name);
  const [hovered, setHovered] = useState(false);
  const [index, setIndex] = useState(0);
  const galleryLength = gallery.length;

  useEffect(() => {
    if (!hovered || galleryLength < 2) return;
    const timer = window.setInterval(() => setIndex(current => (current + 1) % galleryLength), 600);
    return () => window.clearInterval(timer);
  }, [hovered, galleryLength]);

  const activeImage = (galleryLength ? gallery[index % galleryLength] : undefined) || placeholder;
  const priceLabel = catalogPriceLabel(product, lang, price, priceUsd);

  return <article className="group relative h-full min-w-0" data-product-card
    onPointerEnter={event => {
      if (event.pointerType !== "mouse" || galleryLength < 2 ||
        window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;
      setIndex(1);
      setHovered(true);
    }}
    onPointerLeave={() => { setHovered(false); setIndex(0); }}>
    <Link href={`/product/${product.slug}`} className="dhl-hover-card merch-link flex h-full min-w-0 flex-col bg-white focus-visible:outline-offset-4">
      <div className="group/media merch-image relative aspect-square overflow-hidden bg-stone-50">
        {photos.length && !hovered ? <CollectionCover photos={photos} name={name}/> :
          <CatalogImage size={480} key={activeImage} src={activeImage} alt={name}
            loading={eager ? "eager" : "lazy"} decoding="async"
            onError={event => {
              const fallback = getStoragePreviewFallback(activeImage);
              const image = event.currentTarget;
              if (fallback && image.getAttribute("src") !== fallback) image.src = fallback;
              else if (image.getAttribute("src") !== placeholder) image.src = placeholder;
            }}
            className="h-full w-full object-contain motion-safe:animate-[dhl-card-image-in_220ms_ease-out]" />}
        {hovered && <span className="absolute bottom-2 left-2 rounded-full bg-slate-900/80 px-2 py-1 text-[10px] font-semibold text-white"
          aria-label={lang === "vi" ? `Đang xem ảnh ${index + 1} trên ${galleryLength}` : `Viewing image ${index + 1} of ${galleryLength}`}>{index + 1}/{galleryLength}</span>}
      </div>
      <div className="merch-label flex min-w-0 flex-1 flex-col">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-slate-950 group-hover:underline sm:text-base">{name}</h3>
        <p className="merch-price">{priceLabel}</p>
        <ProductSku product={product} lang={lang} compact />
        {supplemental}
      </div>
    </Link>
    {share && <div className="merch-share"><ProductShare compact slug={product.slug} image={product.image} name={name} vi={lang === "vi"} /></div>}
    {actions && <div className="absolute right-2 top-2 z-30 flex items-center gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">{actions}</div>}
  </article>;
}