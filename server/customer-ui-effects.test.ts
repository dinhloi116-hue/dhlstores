import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("customer UI effects", () => {
  it("provides motion that respects reduced-motion preferences plus accessible navigation controls", () => {
    const css = readFileSync(new URL("../client/src/index.css", import.meta.url), "utf8");
    const layout = readFileSync(new URL("../client/src/components/StoreLayout.tsx", import.meta.url), "utf8");

    expect(css).toContain("prefers-reduced-motion: no-preference");
    expect(css).toContain("dhl-page-enter");
    expect(layout).toContain("pageProgress");
    expect(layout).toContain("scrollProgress");
    expect(layout).toContain("Quay lên đầu trang");
    expect(layout).toContain("getComparedProductIds");
  });

  it("keeps catalog browsing in place with Quick View and exposes SKU inventory on product detail", () => {
    const products = readFileSync(new URL("../client/src/pages/Products.tsx", import.meta.url), "utf8");
    const detail = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");
    const contactHub = readFileSync(new URL("../client/src/components/CustomerContactHub.tsx", import.meta.url), "utf8");

    expect(products).toContain("quickViewProduct");
    expect(products).toContain("Xem chi tiết & chọn SKU");
    expect(detail).toContain("availableSizes");
    expect(detail).not.toContain("Chọn Size nhanh");
    expect(detail).toContain('id="sku-inventory-panel"');
    expect(detail).toContain("Tất cả SKU đều sẵn sàng để đặt hàng");
    expect(detail).not.toContain("allPhysicalSkusOutOfStock");
    expect(detail).not.toContain("canRequestRestock");
    expect(contactHub).toContain("supportMenuOpen");
    expect(contactHub).toContain("Nhắn cửa hàng");
    expect(contactHub).toContain("Gửi góp ý");
  });
});
