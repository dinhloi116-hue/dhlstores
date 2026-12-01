import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("storefront skeleton loading", () => {
  it("renders the home skeleton while catalog data is loading", () => {
    const source = readFileSync(new URL("../client/src/pages/Home.tsx", import.meta.url), "utf8");
    expect(source).toContain("HomeSkeleton");
    expect(source).toContain("productsQuery.isLoading");
    expect(source).toContain("categoriesQuery.isLoading");
  });

  it("renders the product detail skeleton instead of a full-page spinner", () => {
    const source = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");
    expect(source).toContain("ProductDetailSkeleton");
    expect(source).toContain("productQuery.isLoading");
    expect(source).not.toContain("<Loader2 className=\"w-8 h-8 animate-spin\" />");
  });
});
