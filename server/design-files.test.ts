import { describe, expect, it } from "vitest";
import { zipSync, strToU8 } from "fflate";
import { designDeliveryUrl,designFiles,designPath } from "./design-files";

describe("format links",()=>{
  const sample={sku:"MATCH-01",name:"Design",url:"/storage/digital-art/12121212-1212-4212-a212-121212121212/MATCH-01_abcd1234.zip"};
  it("binds each link to its product, variant and original object",()=>{
    const path=designPath(1,11,sample);
    expect(path).toMatch(/^\/design-file\/1\/11\/[a-f0-9]{64}$/);
    expect(designPath(1,12,sample)).not.toBe(path);
    expect(designPath(2,11,sample)).not.toBe(path);
    expect(designPath(1,11,{...sample,url:sample.url.replace("abcd","aaaa")})).not.toBe(path);
    expect(designDeliveryUrl(1,11,{...sample,sku:"OTHER"})).toBeNull();
    const url="https://example.test/single.png";
    expect(designDeliveryUrl(1,11,{...sample,url})).toBe(url);
  });
  it("rejects mixed designs and returns byte-identical files",()=>{
    const svg=strToU8("<svg/>"),pdf=strToU8("pdf");
    const byType=designFiles(zipSync({"01_Test.svg":svg,"01_Test.pdf":pdf}));
    expect(byType.get("svg")).toEqual(svg);
    expect(byType.get("pdf")).toEqual(pdf);
    expect(()=>designFiles(zipSync({"01_A.svg":svg,"02_B.pdf":pdf}))).toThrow();
    expect(()=>designFiles(zipSync({"01_A.svg":svg,"01_A.SVG":svg}))).toThrow();
    expect(()=>designFiles(zipSync({"01_A/01_A.svg":svg}))).toThrow();
  });
});
