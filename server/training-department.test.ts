import { expect, it } from "vitest";
import { buildPreviews } from "./home-previews";
import { catalogSeo, catalogPaths } from "../shared/catalog-seo";
import { departments, trainingSlug } from "../shared/departments";
import { isApparel, isKit } from "../shared/size-charts";
import { filterTeams } from "../client/src/lib/teamFilters";

const training = {
  id: 101, categoryId: 59, categorySlug: trainingSlug, type: "physical" as const,
  name: "Bộ tập Real Madrid dài tay 2024/25, 2025/26, 2026/27",
  slug: "bo-tap-real-madrid", image: "/real.jpg", price: "479000", sku: "EXAMPLE-A",
  orderOnly: true, isActive: true, gallery: [],
};
const barca = {...training, id:102, name:"Bộ tập Barcelona 2026/27", slug:"bo-tap-barcelona", image:"/barca.jpg",sku:"EXAMPLE-B"};
const jersey = {...training, id:103, categoryId:11, categorySlug:"quan-ao-bong-da", name:"Áo Real Madrid dài tay", slug:"ao-real", image:"/kit.jpg",sku:"EXAMPLE-C"};

it("keeps training sets eligible for apparel sizing without putting them in jerseys", () => {
  expect(isApparel(training)).toBe(true);
  expect(isKit(training)).toBe(false);
  expect(isApparel({...training,type:"digital"})).toBe(false);
  expect(isKit(jersey)).toBe(true);
  const {groups} = buildPreviews([training, barca, jersey,
    {...training, id:104, image:"/hidden.jpg", isActive:false},
    {...training, id:105, image:"/wholesale.jpg", categorySlug:"si"}], [], []);
  expect(groups.training?.map(p => p.name)).toEqual([training.name, barca.name]);
  expect(groups.football?.map(p => p.name)).toEqual([jersey.name]);
});

it("links the training menu to its own localized catalog", () => {
  const section = departments.find(d => d.key === "training")!;
  expect(section.vi).toBe("Bộ tập dài tay");
  const query = section.href.split("?")[1];
  expect(catalogSeo(query).title).toContain(section.vi);
  expect(catalogSeo(query, true).title).toContain("training sets");
  expect(catalogPaths).toContain("/products/?" + query);
});

it("returns each set once for every season offered by that club", () => {
  const sets = [training,barca];
  expect(filterTeams(sets, "", "").seasons).toEqual(["2026/27","2025/26","2024/25"]);
  expect(filterTeams(sets, "", "2024/25").items).toEqual([training]);
  expect(filterTeams(sets, "", "2026/27").items).toEqual(sets);
  expect(filterTeams(sets, "83", "").items).toEqual([barca]);
  expect(filterTeams(sets, "86", "2025/26").items).toEqual([training]);
});
