import { expect, it } from "vitest";
import { digitalBrowseGroup, digitalBrowseGroups, selectedBrowseGroup, collectionFor, digitalKind } from "../shared/digital-collections";

it("merges namesets with fonts without changing product-level classification",()=>{
  const name={slug:"nameset-toluca",categoryId:3};
  expect(digitalKind(name)).toBe("names");
  expect(digitalBrowseGroup(name)).toBe("font");
  expect(collectionFor(name)).toBe("fonts-patches");
});
it("has exactly three clear groups and preserves patch and T-shirt artwork distinctions",()=>{
  expect(digitalBrowseGroups.map(g=>g.key)).toEqual(["font","patch","print"]);
  expect(digitalBrowseGroup({slug:"patch-euro",categoryId:5})).toBe("patch");
  expect(digitalBrowseGroup({slug:"font-epl",categoryId:1})).toBe("font");
  expect(digitalBrowseGroup({slug:"los-gardelitos-vol-01-6-hinh-tram-png-ao-toi-mau",categoryId:4})).toBe("print");
  expect(digitalBrowseGroup({slug:"unknown",categoryId:6})).toBe("other");
});
it("recognises group links and defaults unknown filters to all files",()=>{
  for (const group of digitalBrowseGroups)
    expect(selectedBrowseGroup(new URL(group.href,"https://dhlstores.com").searchParams)).toBe(group.key);
  expect(selectedBrowseGroup(new URLSearchParams("group=invalid"))).toBe("all");
});
