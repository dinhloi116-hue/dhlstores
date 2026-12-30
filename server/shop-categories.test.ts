import { expect, it } from "vitest";
import { categoryHref,categoryLinks,publicDepartments,type ShopCategory } from "../shared/shop-categories";

const item=(id:number,slug:string,type:ShopCategory["type"]="physical"):ShopCategory=>({id,slug,name:slug,type});
it("keeps new and empty public categories visible and honours admin visibility",()=>{
  const many=Array.from({length:56},(_,i)=>item(500+i,"new-"+i));
  const list=[...many,item(81,"player-dai-tay-retro","all"),item(82,"si"),
    {...item(83,"ao-khoac-gio"),isActive:false},item(84,"brand-kit")];
  expect(categoryLinks(list,"physical",true).length).toBe(58);
  expect(categoryLinks(list,"physical",true).at(-1)?.slug).toBe("brand-kit");
  expect(publicDepartments(list).some(d=>d.key==="jackets")).toBe(false);
  expect(publicDepartments([item(83,"ao-khoac-gio")]).some(d=>d.key==="jackets")).toBe(true);
});
it("keeps each design category accessible from the parent and the direct links",()=>{
  const teams=[item(24,"quan-ao-bong-da-amac"),item(25,"quan-ao-bong-chuyen"),item(26,"quan-ao-bong-ro")];
  const list=[...teams,item(21,"bo-tap-dai-tay"),item(22,"ao-khoac-gio")];
  expect(categoryLinks(list,"physical",true).length).toBe(3);
  expect(publicDepartments(list).some(d=>d.key==="design")).toBe(true);
  expect(categoryHref(teams[1])).toBe("/products?department=design&category=quan-ao-bong-chuyen");
  expect(categoryHref(item(31,"tennis"))).toBe("/products?type=physical&categoryId=31");
  expect(categoryHref(item(34,"other","all"))).toBe("/products?categoryId=34");
});
it("links digital categories by actual ID even if they are outside the two main collections",()=>{
  const files=[item(1,"font-chu-the-thao","digital"),item(89,"clipart","digital"),item(90,"vector","digital")];
  expect(categoryLinks(files,"digital",true).length).toBe(3);
  expect(categoryHref(files[1])).toBe("/products?type=digital&categoryId=89");
  expect(categoryLinks(files,"physical").length).toBe(0);
});
