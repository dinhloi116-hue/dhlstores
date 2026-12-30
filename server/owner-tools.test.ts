import { it,expect } from "vitest";
import { zipSync,unzipSync } from "fflate";
import { chartLibrary,checkChart,resolveChart,withBrandAlias,pastedSizes } from "../shared/size-charts";
import { designDeliveryUrl } from "./design-files";
import { checkedArchive } from "./sku-zip";

it("retains existing assignments after the owner renames a brand",()=>{
  const charts=chartLibrary();
  const old=charts.find(c=>c.id==="brand-amac")!;
  const changed=withBrandAlias({...old,label:"AMAC Pro"},old);
  checkChart(changed,charts);
  expect(resolveChart({name:"Áo AMAC"},chartLibrary([changed]))?.id).toBe(old.id);
  expect(resolveChart({name:"Áo AMAC Pro"},chartLibrary([changed]))?.id).toBe(old.id);
  expect(()=>checkChart({...changed,aliases:[]},charts)).toThrow();
  expect(()=>checkChart({...changed,label:"HD"},charts)).toThrow();
});
it("pastes sizes in either orientation and rejects duplicate or incomplete sizes",()=>{
  const data=pastedSizes("Size\tXS\tS\r\nCao\t<15 tuổi\t155–160\r\nNặng\t36–40\t40–50",true);
  expect(data.rows[0][1]).toBe("<15 tuổi");
  expect(data.rows[1][2]).toBe("40–50");
  expect(pastedSizes("Size\tCao\nS\t150",false).rows[0][0]).toBe("S");
  expect(()=>pastedSizes("Size\tCao\nXXL\t165\n2XL\t170",false)).toThrow();
  expect(()=>pastedSizes("Size\tCao\nS",false)).toThrow();
});
it("checks every required file and the exact legacy Premier League colour",()=>{
  const sku="DHL-EPL-0717-V31-NAVY",parent="DHL-P-780001";
  const data=(prefix:string)=>Buffer.from(prefix+" ".repeat(70));
  const files={[sku+".svg"]:data("<svg />"),[sku+".pdf"]:data("%PDF-"),[sku+".eps"]:data("%!PS-Adobe"),
    [sku+"-EN.ttf"]:data("\x00\x01\x00\x00"),[sku+"-VI.ttf"]:data("\x00\x01\x00\x00")};
  const good=zipSync(files);
  expect(Object.keys(unzipSync(checkedArchive(good,parent,sku).bytes))).toHaveLength(5);
  expect(()=>checkedArchive(good,parent,"DHL-EPL-0717-V31-BLACK")).toThrow();
  expect(()=>checkedArchive(zipSync({...files,"other.pdf":data("%PDF-")}),parent,sku)).toThrow();
  expect(()=>checkedArchive(zipSync({...files,[sku+"-VI.ttf"]:data("invalid")}),parent,sku)).toThrow();
  expect(()=>checkedArchive(zipSync({[sku+".svg"]:data("<svg />")}),parent,sku)).toThrow();
});
it("binds a replacement to its SKU and variant, leaving the original intact",()=>{
  const original={name:"Test",sku:"TEST-01",url:"https://example.com/original"};
  const asset={...original,zipUrl:"/storage/digital-art/11111111-1111-1111-1111-111111111111/TEST-01_abcd1234.zip"};
  const url=designDeliveryUrl(1,3,asset)!;
  expect(url.endsWith("/zip")).toBe(true);
  expect(url===designDeliveryUrl(1,2,asset)).toBe(false);
  expect(designDeliveryUrl(1,3,{...asset,sku:"TEST-02"})).toBe(null);
  expect(designDeliveryUrl(1,3,original)).toBe(original.url);
});

it("delivers one PNG per Halloween ZIP and keeps the four-format Vietnam patch edition distinct",()=>{
  const sku="DHL-DIGITAL-HW-CUTE-20-01";
  const png=Buffer.concat([Buffer.from("89504e470d0a1a0a","hex"),Buffer.alloc(32)]);
  const payload=zipSync({[sku+".png"]:png});
  expect(checkedArchive(payload,"DHL-DIGITAL-HW-CUTE-20",sku).names).toHaveLength(1);
  expect(()=>checkedArchive(payload,"DHL-DIGITAL-HW-CUTE-20","DHL-DIGITAL-HW-CUTE-20-02")).toThrow();
  expect(()=>checkedArchive(payload,"DHL-P-690001","DHL-P-690001-01")).toThrow();
  const asset={name:"Sample",sku,url:"https://drive.google.com/file/d/example/view"};
  expect(designDeliveryUrl(4,2,asset)?.endsWith("/zip")).toBe(true);
});

it("uses one Drive PNG per approved print, and rejects parent folders",()=>{
  for (const prefix of ["LG","DESTELLOS"]) {
    const asset={sku:prefix+"-VOL01-02",name:"Test",url:"https://drive.google.com/file/d/fixture-file-02/view"};
    expect(designDeliveryUrl(7,8,asset)).toBe(asset.url);
    expect(designDeliveryUrl(7,8,{...asset,url:"https://drive.google.com/drive/folders/fixture-file-02"})).toBeNull();
    const zipUrl="/storage/digital-art/11111111-1111-1111-1111-111111111111/"+asset.sku+"_abcd1234.zip";
    expect(designDeliveryUrl(7,8,{...asset,zipUrl})).toMatch(/\/png$/);
    expect(designDeliveryUrl(7,8,{...asset,zipUrl,sku:prefix+"-VOL01-03"})).toBeNull();
  }
});
it("links a numbered patch to its own ZIP and never to the parent or a sibling",()=>{
  const sku="DHL-WC26-PATCH-01";
  const asset={sku,name:"Patch",url:"/storage/digital-art/11111111-1111-1111-1111-111111111111/"+sku+"_abcd1234.zip"};
  expect(designDeliveryUrl(7,8,asset)).toMatch(/^https:\/\/dhlstores.com\/design-file\/7\/8\/[a-f0-9]{64}\/zip$/);
  expect(designDeliveryUrl(7,8,{...asset,sku:"DHL-WC26-PATCH-02"})).toBeNull();
});
