import { describe,expect,it } from 'vitest';
import { createElement } from 'react';
import { readFileSync } from 'node:fs';
import { orderUnitVnd, VND_PER_USD } from '../shared/fontPrice';
import { digitalTotal } from '../shared/store-promotions';
import { renderToStaticMarkup } from 'react-dom/server';
import { buildRetailVariantMatrix,chooseRetailOption,exactRetailVariant,fixedRetailChoices } from '../client/src/lib/retail-variant-selection';
import { RetailVariantPicker,RetailQuantity } from '../client/src/components/RetailVariantPicker';
import { catalogPriceRange } from "../shared/catalog-sku";
import { ProductSku } from "../client/src/components/ProductSku";
import { catalogPriceLabel, ProductCard } from "../client/src/components/ProductCard";
import { Router } from "wouter";
const variants=[
  {id:1,size:'M',color:'White',attributes:'Kiểu: Không in\nKích cỡ: M',sku:'WH-M',image:'/white.png',priceAdjustment:'0'},
  {id:2,size:'M',color:'White',attributes:'Kiểu: Có in ( nhắn shop)\nKích cỡ: M',sku:'WH-M',image:'/white-print.png',priceAdjustment:'30000'},
  {id:3,size:'XL',color:'Red',attributes:'Kiểu: Có in ( nhắn shop)\nKích cỡ: XL',sku:'RED-XL',image:'/red.png',priceAdjustment:'30000'},
];
describe('marketplace-style retail choice',()=>{
  it('keeps shared product data, explicit selection and mobile checkout placement',()=>{
    const source=readFileSync(new URL('../client/src/pages/ProductDetail.tsx',import.meta.url),'utf8');
    expect(source).toContain('canUseRetailPicker');expect(source).toContain('useRetailPicker && variants.length > 0');expect(source).toContain('id="retail-variant-options"');expect(source).toContain('setGalleryIndex(imageIndex >= 0 ? imageIndex : 0)');expect(source).toContain('fixed inset-x-0 bottom-16');expect(source).toContain('!useRetailPicker && skuBatchSelector');
    const epl={slug:'font-premier-league-2017-2023-5-mau',type:'digital',categoryId:1,priceUsd:4.99};expect(orderUnitVnd(epl,99000,false)).toBe(99000);expect(orderUnitVnd(epl,99000,true)/VND_PER_USD).toBe(4.99);expect(digitalTotal(epl.priceUsd*2,2)).toBe(8.98);
  });
  it('uses real IDs even when printing options share a stock SKU',()=>{const matrix=buildRetailVariantMatrix(variants);expect(matrix.groups.map(g=>g.name)).toEqual(['Kiểu','Màu sắc','Kích cỡ']);let selection=fixedRetailChoices(matrix);selection=chooseRetailOption(matrix,selection,'Màu sắc','White');selection=chooseRetailOption(matrix,selection,'Kiểu','Có in ( nhắn shop)');expect(exactRetailVariant(matrix,selection)).toBeUndefined();selection=chooseRetailOption(matrix,selection,'Kích cỡ','M');expect(exactRetailVariant(matrix,selection)?.id).toBe(2);expect(exactRetailVariant(matrix,selection)?.sku).toBe('WH-M');selection=chooseRetailOption(matrix,selection,'Kiểu','Không in');expect(exactRetailVariant(matrix,selection)?.id).toBe(1);});
  it('clears incompatible size and style rather than silently buying another variant',()=>{const matrix=buildRetailVariantMatrix(variants);const selected=matrix.rows[0].choices;const next=chooseRetailOption(matrix,selected,'Màu sắc','Red');expect(next['Màu sắc']).toBe('Red');expect(next['Kích cỡ']).toBeUndefined();expect(next['Kiểu']).toBeUndefined();expect(exactRetailVariant(matrix,next)).toBeUndefined();const complete=chooseRetailOption(matrix,chooseRetailOption(matrix,next,'Kiểu','Có in ( nhắn shop)'),'Kích cỡ','XL');expect(exactRetailVariant(matrix,complete)?.id).toBe(3);});
  it('adds an explicit alternative when variants have identical or missing option attributes',()=>{const matrix=buildRetailVariantMatrix([{id:4,sku:'A'},{id:5,sku:'B'}]);expect(matrix.groups).toEqual([{name:'Phiên bản',values:['A','B']}]);expect(exactRetailVariant(matrix,{['Phiên bản']:'B'})?.id).toBe(5);});
  it('renders actual groups, selected button, variant photos and numeric quantity controls',()=>{const markup=renderToStaticMarkup(createElement(RetailVariantPicker,{variants,selectedId:2,lang:'vi',coverImage:'/cover.png',onSelect:()=>{}}));expect(markup).toContain('data-retail-variant-picker');expect(markup).toContain('aria-pressed="true"');expect(markup).toContain('SKU biến thể');expect(markup).toContain('data-variant-sku="WH-M"');expect(markup).toContain('/white-print.png');const count=renderToStaticMarkup(createElement(RetailQuantity,{quantity:1,onChange:()=>{},lang:'vi'}));expect(count).toContain('id="retail-buy-quantity"');expect(count).toContain('Tăng số lượng');});
});
describe("product and variant presentation", () => {
  const product = { id: 21, slug: "kit", name: "Áo", type: "physical", image: "/cover.jpg",
    sku: "KIT-21", price: 119000, retailPriceRange: catalogPriceRange(119000, variants) };

  it("shows the same retail range on cards and previews and never changes a fixed dollar price", () => {
    const label = catalogPriceLabel(product, "vi");
    expect(label.replace(/\s/g, "")).toBe("119.000₫–149.000₫");
    const html = renderToStaticMarkup(createElement(Router, { ssrPath: "/" },
      createElement(ProductCard, { product, lang: "vi", share: false })));
    expect(html).toContain(label);
    expect(html).toContain("SKU sản phẩm");
    expect(html).toContain("KIT-21");
    expect(catalogPriceLabel({ ...product, type: "digital", priceUsd: "4.99" }, "en")).toBe("$4.99");
    expect(catalogPriceLabel(product, "en", 0)).toBe("Price being updated");
  });

  it("ignores inactive prices and collapses a single price", () => {
    const range = catalogPriceRange(230000, [{priceAdjustment: 0}, {priceAdjustment: 240000, isActive:false}]);
    expect(range).toEqual({min:230000,max:230000});
    expect(catalogPriceLabel({...product, retailPriceRange: range}, "vi")).not.toContain("–");
    expect(catalogPriceRange(0, variants)).toBeUndefined();
  });

  it("separates product and stock labels and hides incomplete selections", () => {
    const render = (selectedId:number|null) => renderToStaticMarkup(createElement(RetailVariantPicker,
      { variants, selectedId, lang:"en", coverImage:product.image, onSelect:()=>{} }));
    expect(renderToStaticMarkup(createElement(ProductSku,{product,lang:"en"}))).toContain("Product SKU");
    expect(render(null)).not.toContain("data-variant-sku=");
    expect(render(2)).toContain("Variant SKU");
    expect(render(2)).toContain("WH-M");
    const matrix = buildRetailVariantMatrix([{id:1, size:"M",attributes:"Kiểu in: Không in"}]);
    expect(matrix.groups.map(g=>g.name)).toEqual(["Kiểu in","Kích cỡ"]);
  });
});

import { apparelRows, resolveApparel, type ApparelChoice } from "../client/src/lib/retail-variant-selection";
import { ApparelPicker } from "../client/src/components/RetailVariantPicker";
import { isApparel, soldPrinted } from "../client/src/lib/departments";
import { toOptionGroups } from "./excelProductImport";

describe("apparel options", () => {
  const render = (rows: ReturnType<typeof apparelRows>, choice: ApparelChoice = {}) =>
    renderToStaticMarkup(createElement(ApparelPicker, {choice, state:resolveApparel(rows,choice), vi:true, onChange:()=>{}}));
  const groups = (html:string) => [...html.matchAll(/role="group" aria-label="([^"]*)"/g)].map(m=>m[1]);

  it("hides constant colours and requires printing then size, even with one size", () => {
    const rows = apparelRows(variants.slice(0,2));
    const markup = render(rows);
    expect(groups(markup)).toEqual(["In áo","Size"]);
    expect(markup.indexOf("Không in")).toBeLessThan(markup.indexOf("Có in"));
    expect(resolveApparel(rows,{print:"printed"}).variant).toBeUndefined();
    expect(resolveApparel(rows,{size:"M"}).variant).toBeUndefined();
    expect(resolveApparel(rows,{print:"plain",size:"M"}).variant?.id).toBe(1);
    expect(resolveApparel(rows,{print:"printed",size:"M"}).variant?.priceAdjustment).toBe("30000");
    expect(render(rows,{print:"printed",size:"M"})).toContain('data-variant-sku="WH-M"');
  });

  it("uses the design photo before size and rejects an incompatible selection", () => {
    const rows=apparelRows(variants);
    expect(groups(render(rows))).toEqual(["Mẫu","In áo","Size"]);
    expect(resolveApparel(rows,{print:"plain",size:"M"}).variant).toBeUndefined();
    expect(resolveApparel(rows,{model:"Red"}).preview).toBe("/red.png");
    expect(resolveApparel(rows,{model:"Red",print:"printed",size:"M"}).variant).toBeUndefined();
    expect(resolveApparel(rows,{model:"Red",print:"printed",size:"XL"}).variant?.id).toBe(3);
  });

  it("keeps the ten Scotland designs separate and sends unpriced prints for confirmation", () => {
    const rows=apparelRows(Array.from({length:10},(_,i)=>({id:i+1,size:"S",attributes:"Mẫu: "+(i+1),image:"/"+i+".jpg"})));
    const state=resolveApparel(rows,{model:"8",print:"printed",size:"S"});
    expect(state.models).toHaveLength(10);
    expect(state.inquiry).toBe(true);
    expect(state.variant).toBeUndefined();
    expect(state.candidate?.id).toBe(8);
    expect(resolveApparel(rows,{model:"8",print:"plain",size:"S"}).variant?.id).toBe(8);
  });

  it("keeps both Argentina print packages and the plain shirt as distinct IDs", () => {
    const rows=apparelRows(["in Name M10","Áo trơn","M10+Copa2024"].map((value,id)=>({id,size:"M",attributes:"Phiên bản: "+value})));
    expect(groups(render(rows))).toEqual(["In áo","Size"]);
    expect(resolveApparel(rows,{print:"printed",size:"M"}).variant).toBeUndefined();
    expect(resolveApparel(rows,{print:"printed",finish:"M10+Copa2024",size:"M"}).variant?.id).toBe(2);
    expect(resolveApparel(rows,{print:"plain",size:"M"}).variant?.id).toBe(1);
  });

  it("allows requested sizes for preorders without claiming a stocked SKU",()=>{
    const rows=apparelRows(["Fan - Áo trơn","Fan - Full tên số Neymar JR 10 + patch"].map((value,id)=>({id,size:"Theo order",attributes:"Lựa chọn: "+value})));
    expect(groups(render(rows))).toEqual(["In áo","Size"]);
    const state=resolveApparel(rows,{print:"printed",size:"XL"});
    expect(state.inquiry && state.complete).toBe(true);
    expect(state.variant).toBeUndefined();
    expect(state.candidate?.id).toBe(1);
    expect(resolveApparel([],{print:"plain",size:"S"}).inquiry).toBe(true);
  });

  it("keeps Arsenal fulfillment separate from printing and ordered sizes",()=>{
    const rows=apparelRows(["2XL","XS","XL","S","3XL"].flatMap((size,i)=>["Order 7 ngày","Hàng sẵn"].map((value,id)=>({id:2*i+id,size,attributes:"Hình thức mua: "+value}))));
    expect(groups(render(rows))).toEqual(["In áo","Size"]);
    expect(resolveApparel(rows,{}).sizeOptions).toEqual(["XS","S","XL","2XL","3XL"]);
    expect(resolveApparel(rows,{print:"plain",size:"S"}).variant).toBeUndefined();
    expect(resolveApparel(rows,{print:"plain",size:"S",offer:"Hàng sẵn"}).variant?.id).toBe(7);
  });

  it("recognizes clothing departments and keeps accessories, files and wholesale separate",()=>{
    const product={type:"physical",slug:"argentina-messi-10",name:"Argentina Messi 10",categorySlug:"do-thanh-ly"};
    expect(soldPrinted(product)).toBe(true);
    for(const slug of ["do-thanh-ly","shop-ao-in","quan-ao-bong-da-hd","ao-player-clb","player-dai-tay-retro"])
      expect(isApparel({...product,categorySlug:slug})).toBe(true);
    for(const slug of ["si","nameset-chong-nhiem","patch-tay","font-chu-the-thao"])
      expect(isApparel({...product,categorySlug:slug})).toBe(false);
    expect(isApparel({...product,type:"digital"})).toBe(false);
    const rows=apparelRows([{id:9, size:"L"}],soldPrinted(product));
    expect(resolveApparel(rows,{print:"plain",size:"L"}).variant).toBeUndefined();
    expect(resolveApparel(rows,{print:"printed",size:"L"}).variant?.id).toBe(9);
  });

  it("shows the same group order for a new multi-design Excel product",()=>{
    const attributes=[{name:"Size",value:"M"},{name:"Kiểu in",value:"Không in"},{name:"Mẫu",value:"02"}];
    const imported = {variants:[{sku:"A",image:"",price:100,costPrice:0,stock:1,attributes}]} as Parameters<typeof toOptionGroups>[0];
    expect(toOptionGroups(imported).map(g=>g.name)).toEqual(["Mẫu","Kiểu in","Size"]);
    const rows=apparelRows(["01","02"].map((model,id)=>({id,attributes:"Size: M\nKiểu in: Không in\nMẫu: "+model})));
    expect(resolveApparel(rows,{model:"02",print:"plain",size:"M"}).variant?.id).toBe(1);
  });
});
