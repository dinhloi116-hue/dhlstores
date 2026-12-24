import React from "react";
import { type Language } from "@/lib/i18n";

/** Read the server's public product identity only; never substitute a made-up SKU. */
export function publicProductSku(product: { slug: string; sku?: string | null }) {
  return typeof product.sku === "string" ? product.sku.trim() : "";
}

export function ProductSku({ product, lang, compact = false }: {
  product: { slug: string; sku?: string | null };
  lang: Language;
  compact?: boolean;
}) {
  const sku = publicProductSku(product);
  return <p data-product-sku={sku || undefined} className={`min-w-0 break-all font-medium text-slate-600 ${compact ? "text-xs leading-snug" : "mt-2 text-xs sm:text-sm"}`}>
    {sku ? <><span className="font-semibold">{lang === "vi" ? "SKU sản phẩm" : "Product SKU"}: </span>{sku}</> : lang === "vi" ? "SKU đang cập nhật" : "SKU being updated"}
  </p>;
}
