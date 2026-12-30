import { describe, expect, it } from "vitest";
import { departments, volleyballSlug } from "../shared/departments";
import { catalogPaths, catalogSeo } from "../shared/catalog-seo";
import { buildPreviews } from "./home-previews";

describe("volleyball storefront", () => {
  it("publishes an independent bilingual department and canonical path", () => {
    expect(departments.find(d=>d.key==="volleyball")).toEqual({key:"volleyball",vi:"Áo bóng chuyền",en:"Volleyball Apparel",href:"/products?department=volleyball"});
    expect(catalogSeo("?department=volleyball").title).toBe("Áo bóng chuyền | DHL Stores");
    expect(catalogSeo("?department=volleyball",true).title).toBe("Volleyball Apparel | DHL Stores");
    expect(catalogSeo("?department=volleyball").canonical).toBe("https://dhlstores.com/products/?department=volleyball");
    expect(catalogPaths).toContain("/products/?department=volleyball");
    expect(departments.find(d=>d.key==="football")?.href).toBe("/products?department=football");
  });
  it("uses the existing physical volleyball category and keeps football and patch previews separate", () => {
    const flux={image:"/flux.jpg",gallery:[],type:"physical" as const,isActive:true,price:"180000",name:"AMAC FLUX",sku:"DHL-FLUX",slug:"amac-flux-bo-bong-chuyen",id:101,categoryId:99,categorySlug:volleyballSlug};
    const another={...flux,id:102,sku:"OTHER-VOLLEY",slug:"another",image:"/another.jpg",name:"Other volleyball apparel"};
    const football={...flux,id:103,sku:"FOOTBALL",slug:"football",name:"Football",categoryId:11,categorySlug:"quan-ao-bong-da",image:"/football.jpg"};
    const patch={...flux,id:104,sku:"PATCH",slug:"patch",name:"Patch",categorySlug:"patch-tay",categoryId:30012,image:"/patch.jpg"};
    const data=buildPreviews([flux,another,football,patch],[],[]);
    expect(data.groups.volleyball?.map(x=>x.name)).toEqual(["AMAC FLUX","Other volleyball apparel"]);
    expect(data.groups.football?.map(x=>x.name)).toEqual(["Football"]);
    expect(data.groups.patch?.map(x=>x.name)).toEqual(["Patch"]);
    expect(data.groups.volleyball?.[0].price).toBe("180000");
    expect(data.latest?.some(x=>x.sku==="DHL-FLUX"&&x.slug==="amac-flux-bo-bong-chuyen")).toBe(true);
  });
});