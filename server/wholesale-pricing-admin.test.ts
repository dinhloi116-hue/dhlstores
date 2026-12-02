import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const products = readFileSync(new URL("../client/src/pages/Products.tsx", import.meta.url), "utf8");
const app = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
const adminPage = readFileSync(new URL("../client/src/pages/WholesalePricingAdmin.tsx", import.meta.url), "utf8");
const server = readFileSync(new URL("./_core/index.ts", import.meta.url), "utf8");

describe("wholesale pricing separation", () => {
  it("does not render wholesale badges or labels in catalog cards and quick view", () => {
    expect(products).not.toContain('"Giá Sỉ"');
    expect(products).not.toContain('"Giá sỉ từ"');
    expect(products).not.toContain('"Wholesale from"');
  });

  it("registers a dedicated admin route and owner-gated tier editor", () => {
    expect(app).toContain('path={"/admin/wholesale"} component={WholesalePricingAdmin}');
    expect(adminPage).toContain('user?.role === "owner"');
    expect(adminPage).toContain("trpc.catalogAdmin.productWholesaleTiers.useQuery");
    expect(adminPage).toContain("trpc.catalogAdmin.replaceProductWholesaleTiers.useMutation");
    expect(adminPage).toContain("Bạn không có quyền truy cập");
    expect(adminPage).toContain("const addTier");
    expect(adminPage).toContain("const removeTier");
    expect(adminPage).toContain("Tạo mốc đầu tiên");
    expect(adminPage).toContain("Xóa mốc");
  });

  it("redirects both legacy wholesale URL forms with HTTP 301", () => {
    expect(server).toContain("app.get(/^\\/wholesale\\/?$/");
    expect(server).toContain('res.redirect(301, "/products")');
  });
});
