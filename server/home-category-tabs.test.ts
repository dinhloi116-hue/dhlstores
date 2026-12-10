import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const homeSource = readFileSync(new URL("../client/src/pages/Home.tsx", import.meta.url), "utf8");
const storeLayoutSource = readFileSync(
  new URL("../client/src/components/StoreLayout.tsx", import.meta.url),
  "utf8"
);

describe("homepage category tabs", () => {
  it("keeps the search and category data available inside the blue hero", () => {
    expect(homeSource).toContain("CATEGORY_RAIL_FALLBACKS");
    expect(homeSource).toContain("const categoryRail = CATEGORY_RAIL_FALLBACKS.map");
    expect(homeSource).toContain('href={`/products?search=${encodeURIComponent(searchTerm)}`}');
    expect(homeSource).toContain('aria-label="Xóa tìm kiếm"');
    expect(homeSource).toContain('const [selectedCategoryKey, setSelectedCategoryKey] = useState("all")');
    expect(homeSource).toContain('href="/products?type=digital"');
    expect(homeSource).not.toContain('className="border-b border-slate-200 bg-white shadow-sm"');
  });

  it("cycles product gallery images on hover without a Quick view button", () => {
    expect(homeSource).toContain("productImages(product)");
    expect(homeSource).toContain("setHoverPreview({ productId: product.id, index: 0 })");
    expect(homeSource).toContain("onMouseLeave={() => setHoverPreview(null)}");
    expect(homeSource).toContain("setInterval");
    expect(homeSource).not.toContain("Xem nhanh");
    expect(homeSource).not.toContain("Quick view");
  });

  it("starts navigation from three major departments before subcategories", () => {
    expect(homeSource).toContain("const majorCategoryCards = [");
    expect(homeSource).toContain('key: "football"');
    expect(homeSource).toContain('key: "digital"');
    expect(homeSource).toContain('key: "printed"');
    expect(homeSource).toContain("Quần áo bóng đá");
    expect(homeSource).toContain("File & tài nguyên số");
    expect(homeSource).toContain("Áo thun in hình");
    expect(homeSource).toContain('id="home-major-departments"');
    expect(homeSource).toContain("group.children.slice(0, 5).map");
    expect(homeSource).toContain('href: "/products?type=digital"');
    expect(homeSource).toContain(
      'href: "/products?type=physical&categoryId=11070079"'
    );
  });

  it("keeps desktop and mobile navigation grouped by major department", () => {
    expect(storeLayoutSource).toContain("const navGroups = [");
    expect(storeLayoutSource).toContain("aria-label={lang === 'vi' ? 'Điều hướng ngành hàng'");
    expect(storeLayoutSource).toContain("navGroups.map(group");
    expect(storeLayoutSource).toContain("Xem toàn bộ ngành hàng");
    expect(storeLayoutSource).toContain("group.children.map(child");
    expect(storeLayoutSource).toContain("group-hover/nav:pointer-events-auto");
    expect(storeLayoutSource).toContain("setMobileMenuOpen(false)");
  });

  it("renders a dedicated responsive visual banner for each major department", () => {
    expect(homeSource).toContain('id="home-department-banners"');
    expect(homeSource).toContain("dhl-banner-football_66fa7397.png");
    expect(homeSource).toContain("dhl-banner-digital_b7d528cb.png");
    expect(homeSource).toContain("dhl-banner-printed_7e36c1cb.png");
    expect(homeSource).toContain('loading="lazy"');
    expect(homeSource).toContain("group.bannerEyebrow");
    expect(homeSource).toContain("group.bannerCta");
    expect(homeSource).toContain("lg:grid-cols-3");
    expect(homeSource).toContain("sm:min-h-[220px]");
  });
});
