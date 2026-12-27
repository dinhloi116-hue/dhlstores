import { afterEach, expect, it, vi } from "vitest";
import { preorderTable } from "../shared/preorder-table";
import { defaultCharts } from "../shared/size-charts";
import { catalogAdminRouter } from "./routers/catalogAdmin";
import { getProductVariants, getProductBySlug } from "./db";
import { apparelRows, resolveApparel } from "../client/src/lib/retail-variant-selection";

vi.mock("./storage", () => ({storagePut: async (key:string) => ({url:"/storage/"+key})}));
afterEach(()=>vi.unstubAllGlobals());
const admin=catalogAdminRouter.createCaller({user:{role:"owner",id:1}} as any);
const chart=defaultCharts.find(c=>c.id==="fan")!;
const photo=(id:number)=>"https://drive.google.com/file/d/example_photo_"+id+"/view";
const table=Array.from({length:30},(_,i)=>["S","M","L","XL","2XL"].map(size =>
  ["TEST-"+i+"-"+size, "Mẫu "+i, size, photo(i)].join("\t")).join("\n")).join("\n");
const input={name:"Áo Fan thử nghiệm",slug:"test-bulk-preorder",sku:"TEST-PARENT",price:150000,
  orderOnly:true,categoryId:11,image:photo(90), gallery:[photo(91)],sizeChartId:chart.id,
  preorderRows:table};

it("imports a multi-model preorder with exact sizes, SKUs, and private copies of each photo", async ()=>{
  const fetchImage=vi.fn(async()=>new Response("mock",{headers:{"content-type":"image/jpeg"}}));
  vi.stubGlobal("fetch",fetchImage);
  const product=await admin.createProduct(input);
  expect(product.orderOnly).toBe(true);
  expect(product.image).toMatch(/^\/storage\//);
  expect(fetchImage).toHaveBeenCalledTimes(32);
  const rows=await getProductVariants(product.id);
  expect(rows).toHaveLength(150);
  const picker=apparelRows(rows);
  for (let i=0;i<30;i++) {
    for(const size of ["S","M","L","XL","2XL"]) {
      const choice=resolveApparel(picker,{model:"Mẫu "+i,size,print:"plain"});
      expect(choice.variant?.sku).toBe("TEST-"+i+"-"+size);
      expect(choice.variant?.image).toMatch(/^\/storage\//);
      expect(choice.variant?.stock).toBe(0);
      expect(resolveApparel(picker,{model:"Mẫu "+i,size,print:"printed"}).inquiry).toBe(true);
    }
  }
  await expect(admin.createProduct({...input,slug:"duplicate-codes",sku:"TEST-DUPLICATE"})).rejects.toThrow(/SKU/);
  expect(await getProductBySlug("duplicate-codes")).toBeFalsy();
});
it("rejects malformed or conflicting selections and non-Drive image sources",()=>{
  const line=table.split("\n")[0];
  for(const bad of [line+"\n"+line, line+"\n"+line.replace("TEST","NEXT"),line.replace("\tS\t","\tZZ\t"),
    line.replace("drive.google.com","example.com"),line.replace("Mẫu 0",";"),line+"\tignored"]) {
    expect(()=>preorderTable(bad,chart)).toThrow();
  }
});
it("does not create products on missing photos, wrong mode or unauthorized access",async()=>{
  vi.stubGlobal("fetch",vi.fn(async()=>new Response("unavailable",{status:403})));
  const failed={...input,sku:"OTHER-TEST",slug:"failed-preorder",preorderRows:table.replaceAll("TEST-","NEW-")};
  await expect(admin.createProduct({...failed,orderOnly:false})).rejects.toThrow();
  await expect(admin.createProduct(failed)).rejects.toThrow(/ảnh/);
  expect(await getProductBySlug(failed.slug)).toBeFalsy();
  const guest=catalogAdminRouter.createCaller({user:null,req:{get:()=>undefined}} as any);
  await expect(guest.createProduct(failed)).rejects.toThrow();
});
