import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import ShopRail from "../client/src/components/ShopRail";
import { ShopTiles } from "../client/src/components/FootballShop";
import { departments, navigationDepartments, designCategoryHref, designCategories, isDesignApparel } from "../shared/departments";
import { catalogPaths, catalogSeo } from "../shared/catalog-seo";
import { isApparel, isKit, isBasketballApparel } from "../shared/size-charts";
import { buildPreviews } from "./home-previews";

const base={image:"/kingdom.jpg",gallery:[],type:"physical" as const,isActive:true,price:"180000",name:"AMAC KINGDOM",nameEn:null,priceUsd:null,sku:"KINGDOM",slug:"amac-kingdom-bo-bong-da",id:101,categoryId:99,categorySlug:"quan-ao-bong-da-amac"};
const flux={...base,id:102,sku:"FLUX",slug:"amac-flux-bo-bong-chuyen",name:"AMAC FLUX",categorySlug:"quan-ao-bong-chuyen",image:"/flux.jpg"};
const goat={...base,id:103,sku:"GOAT",slug:"amac-goat-bo-bong-ro",name:"AMAC GOAT",categorySlug:"quan-ao-bong-ro",image:"/goat.jpg"};
const football={...base,id:104,sku:"NORMAL",slug:"football",name:"Football",categorySlug:"quan-ao-bong-da",image:"/football.jpg"};
describe("design apparel category",()=>{
  it("has one retail navigation entry and three distinct child links",()=>{
    expect(departments.find(d=>d.key==="design")?.vi).toBe("Quần áo thiết kế");
    expect(navigationDepartments.some(d=>d.key==="volleyball")).toBe(false);
    expect(designCategories.map(d=>d.slug)).toEqual([base.categorySlug,goat.categorySlug,flux.categorySlug]);
    expect(designCategoryHref(goat.categorySlug)).toBe("/products?department=design&category=quan-ao-bong-ro");
    expect(catalogSeo("?department=design").title).toBe("Quần áo thiết kế | DHL Stores");
    expect(catalogSeo("?department=design&category=quan-ao-bong-ro").title).toBe("Áo bóng rổ | DHL Stores");
    expect(catalogPaths).toContain("/products/?department=design&category=quan-ao-bong-ro");
  });
  it("presents the parent in the public navigation and home tiles",()=>{
    const rail=renderToStaticMarkup(createElement(Router,{ssrPath:"/"},createElement(ShopRail,{vi:true,active:"design"})));
    expect(rail).toContain('href="/products?department=design"');
    expect(rail).toContain("Quần áo thiết kế");
    expect(rail).not.toContain('data-department="volleyball"');
    const previews=buildPreviews([goat,flux,base,football],[],[]);
    const tiles=renderToStaticMarkup(createElement(Router,{ssrPath:"/"},createElement(ShopTiles,{vi:true,previews})));
    expect(tiles).toContain('data-tile="design"');
    expect(tiles).toContain('data-tile="football"');
    expect(tiles).not.toContain('data-tile="volleyball"');
  });
  it("classifies GOAT as basketball apparel without football print options",()=>{
    expect(isBasketballApparel(goat)).toBe(true);
    expect(isApparel(goat)).toBe(true);
    expect(isKit(goat)).toBe(false);
    expect([base,goat,flux].every(isDesignApparel)).toBe(true);
    expect(isDesignApparel(football)).toBe(false);
  });
  it("groups all three designed uniforms apart from club shirts and keeps old volleyball route previews",()=>{
    const p=buildPreviews([goat,flux,base,football],[],[]);
    expect(p.groups.design?.map(i=>i.name)).toEqual(["AMAC GOAT","AMAC FLUX","AMAC KINGDOM"]);
    expect(p.groups.football?.map(i=>i.name)).toEqual(["Football"]);
    expect(p.groups.volleyball?.map(i=>i.name)).toEqual(["AMAC FLUX"]);
  });
});
