import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Router } from "wouter";
import { buildPreviews } from "./home-previews";
import { ShopSign, ShopTiles, PreviewCaption } from "../client/src/components/FootballShop";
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
    expect(html.match(/data-tile=/g)).toHaveLength(departments.length);
    expect(html.match(/class="shop-montage"/g)).toHaveLength(departments.length+1);
    expect(html.match(/<img /g)!.length).toBeGreaterThan(2*departments.length);
    expect(html.indexOf('data-tile="sale"')).toBeLessThan(html.indexOf('class="shop-tiles"'));
    expect(html).toContain('href="https://si.dhlstores.com/" target="_blank" rel="noopener noreferrer"');
    for (const d of departments) {
      expect(html.split('href="' + d.href + '"')).toHaveLength(2);
      expect(html).toContain(vi ? d.vi : d.en);
    }
    expect(html).toContain('href="/products"');
    expect(html).not.toMatch(/data-product-sku|<article|\/shop\/stands|generated:/);
  });
});

describe("Home previews", () => {
  const offer = {...shirt, type: "physical" as const, isActive: true, price: "180000",
    categorySlug: "do-thanh-ly", fileUrl: "private", supplierUrl: "secret"};
  const option = {productId: offer.id, size:"XL", stock:2, priceAdjustment:"-40000", isActive:true};
  it.each([true,false])("shows a localized starting price for narrow previews (vi=%s)", vi => {
    const data = buildPreviews([offer], [option, {...option, size:"M", priceAdjustment:"0"}], []);
    const item = data.groups.sale![0];
    const html = renderToStaticMarkup(createElement(PreviewCaption,{item,vi})).replace(/\s/g,"");
    expect(html).toContain(vi ? "Từ140.000₫" : "From$11.20");
    expect(html).toContain(vi ? "140.000₫–180.000₫" : "$11.20–$14.40");
  });
  it("uses available sizes only, and replaces the banner once clearance is sold out", () => {
    const data = buildPreviews([offer,{...offer, id:4, image:"/sold.jpg"}],[
      option, {...option, stock:0, priceAdjustment:"-120000"},
      {...option, productId:4, stock:0}, {...option, productId:4, isActive:false}, {...option,productId:4,size:null},
    ],[]);
    expect(data.clearance).toEqual({count:1, min:140000});
    expect(data.groups.sale).toHaveLength(1);
    expect(JSON.stringify(data)).not.toMatch(/fileUrl|secret|stock|sold\.jpg/);
    const render = (previews: typeof data) => renderToStaticMarkup(createElement(Router,{ssrPath:"/"},
      createElement(ShopTiles,{vi:true,previews})));
    const html = render(data);
    expect(html).toContain("1 mẫu còn hàng");
    expect(html.replace(/\s/g,"")).toContain("Chỉtừ140.000₫");
    expect(html).not.toContain("/clearance/2026-12-18/");
    const empty = render(buildPreviews([offer], [], []));
    expect(empty).toContain("Tạm hết hàng");
    expect(empty).not.toContain("Chỉ từ");
  });
  it("keeps wholesale, hidden products, digital files and fonts separate and only displays actual ratings", () => {
    const font = {...offer, categoryId:1, type:"digital" as const, categorySlug:"font-chu-the-thao"};
    const data = buildPreviews([font, {...font,id:5,categoryId:6},
      {...offer,categorySlug:"si",categoryId:30012}, {...offer,isActive:false,categorySlug:"quan-ao-bong-da"}],
      [], [{productId:font.id,rating:4.5,count:2}]);
    expect(Object.keys(data.groups).sort()).toEqual(["digital","fonts"]);
    const render = (item: typeof data.groups.fonts) => renderToStaticMarkup(createElement(PreviewCaption,{item:item![0],vi:true}));
    expect(render(data.groups.fonts)).toContain("4.5 (2)");
    expect(render(data.groups.digital)).not.toContain("<small");
  });
});
