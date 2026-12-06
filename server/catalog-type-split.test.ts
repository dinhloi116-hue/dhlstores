import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const home = readFileSync(new URL("../client/src/pages/Home.tsx", import.meta.url), "utf8");
const products = readFileSync(new URL("../client/src/pages/Products.tsx", import.meta.url), "utf8");

describe("catalog type split", () => {
  it("gives customers clear digital and physical entry points", () => {
    expect(home).toContain("/products?type=digital");
    expect(home).toContain("/products?type=physical");
    expect(home).toContain("Tài nguyên số");
    expect(home).toContain("Hàng vật lý");
    expect(home).toContain("Chọn sản phẩm, vào chi tiết để chọn SKU và số lượng.");
    expect(home).toContain("Vào kho tài nguyên số");
  });

  it("applies the type query to the real catalog request", () => {
    expect(products).toContain("const isDigitalCatalog = initialType === \"digital\"");
    expect(products).toContain("type: isTypeScoped ? (isPhysicalCatalog ? \"physical\" : \"digital\") : undefined");
    expect(products).toContain("product.type === (isPhysicalCatalog ? \"physical\" : \"digital\")");
    expect(products).toContain('loading={index < 4 ? "eager" : "lazy"}');
    expect(products).toContain('decoding="async"');
    expect(products).toContain("setDebouncedSearchQuery(searchQuery.trim())");
    expect(products).toContain("search: debouncedSearchQuery || undefined");
  });

  it("keeps wholesale products out of retail surfaces and removes the public wholesale route", () => {
    expect(home).toContain("const retailProducts = allProducts.filter(");
    expect(home).toContain('product => product.categorySlug !== "si"');
    expect(products).toContain('if (wholesaleOnly) return product.categorySlug === "si"');
    expect(products).toContain('if (product.categorySlug === "si") return false');
    expect(home).not.toContain('href="/wholesale"');
    expect(readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8")).not.toContain('path={"/wholesale"}');
    expect(readFileSync(new URL("../client/src/components/StoreLayout.tsx", import.meta.url), "utf8")).not.toContain("Wholesale");
  });
});
