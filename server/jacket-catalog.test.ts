import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import * as XLSX from "xlsx";
import { catalogAdminRouter } from "./routers/catalogAdmin";
import { getProductVariants, getHomePreviews } from "./db";
import { jacketSlug, departments } from "../shared/departments";
import { catalogSeo } from "../shared/catalog-seo";
import { defaultCharts } from "../shared/size-charts";
import { preorderTable } from "../shared/preorder-table";
import { apparelRows, resolveApparel } from "../client/src/lib/retail-variant-selection";
import { ApparelPicker } from "../client/src/components/RetailVariantPicker";
import { parseExcelProducts } from "./excelProductImport";

const chart = defaultCharts.find(c => c.id === "fan")!;
const sizes = chart.rows.map(row => row[0]);
const models = Array.from({length:66}, (_,i) => "Jacket " + (i+1));
const admin = catalogAdminRouter.createCaller({user:{role:"owner",id:1}} as any);

it("keeps 66 jackets together in their own department with searchable designs and no printing", async () => {
  const category = await admin.createCategory({name:"Áo khoác gió",nameEn:"Windbreakers",
    slug:jacketSlug,type:"physical",isActive:true,iconKey:"LongSleeveShirt"});
  const item = await admin.createProduct({name:"Jackets",sku:"TEST-JACKETS",slug:"test-jackets",
    categoryId:category!.id,image:"/store/test.jpg",price:200000,sizeChartId:chart.id,
    kitPlan:{models,sizes,stock:0}});
  const variants = await getProductVariants(item.id);
  expect(variants).toHaveLength(396);
  expect(new Set(variants.map(v=>v.sku)).size).toBe(396);
  const rows = apparelRows(variants);
  const state = resolveApparel(rows,{model:models[65],size:sizes[5]},undefined,false);
  expect(state.variant?.sku).toBe(variants[395].sku);
  const html = renderToStaticMarkup(createElement(ApparelPicker,{choice:{},state,vi:true,onChange:()=>{}}));
  expect(html).toContain("Tìm theo đội");
  expect(html).not.toMatch(/Có in|Không in/);
  const {groups} = await getHomePreviews();
  expect(groups.jackets?.map(p=>p.name)).toContain(item.name);
  expect(groups.football?.some(p=>p.name===item.name)).toBeFalsy();
  const route = departments.find(d=>d.key==="jackets")!.href.split("?")[1];
  expect(catalogSeo(route).title).toContain("Áo khoác gió");
  expect(catalogSeo(route,true).title).toContain("windbreakers");
});

it("accepts pasted tables beyond the old row, model and character limits and still checks the last row", () => {
  const table = Array.from({length:600},(_,i) => sizes.map(s =>
    ["TEST-"+i+"-"+s,"Design "+i,s,"/storage/test-"+i+".jpg"].join("\t")).join("\n")).join("\n");
  expect(table.length).toBeGreaterThan(150000);
  expect(preorderTable(table,chart,false).variants).toHaveLength(3600);
  expect(()=>preorderTable(table+"\n"+table.split("\n")[0],chart,false)).toThrow(/Trùng SKU/);
});

it("keeps over 1000 Excel SKUs on the same product", () => {
  const book = XLSX.utils.book_new();
  const rows = Array.from({length:1101},(_,i)=>({"Tên sản phẩm*":"Test","Mã SKU":"SKU-"+i,"Giá":123000}));
  XLSX.utils.book_append_sheet(book,XLSX.utils.json_to_sheet(rows),"Test");
  const result = parseExcelProducts(XLSX.write(book,{type:"buffer",bookType:"xlsx"}));
  expect(result.products).toHaveLength(1);
  expect(result.products[0].variants).toHaveLength(rows.length);
});

it("generates, reorders and edits large sets, and skips existing combinations", async () => {
  const item = await admin.createProduct({categoryId:11,name:"Shirt Fan",slug:"big-shirt-fan",sku:"TEST-BIG",
    image:"/store/shirt.jpg",price:200000,sizeChartId:chart.id});
  const productId = item.id;
  const values = Array.from({length:170},(_,i)=>"M"+i);
  await admin.saveProductOptionGroups({productId,groups:[{name:"Mẫu",values},{name:"Size",values:sizes}]});
  const made = await admin.generateProductVariantCombinations({productId,stock:0});
  expect(made.created).toBe(1020);
  const variantIds = made.variants.map(v=>v.id).reverse();
  await admin.reorderProductVariants({productId,variantIds});
  await admin.bulkUpdateProductVariants({productId,changes:variantIds.map(variantId=>({variantId,stock:1}))});
  const first = (await getProductVariants(productId))[0];
  expect(first).toMatchObject({id:variantIds[0],stock:1});
  expect(await admin.generateProductVariantCombinations({productId,stock:0})).toMatchObject({created:0,skipped:1020});
});

it("renders one compact photo button per design with its full accessible name", () => {
  const options = models.flatMap((_, i) => sizes.map((size,j) => ({
    id:i*sizes.length+j+1, size, attributes:"Mẫu: JK"+i+" · Club "+i+" · Blue\nSize: "+size,
    image:"/storage/catalog/drive/jacket"+i+"_12345678.jpg",
  })));
  const choice = {model:"JK65 · Club 65 · Blue"};
  const state = resolveApparel(apparelRows(options),choice,undefined,false);
  const html = renderToStaticMarkup(createElement(ApparelPicker,{
    choice,state,vi:true,onChange:()=>{},onPhotoPick:()=>{},
  }));
  expect(html).toContain('class="design-grid"');
  expect(html.match(/class="design-code"/g)).toHaveLength(66);
  expect(html.match(/<img /g)).toHaveLength(66);
  expect(html.match(/class="design-tick"/g)).toHaveLength(1);
  expect(html).toContain('aria-label="JK65 · Club 65 · Blue"');
  expect(html).toContain('src="/catalog-images/v1/160/storage/catalog/drive/jacket65_12345678.jpg.webp"');
  expect(html).not.toMatch(/Có in|Không in/);
  const fallback = renderToStaticMarkup(createElement(ApparelPicker,{choice,state,vi:true,onChange:()=>{}}));
  expect(fallback).not.toContain('class="design-grid"');
});
