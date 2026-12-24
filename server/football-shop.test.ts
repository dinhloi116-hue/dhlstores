import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Router } from "wouter";
import { ShopSign, Shelf, shelfItems } from "../client/src/components/FootballShop";
import ShopRail from "../client/src/components/ShopRail";
import { departments } from "../client/src/lib/departments";
import { ProductCard } from "../client/src/components/ProductCard";

const shirt = {
  id: 3, categoryId: 5, slug: "shirt", sku: "SHIRT", name: "Áo đấu", image: "/store/27.webp",
  type: "physical", categorySlug: "quan-ao-bong-da", price: 230000, retailPriceRange: { min: 230000, max: 470000 },
};
const department = (key: string) => departments.find(d => d.key === key)!;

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
      createElement(Shelf, { department: department("football"), vi: true, count: 1,
        children: createElement(ProductCard, { product: shirt, lang: "vi", share: false }) })));
    expect(html).toContain('src="/brand.webp"');
    expect(html).toContain('href="/product/shirt"');
    expect(html).toContain('src="/store/27.webp"');
    expect(html).toContain("SHIRT");
    expect(html.replace(/\s/g, "")).toContain("230.000₫–470.000₫");
    expect(html).not.toContain("/shop/stands.webp");
  });

  it("keeps stock in its own department and never features private or inactive items", () => {
    const fixtures = [
      shirt,
      { ...shirt, categorySlug: "do-thanh-ly", slug: "sale" },
      { ...shirt, categoryId: 1, type: "digital", slug: "font" },
      { ...shirt, categoryId: 10, type: "digital", slug: "file" },
      { ...shirt, categoryId: 30013, slug: "name" },
      { ...shirt, categoryId: 30012, slug: "badge" },
      { ...shirt, categoryId: 11070079, slug: "tee" },
      { ...shirt, categorySlug: "si", categoryId: 30013, slug: "bulk" },
      { ...shirt, isActive: false, slug: "hidden" },
    ].map((x, i) => i >= 2 && i <= 6 ? { ...x, categorySlug: "other" } : x);
    for (const [key, slug] of Object.entries({ football: "shirt", sale: "sale", fonts: "font", digital: "file",
      nameset: "name", patch: "badge", print: "tee" })) {
      expect(shelfItems(fixtures, department(key)).map(i => i.slug)).toEqual([slug]);
    }
  });
});
