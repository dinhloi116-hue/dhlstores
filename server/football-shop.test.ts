import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Router } from "wouter";
import { ShopSign, ShopTiles } from "../client/src/components/FootballShop";
import ShopRail from "../client/src/components/ShopRail";
import { departments } from "../client/src/lib/departments";
import { ProductCard } from "../client/src/components/ProductCard";

const shirt = {
  id: 3, categoryId: 5, slug: "shirt", sku: "SHIRT", name: "Áo đấu", image: "/store/27.webp",
  type: "physical", categorySlug: "quan-ao-bong-da", price: 230000, retailPriceRange: { min: 230000, max: 470000 },
};
describe("Football shop", () => {
  it.each([true, false])("opens all seven departments in the selected language (vi=%s)", vi => {
    const html = renderToStaticMarkup(createElement(Router, { ssrPath: "/" },
      createElement(ShopRail, { vi, active: "sale" })));
    expect(html.match(/data-department=/g)).toHaveLength(7);
    expect(html.match(/aria-current="page"/g)).toHaveLength(1);
    for (const d of departments) {
      expect(html.split('href="' + d.href + '"')).toHaveLength(2);
      expect(html).toContain(">" + (vi ? d.vi : d.en) + "<");
    }
  });

  it("uses the supplied shop mark, linked catalog image, SKU and public price range", () => {
    const html = renderToStaticMarkup(createElement(Router, { ssrPath: "/" },
      createElement(ShopSign, { logo: "/brand.webp", home: "Trang chủ" }),
      createElement(ProductCard, { product: shirt, lang: "vi", share: false })));
    expect(html).toContain('src="/brand.webp"');
    expect(html).toContain('href="/product/shirt"');
    expect(html).toContain('src="/store/27.webp"');
    expect(html).toContain("SHIRT");
    expect(html.replace(/\s/g, "")).toContain("230.000₫–470.000₫");
    expect(html).not.toContain("/shop/stands.webp");
  });

  it.each([true,false])("starts with category photos and links, before any product selection (vi=%s)", vi => {
    const html = renderToStaticMarkup(createElement(Router, { ssrPath: "/" }, createElement(ShopTiles, {vi})));
    expect(html.match(/<img /g)).toHaveLength(departments.length+1);
    for (const d of departments) {
      expect(html.split('href="' + d.href + '"')).toHaveLength(2);
      expect(html).toContain(vi ? d.vi : d.en);
    }
    expect(html).toContain('href="/products"');
    expect(html).not.toMatch(/data-product-sku|<article|\/shop\/stands|generated:/);
  });
});
