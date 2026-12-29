import { expect, it } from "vitest";
import { strToU8, zipSync, unzipSync } from "fflate";
import { orderSavings } from "../shared/store-promotions";
import { digitalBase, centVnd } from "../shared/digital-payment";
import { validateDesign } from "./art-sets";
import { splitArtwork } from "./art-pack";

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
