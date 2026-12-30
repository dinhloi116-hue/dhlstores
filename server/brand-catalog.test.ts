import { expect,it } from "vitest";
import {
  chartLibrary, chartForSave, checkChart, isApparel, legacyChart, newBrand, resolveChart, type SizeChart
} from "../shared/size-charts";

it("registers an empty brand once and uses measurements after the first save",()=>{
  const original=chartLibrary();
  const blank=newBrand("Việt Sport",["VS","Viet-Sport"]);
  checkChart(blank,original,true);
  const pending=chartLibrary([blank]);
  expect(()=>checkChart(blank,pending,true)).toThrow();
  expect(()=>checkChart(blank,original)).toThrow();
  expect(()=>checkChart(newBrand("HD",[]),original,true)).toThrow();
  expect(()=>checkChart(newBrand("New maker",["HĐ"]),original,true)).toThrow();
  expect(resolveChart({name:"Áo VS – Player"},pending)?.rows).toHaveLength(0);
  const ready:SizeChart={...blank,rows:[["M","160–170","55–65"],["L","170–180","65–75"]]};
  checkChart(ready,pending);
  const all=chartLibrary([ready]);
  for(const title of ["Áo VIỆT SPORT","Jersey · Viet-Sport","VS 26/27 Fan","Áo vs"]) {
    expect(chartForSave({name:title},all,"auto").sizeChartId).toBe(ready.id);
  }
  expect(resolveChart({name:"Áo sân nhà",nameEn:"VS home"},all)?.id).toBe(ready.id);
  expect(legacyChart({name:"Áo VS"},all)?.rows).toHaveLength(2);
  expect(resolveChart({name:"Áo VSPORT"},all)).toBeUndefined();
  expect(resolveChart({name:"Việt",nameEn:"Sport"},all)).toBeUndefined();
  expect(()=>chartForSave({name:"Áo HD và VS"},all,"auto")).toThrow();
  expect(()=>chartForSave({name:"Áo VS"},all,"hd")).toThrow();
  expect(resolveChart({name:"Áo CG"},all)?.rows).toHaveLength(0);
});

it("distinguishes longer brand names and limits automatic sizing to apparel",()=>{
  const hdPro=newBrand("HD Pro",[]);
  const charts=chartLibrary([hdPro]);
  expect(chartForSave({name:"Áo HD-Pro Player"},charts).sizeChartId).toBe(hdPro.id);
  expect(chartForSave({name:"Áo HD Player"},charts).sizeChartId).toBe("hd");
  expect(resolveChart({name:"Áo HD-Pro và HD"},charts)).toBeUndefined();
  const item={categorySlug:"trang-phuc-ao-tre-em",slug:"ao-hd",type:"physical"};
  expect(isApparel(item)).toBe(true);
  expect(isApparel({...item,type:"digital"})).toBe(false);
  expect(isApparel({...item,categorySlug:"patch-tay"})).toBe(false);
  expect(isApparel({...item,categorySlug:"si"})).toBe(false);
});

it("assigns the supplied AMAC chart to matching titles and respects later edits",()=>{
  const charts=chartLibrary();
  const chart=resolveChart({name:"Áo Amac đá bóng Fan"},charts)!;
  expect(chart.id).toBe("brand-amac");
  checkChart(chart,charts);
  expect(chart.rows).toHaveLength(10);
  expect(chart.rows[0][1]).toBe("<15 tuổi");
  expect(chart.rows[6][4]).toBe("76.5");
  expect(chart.rows[8][4]).toBe("78.5");
  expect(chart.rows[9][2]).toBe("96–100");
  expect(chart.rows[9][4]).toBe("79.5");
  expect(resolveChart({name:"SAMAC"},charts)).toBeUndefined();
  const edited={...chart,note:"Đã cập nhật"};
  expect(resolveChart({name:"Áo AMAC"},chartLibrary([edited]))?.note).toBe(edited.note);
  expect(chartLibrary([edited]).filter(c=>c.label==="AMAC")).toHaveLength(1);
});
