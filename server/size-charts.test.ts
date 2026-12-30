import { describe, expect, it } from "vitest";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import * as XLSX from "xlsx";
import {appRouter} from "./routers";
import {createCategory, createProduct, getCategories, getProductVariants, getSiteSettings} from "./db";
import {chartForSave, chartLibrary, checkChart, defaultCharts, isApparel, isKit, isVolleyballApparel, legacyChart, resolveChart, sizeKey, titleWithChart} from "../shared/size-charts";
import {apparelRows,resolveApparel} from "../client/src/lib/retail-variant-selection";
import {ApparelPicker} from "../client/src/components/RetailVariantPicker";
import {SizeTable} from "../client/src/components/SizeGuide";
const ctx={user:{role:"owner",id:1},res:{setHeader:()=>{}},req:{}} as any;
const {catalogAdmin:admin,store}=appRouter.createCaller(ctx);
const charts=chartLibrary();
const [player,fan,hd,cg]=charts;
const item={categoryId:11,name:"Áo đội bóng",slug:"chart-test",image:"/kit.webp",price:120000,
  featured:false,isActive:true,stock:0};
const xlsx=(rows:Record<string,string|number>[])=>{
  const book=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book,XLSX.utils.json_to_sheet(rows),"Sản phẩm");
  return {fileName:"kits.xlsx",base64:XLSX.write(book,{type:"buffer",bookType:"xlsx"}).toString("base64"),categoryId:11,skipDuplicates:true};
};
describe("football size guides",()=>{
  it("uses the original dimensions, thresholds and units",()=>{
    expect(defaultCharts.map(c=>c.rows.length)).toEqual([5,6,5]);
    expect(player.rows[3]).toEqual(["XL","76","52","44.5","175–180","75–80"]);
    expect(fan.rows[5]).toEqual(["XXXL","122","119","85","52","<100","195–200"]);
    expect(hd.rows.map(r=>r[1])).toEqual(["145–155","157–165","165–173","170–175","175–185"]);
    expect(hd.rows[2][2]).toBe("60–65");
    expect(player.columns[2]).toContain("Ngang ngực");
    expect(fan.columns[1]).toBe("Ngực (cm)");
  });
  it.each([["Áo CẦU THỦ","player"],["Ao cau thu M","player"],["Áo Player","player"],["Áo người hâm mộ","fan"],
    ["Fan version","fan"],["áo hd - size S","hd"],["Áo player HD","hd"],["Áo CG","cg"],["áo Size M","fan"]])("resolves %s",(name,id)=>{
    expect(resolveChart({name},charts)?.id).toBe(id);
  });
  it("does not guess an ambiguous fit or treat fragments as brand names",()=>{
    expect(resolveChart({name:"FANTASY FHD CGM"},charts)).toBeUndefined();
    expect(resolveChart({name:"Player / Fan"},charts)).toBeUndefined();
    expect(legacyChart({name:"Scotland 10 mẫu"},charts)?.id).toBe("fan");
    expect(legacyChart({name:"Áo A",description:"Player · Size XL"},charts)?.id).toBe("player");
    expect(legacyChart({name:"Áo đội B",categorySlug:"quan-ao-bong-da-hd"},charts)?.id).toBe("hd");
    expect(chartForSave({name:"Áo A"},charts,"player").name).toBe("Áo A · Phiên bản Player");
    expect(titleWithChart("Áo cầu thủ",player)).toBe("Áo cầu thủ");
    expect(()=>chartForSave({name:"Áo HD"},charts,"fan")).toThrow("khác");
  });
  it("places the guide beside actual sizes and highlights equivalent size spellings",()=>{
    const state=resolveApparel(apparelRows([{id:1,size:"2XL",sku:"SKU2"}]),{print:"plain",size:"2XL"});
    const html=renderToStaticMarkup(createElement(ApparelPicker,{chart:player,vi:true,choice:{print:"plain",size:"2XL"},state,onChange:()=>{}}));
    expect(html.indexOf('aria-label="In áo"')).toBeLessThan(html.indexOf('aria-label="Size"'));
    expect(html.indexOf('aria-label="Size"')).toBeLessThan(html.indexOf("Bảng size"));
    expect(html).toContain('aria-current="true"');
    expect(html).toContain('2XL · 180–185 cm · 80–85 kg');
    expect(sizeKey("3xl")).toBe(sizeKey("XXXL"));
    expect(renderToStaticMarkup(createElement(SizeTable,{chart:fan,size:"XS"}))).not.toContain("aria-current=");
    expect(state.sizeOptions).toEqual(["2XL"]);
  });
  it("puts all Fan sizes across the top and highlights the selected column",()=>{
    const markup=renderToStaticMarkup(createElement(SizeTable,{chart:fan,size:"3XL"}));
    const first=markup.split("</thead>")[0];
    expect(first).toContain('aria-current="true"');
    expect(first).toContain(">XXXL</th>");
    expect(markup).toContain(">Chiều cao (cm)</th>");
    expect(markup).toContain(">195–200</td>");
  });
  it("creates the full design × print × size matrix and keeps it on chart changes",async()=>{
    const result=await admin.createProduct({...item,sizeChartId:"hd",
      kitPlan:{models:["Đỏ","Xanh"],sizes:["M","L"],printPrice:160000,stock:3}});
    const rows=await getProductVariants(result!.id);
    expect(rows).toHaveLength(8);
    expect(new Set(rows.map(v=>v.sku)).size).toBe(8);
    const chosen=resolveApparel(apparelRows(rows),{model:"Xanh",print:"printed",size:"L"});
    expect(chosen.variant).toMatchObject({priceAdjustment:"40000",stock:3});
    const page=await store.productBySlug({slug:item.slug});
    expect(page.sizeChart).toEqual(hd);
    expect(page.name).toBe("Áo đội bóng · HD");
    expect((await admin.products()).find(p=>p.id===page.id)?.sizeChartId).toBe("hd");
    await admin.updateProduct({productId:page.id,data:{...item,sizeChartId:"player"}});
    expect((await store.productBySlug({slug:item.slug})).sizeChart).toEqual(player);
    expect(await getProductVariants(result!.id)).toEqual(rows);
    expect(Object.keys(await getSiteSettings()).some(key=>key.startsWith("kit-size:"))).toBe(false);
  });
  it("rejects an invalid matrix before creating a product",async()=>{
    await expect(admin.createProduct({...item,slug:"bad-kit-setup",sizeChartId:"hd",
      kitPlan:{models:[],sizes:["M","XXXL"],printPrice:160000,stock:2}})).rejects.toThrow("Chọn size");
    expect((await admin.products()).some(p=>p.slug==="bad-kit-setup")).toBe(false);
    await expect(admin.createProduct({...item,slug:"missing-chart",sizeChartId:"auto"})).rejects.toThrow("Chưa rõ");
  });
  it("detects and saves multiple charts in one Excel import, including a per-product override",async()=>{
    const rows=[["Áo test Player","test-kit-player",""],["Áo test HD","test-kit-hd",""],["Áo đỏ","test-kit-red","Fan"],["Áo xanh","test-kit-blue",""]];
    const input={...xlsx(rows.map(([name,slug,hint])=>({"Tên sản phẩm*":name,"Đường dẫn/Alias":slug,"Bảng size":hint,"Giá":125000}))),
      chartChoices:[{slug:"test-kit-blue",id:"player"}]};
    const preview=await admin.previewExcelImport(input);
    expect(preview.errors).toEqual([]);
    expect(preview.products.map(p=>p.sizeChartId)).toEqual(["player","hd","fan","player"]);
    await admin.importExcelProducts(input);
    for(const p of preview.products){
      const saved=await store.productBySlug({slug:p.slug});
      expect(saved.sizeChart?.id).toBe(p.sizeChartId);
      expect(saved.name).toBe(p.name);
    }
  });
  it("keeps CG pending until a saved chart is available and reloads edits for existing shirts",async()=>{
    await admin.createProduct({...item,slug:"test-cg-brand",name:"Áo CG",sizeChartId:"auto"});
    const read=async()=> (await store.productBySlug({slug:"test-cg-brand"})).sizeChart;
    expect(await read()).toEqual(cg);
    const demo={...cg,rows:[["M","Test H","Test W"]]};
    await admin.saveSizeChart(demo);
    expect(await read()).toEqual(demo);
    await admin.saveSizeChart({...demo,note:"Updated"});
    expect((await read())?.note).toBe("Updated");
  });
  it("allows additional brands and rejects duplicate names or incomplete tables",async()=>{
    const newChart={...hd,id:"brand-xyz",label:"XYZ",aliases:["Example Sports"],note:""};
    await admin.saveSizeChart(newChart);
    expect(resolveChart({name:"Áo Example Sports"},await admin.sizeCharts())?.id).toBe("brand-xyz");
    expect(()=>checkChart({...newChart,aliases:["Player"]},charts)).toThrow();
    expect(()=>checkChart({...newChart,rows:[["M","1"]]},charts)).toThrow();
    expect(()=>checkChart({...newChart,rows:[["XXL","1","2"],["2XL","3","4"]]},charts)).toThrow();
  });
  it("uses the same AMAC chart for volleyball apparel, without classifying it as a football kit",async()=>{
    const categorySlug="quan-ao-bong-chuyen";
    const category=(await getCategories()).find(c=>c.slug===categorySlug) || await createCategory({name:"Quần Áo Bóng Chuyền",nameEn:"Volleyball Apparel",slug:categorySlug,type:"physical",isActive:true});
    const title="Bộ bóng chuyền AMAC FLUX – 6 màu, size S–6XL";
    const volleyball={type:"physical",categorySlug,slug:"test-amac-volleyball",name:title};
    expect(isApparel(volleyball)).toBe(true);
    expect(isVolleyballApparel(volleyball)).toBe(true);
    expect(isKit(volleyball)).toBe(false);
    expect(isVolleyballApparel({...volleyball,type:"digital"})).toBe(false);
    expect(isApparel({type:"physical",slug:"bong-chuyen-thang-long",categorySlug:"phu-kien"})).toBe(false);
    const legacy=await createProduct({...item,categoryId:category!.id,name:title,slug:volleyball.slug,price:"180000",
      initialVariants:[{size:"S",stock:0,priceAdjustment:"0",attributes:"Màu sắc: Navy",sku:"FLUX-GUIDE-TEST-S"},{size:"M",stock:0,priceAdjustment:"0",attributes:"Màu sắc: Đỏ",sku:"FLUX-GUIDE-TEST-M"}]});
    const before=await getProductVariants(legacy!.id);
    expect(before).toHaveLength(2);
    const page=await store.productBySlug({slug:volleyball.slug});
    expect(page.name).toBe(title);
    expect(page.categorySlug).toBe(categorySlug);
    expect(page.sizeChart).toEqual(charts.find(c=>c.id==="brand-amac"));
    expect(page.sizeChart?.rows.map(row=>row[0])).toEqual(["XS","S","M","L","XL","2XL","3XL","4XL","5XL","6XL"]);
    expect(await getProductVariants(legacy!.id)).toEqual(before);
  });
  it("applies Fan to legacy unmarked shirts, leaving non-clothing unchanged",async()=>{
    await createProduct({...item,slug:"legacy-scotland",price:"120000"});
    await createProduct({...item,slug:"non-clothing-fan",categoryId:12,name:"Patch Player",price:"40000"});
    expect((await store.productBySlug({slug:"legacy-scotland"})).sizeChart).toEqual(fan);
    expect((await store.productBySlug({slug:"non-clothing-fan"})).sizeChart).toBeUndefined();
  });
});
