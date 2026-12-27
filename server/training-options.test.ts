import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {expect,it} from "vitest";
import {apparelRows,resolveApparel} from "../client/src/lib/retail-variant-selection";
import {ApparelPicker} from "../client/src/components/RetailVariantPicker";
import {defaultCharts,isApparel,isTrainingWear,kitVariants,kitVariantCount} from "../shared/size-charts";
import {preorderTable} from "../shared/preorder-table";
import {catalogAdminRouter} from "./routers/catalogAdmin";
import {getProductVariants} from "./db";
const chart=defaultCharts.find(c=>c.id==="fan")!;
const base=479000;
const plan={models:["Real","Barca"],sizes:["S","M"],printPrice:520000,stock:3};
it("recognises training sets and jackets without affecting shirts or digital products",()=>{
  for(const categorySlug of ["bo-tap-dai-tay","do-tap","ao-khoac-gio","training-sets","jackets"]){
    const p={type:"physical",categorySlug,slug:"real-madrid"};
    expect(isTrainingWear(p)).toBe(true);
    expect(isApparel(p)).toBe(true);
    expect(isApparel({...p,type:"digital"})).toBe(false);
  }
  expect(isTrainingWear({categorySlug:"quan-ao-bong-da",name:"Áo khoác gió Barcelona"})).toBe(true);
  expect(isTrainingWear({categorySlug:"quan-ao-bong-da",name:"Áo bóng đá Real Madrid"})).toBe(false);
});
it("uses one SKU per design and size, including on preorders",()=>{
  const rows=kitVariants(plan,chart,base,false);
  expect(kitVariantCount(plan,false)).toBe(4);
  expect(rows).toHaveLength(4);
  expect(rows.every(r=>r.priceAdjustment==="0" && r.stock===3 && !r.attributes.includes("Kiểu in"))).toBe(true);
  expect(new Set(rows.map(r=>r.attributes)).size).toBe(4);
  expect(kitVariants(plan,chart,base)).toHaveLength(8);
  expect(kitVariants(plan,chart,base)[2].priceAdjustment).toBe("41000");
  expect(preorderTable(["RM-01-S","Real","S","/storage/catalog/real.jpg"].join("\t"),chart,false)
    .variants[0].attributes).toBe("Mẫu: Real\nSize: S");
});
it("enables sizes on design click, preserving legacy IDs without selling a printed duplicate",()=>{
  const legacy=[
    {id:1,size:"S",attributes:"Mẫu: Real\nKiểu in: Không in\nSize: S",image:"/real.jpg"},
    {id:2,size:"S",attributes:"Mẫu: Barca\nKiểu in: Không in\nSize: S",image:"/barca.jpg"},
  ];
  const rows=apparelRows([...legacy,{...legacy[0],id:3,attributes:"Mẫu: Real\nKiểu in: Có in\nSize: S"}]);
  const choice={model:"Real"};
  const state=resolveApparel(rows,choice,undefined,false);
  expect(state.preview).toBe("/real.jpg");
  expect(state.complete).toBe(false);
  for(const vi of [true,false]){
    const html=renderToStaticMarkup(createElement(ApparelPicker,{choice,state,vi,onChange:()=>{}}));
    expect(html).not.toMatch(/Không in|Có in|Printing|No print|With print|disabled=""/);
    expect(html).toContain("Size");
  }
  expect(resolveApparel(rows,{...choice,size:"S"},undefined,false).variant?.id).toBe(1);
  expect(resolveApparel(apparelRows(legacy.slice(0,1)),{size:"S"},undefined,false).variant?.id).toBe(1);
  expect(resolveApparel(rows,{...choice,size:"S"}).complete).toBe(false);
});
it("corrects stock on the server and blocks old print templates",async()=>{
  const admin=catalogAdminRouter.createCaller({user:{role:"owner",id:1}} as any);
  const category=await admin.createCategory({name:"Đồ tập",nameEn:"Training",slug:"do-tap",type:"physical",isActive:true,iconKey:"Package"});
  const product=await admin.createProduct({categoryId:category!.id,name:"Real Madrid",slug:"rm-training-check",image:"/store/a.jpg",price:base,
    stock:24,sizeChartId:chart.id,kitPlan:{models:plan.models,sizes:plan.sizes,stock:3}});
  expect(product.stock).toBe(12);
  expect(await getProductVariants(product.id)).toHaveLength(4);
  await admin.saveProductOptionGroups({productId:product.id,groups:[{name:"Kiểu in",values:["Không in","Có in"]},{name:"Size",values:["S","M"]}]});
  await expect(admin.generateProductVariantCombinations({productId:product.id,stock:1})).rejects.toThrow("Bỏ nhóm in");
  expect(await getProductVariants(product.id)).toHaveLength(4);
});
