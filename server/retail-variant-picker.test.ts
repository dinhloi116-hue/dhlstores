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
