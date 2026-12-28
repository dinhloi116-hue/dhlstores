import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { PhotoChoiceGrid } from "../client/src/components/PhotoChoiceGrid";
import { RetailVariantPicker, ApparelPicker } from "../client/src/components/RetailVariantPicker";
import { apparelRows, resolveApparel } from "../client/src/lib/retail-variant-selection";

const first = "/store/1.webp";
const second = "/store/2.webp";
const designs = [{value:"RM01 – White",image:first},{value:"RM02 – Blue",image:second}];
const variants = designs.flatMap(({value,image},i)=>["M","L"].map((size,j)=>({
  id:2*i+j+1,attributes:"Mẫu: "+value+"\nSize: "+size,size,image,
})));

it("uses short design codes, full accessible labels and separate quantity badges",()=>{
  const markup=renderToStaticMarkup(createElement(PhotoChoiceGrid,{
    vi:true,label:"Mẫu",options:[{...designs[0],quantity:2},designs[1]],selected:designs[0].value,onPick:()=>{},
  }));
  expect(markup).toContain('aria-label="RM01 – White"');
  expect(markup).toContain('>RM01</span>');
  expect(markup).toContain('×2');
  expect(markup.match(/design-tick/g)).toHaveLength(1);
});

it("does not repeat model photos for sizes or hide a design without an image",()=>{
  const markup=renderToStaticMarkup(createElement(RetailVariantPicker,{
    variants:[...variants,{id:5,attributes:"Mẫu: Green",size:"M"}],selectedId:null,
    lang:"vi",coverImage:first,onSelect:()=>{},
  }));
  expect(markup.match(/class="design-grid"/g)).toHaveLength(1);
  expect(markup.match(/<img /g)).toHaveLength(2);
  expect(markup).toContain('aria-label="Green"');
  expect(markup).toContain('data-text-only="true"');
});

it("keeps model, print and size in order for printed shirts and omits print for sets",()=>{
  for(const allowPrint of [true,false]){
    const state=resolveApparel(apparelRows(variants),{},undefined,allowPrint);
    const markup=renderToStaticMarkup(createElement(ApparelPicker,{choice:{},state,vi:true,onChange:()=>{},onPhotoPick:()=>{}}));
    expect(markup.indexOf('design-grid')).toBeGreaterThan(0);
    expect(markup.indexOf('aria-label="Size"')).toBeGreaterThan(markup.indexOf('design-grid'));
    if(allowPrint){
      expect(markup.indexOf('Có in')).toBeGreaterThan(markup.indexOf('design-grid'));
      expect(markup.indexOf('Có in')).toBeLessThan(markup.indexOf('aria-label="Size"'));
    } else expect(markup).not.toMatch(/Không in|Có in/);
  }
});
