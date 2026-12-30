import { markedArt, markedPhoto } from "../shared/marked-art";
import { expect, it } from "vitest";
import { strToU8, zipSync, unzipSync } from "fflate";
import { orderSavings } from "../shared/store-promotions";
import { digitalBase, centVnd } from "../shared/digital-payment";
import { validateDesign } from "./art-sets";
import sharp from "sharp";
import { designThumbnail, previewSize, splitArtwork } from "./art-pack";

function design(variantId:number,artCount=3,productId=10) {
  return {variantId,artCount,productId,quantity:1,digital:true,amount:25000,
    product:{type:"digital",categoryId:10,id:productId,artCount,price:"25000",priceUsd:"1.50"}};
}
it("prices unique selections per parent in both payment currencies",()=>{
  for(const size of [1,2,3,4,6,9,10,20,25,34,36]) {
    const lines=Array.from({length:size},(_,i)=>design(i+1,size));
    for(let n=1;n<=size;n++){
      const part=lines.slice(0,n),pct=n===1?0:n===size?30:10;
      expect(orderSavings(part).amount).toBe(n*250*pct);
      expect(digitalBase(part)/centVnd).toBe(n*150*(100-pct)/100);
    }
  }
  expect(orderSavings([design(1),design(1)]).amount).toBe(0);
  expect(orderSavings([design(1),design(2,3,11)]).amount).toBe(0);
  expect(orderSavings([design(1),design(2),{digital:true,quantity:2,amount:130000}]).amount).toBe(18000);
});
it("never resolves an incomplete or mismatched selection as a bundle",()=>{
  const entry={sku:"SET-01",name:"One",url:"/storage/sample.zip"};
  const set={sku:"SET",count:1,files:{"12":entry}};
  const p={sku:"SET",price:"25000",priceUsd:"1.50"}, variants=[{id:12,sku:"SET-01",priceAdjustment:0}];
  expect(validateDesign(set,p,{variantId:12,quantity:1},variants)).toEqual(entry);
  for (const item of [{quantity:1},{quantity:1,variantId:14},{quantity:2,variantId:12}])
    expect(()=>validateDesign(set,p,item,variants)).toThrow();
  expect(()=>validateDesign(set,p,{quantity:1,variantId:12},[])).toThrow();
});
it("keeps formats together and separates numbered designs",()=>{
  const file=strToU8("<svg/>");
  const files=splitArtwork(zipSync({"01_A.svg":file,"01_A.eps":file,"02_B.svg":file}));
  expect(files.map(f=>Object.keys(unzipSync(f.zip)))).toEqual([["01_A.svg","01_A.eps"],["02_B.svg"]]);
  expect(()=>splitArtwork(zipSync({"01_A.svg":file,"01_B.eps":file}))).toThrow();
});

it("allows one design per matching folder and rejects ambiguous layouts",()=>{
  const a=strToU8("<svg/>");
  const parts=splitArtwork(zipSync({"Club/Club.svg":a,"Club/Club.pdf":a,"Badge/Badge.svg":a,"README.txt":a}));
  expect(parts.map(p=>p.name)).toEqual(["Badge","Club"]);
  expect(Object.keys(unzipSync(parts[1].zip))).toEqual(["02_Club.svg","02_Club.pdf"]);
  expect(()=>splitArtwork(zipSync({"A/B.svg":a}))).toThrow();
  expect(()=>splitArtwork(zipSync({"A/A.svg":a,"01_C.svg":a}))).toThrow();
});

it("applies the same complete-set rate to print art, even with the catalog SKU present",()=>{
  const lines=Array.from({length:6},(_,i)=>{
    const row=design(i+1,6);
    return {...row,sku:"LG-VOL01",product:{...row.product,sku:"LG-VOL01"}};
  });
  expect(150000-orderSavings(lines).amount).toBe(105000);
  expect(digitalBase(lines)/centVnd).toBe(630);
  expect(orderSavings(lines.slice(0,5)).amount).toBe(12500);
});
it("renders a crisp marked preview without changing the download",async()=>{
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="70mm" height="100mm" viewBox="0 0 70 100"><path d="M0 0H70V100H0Z"/></svg>';
  const bytes=Buffer.from(svg);
  const image=await designThumbnail(bytes);
  expect(await sharp(image).metadata()).toMatchObject({width:previewSize,height:previewSize,format:"webp"});
  const middle=await sharp(image).extract({left:600,top:600,width:240,height:240}).raw().toBuffer();
  expect(middle.some(c=>c>0)).toBe(true);
  expect(bytes.toString()).toBe(svg);
});

it("maps only the old public preview for the exact catalog SKU",()=>{
  expect(Object.values(markedArt).reduce((a,b)=>a+b,0)).toBe(152);
  const url="/storage/catalog/art-previews/DHL-WC06-GER-PATCH-01_1abcdef2.webp";
  expect(markedPhoto(url)).toBe("/previews/art-v2/DHL-WC06-GER-PATCH-01.webp");
  for(const path of [url.replace("01_","05_"),url.replace("art-previews","art-hd"),url.replace("catalog/art-previews","digital-art")])
    expect(markedPhoto(path)).toBe(path);
});
