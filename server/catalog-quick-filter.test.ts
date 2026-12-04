import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";
import path from "node:path";

const catalogPagePath = path.resolve(process.cwd(), "client/src/pages/Products.tsx");

describe("catalog quick filters", () => {
  it("keeps quick filters for product type without storefront stock gating", async () => {
    const source = await readFile(catalogPagePath, "utf8");

    expect(source).toContain('const [catalogQuickFilter, setCatalogQuickFilter]');
    expect(source).toContain('product.type === "digital"');
    expect(source).toContain('product.type === "physical"');
    expect(source).toContain('Tài nguyên số');
    expect(source).toContain('Hàng vật lý');
    expect(source).not.toContain('Có thể mua ngay');
    expect(source).not.toContain('Number(product.stock) > 0');
    expect(source).toContain('products.length');
    expect(source).toContain('Xóa bộ lọc');
    expect(source).toContain('const clearCatalogFilters = () =>');
  });
});
