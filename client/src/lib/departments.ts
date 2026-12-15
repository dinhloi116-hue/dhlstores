export const departments = [
  { key: "football", vi: "Áo bóng đá", en: "Football kits", href: "/products?department=football" },
  { key: "fonts", vi: "Font số bóng đá", en: "Football fonts", href: "/products?department=fonts", id: 1 },
  { key: "nameset", vi: "Nameset", en: "Namesets", href: "/products?department=nameset", id: 30013 },
  { key: "patch", vi: "Patch tay", en: "Patches", href: "/products?department=patch", id: 30012 },
  { key: "print", vi: "Áo in hình", en: "Printed tees", href: "/products?department=print", id: 11070079 },
  { key: "digital", vi: "File thiết kế", en: "Design files", href: "/products?type=digital" },
  { key: "sale", vi: "Thanh lý", en: "Sale", href: "/product/thanh-ly" },
];
export const kitCategories = new Set(["quan-ao-bong-da", "quan-ao-bong-da-hd", "ao-player-clb", "ao-player-doi-tuyen-quoc-gia", "player-dai-tay-retro"]);
export function isKit(p: { type: string; categorySlug?: string | null; slug: string }) {
  // Legacy clipart listing was assigned to the club jersey category.
  return p.type === "physical" && kitCategories.has(p.categorySlug ?? "") && p.slug !== "kho-clipart-cau-thu-bong-da-huy-hieu-2d";
}
