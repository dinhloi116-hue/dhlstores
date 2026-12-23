import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { ProductSku, publicProductSku } from "../client/src/components/ProductSku";
import { ProductCard, productCardGallery } from "../client/src/components/ProductCard";

const product = {id: 42, slug: "original-url", sku: "DHL-EPL-1723-FULL5", name: "Tên gốc", nameEn: "Original product", image: "/store/17.webp", gallery: ["/store/17.webp", "/store/18.webp", "generated:invalid"], type: "digital", price: "99000", priceUsd: "4.99"};

describe("shared public product template", () => {
  it("displays the same public SKU, without fabricating missing values", () => {
    expect(publicProductSku(product)).toBe("DHL-EPL-1723-FULL5");
    expect(renderToStaticMarkup(createElement(ProductSku, {product, lang: "vi"}))).toContain("DHL-EPL-1723-FULL5");
    expect(renderToStaticMarkup(createElement(ProductSku, {product: {...product, sku: undefined}, lang: "en"}))).toContain("SKU being updated");
    expect(publicProductSku({slug: "not-the-sku"})).toBe("");
  });

  it("uses the shared card across homepage, catalog, and related products", () => {
    for (const file of ["Home", "Products", "ProductDetail", "Clearance"]) {
      const source = readFileSync(new URL(`../client/src/pages/${file}.tsx`, import.meta.url), "utf8");
      expect(source).toContain("<ProductCard");
    }
    const detail = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");
    expect(detail).toContain("<ProductSku product={product} lang={lang}");
    expect(detail).toContain("sku: publicProductSku(product)");
  });

  it("supports local preview covers and removes duplicate or invalid gallery items", () => {
    expect(productCardGallery(product)).toEqual(["/store/17.webp", "/store/18.webp"]);
  });

  it("preserves the original link, localized price and image on a rendered card", () => {
    const markup = renderToStaticMarkup(createElement(Router, {ssrPath:"/"}, createElement(ProductCard, {product, lang: "en", share:false})));
    expect(markup).toContain('href="/product/original-url"');
    expect(markup).toContain("Original product");
    expect(markup).toContain("DHL-EPL-1723-FULL5");
    expect(markup).toContain("$4.99");
    expect(markup).toContain("/store/17.webp");
  });
});
