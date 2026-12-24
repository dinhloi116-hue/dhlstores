export const departments = [
  { key: "football", vi: "Áo bóng đá", en: "Football kits", href: "/products?department=football" },
  { key: "fonts", vi: "Font số bóng đá", en: "Football fonts", href: "/products?department=fonts", id: 1 },
  { key: "nameset", vi: "Nameset", en: "Namesets", href: "/products?department=nameset", id: 30013 },
  { key: "patch", vi: "Patch tay", en: "Patches", href: "/products?department=patch", id: 30012 },
  { key: "print", vi: "Áo in hình", en: "Printed tees", href: "/products?department=print", id: 11070079 },
  { key: "digital", vi: "File thiết kế", en: "Design files", href: "/products?type=digital" },
  { key: "sale", vi: "Thanh lý", en: "Sale", href: "/product/thanh-ly" },
];
export { isApparel, isKit, kitCategories } from "../../../shared/size-charts";
import type { Item } from "../../../shared/size-charts";

// Older clearance listings describe the printing in the title, not the variant fields.
export function soldPrinted(product: Item & {name: string}) {
  return product.categoryId === 11070079 || product.categorySlug === "shop-ao-in" ||
    /(?:in sẵn|in tên số|đã in)/i.test(product.name) ||
    (product.categorySlug === "do-thanh-ly" && /-\d{1,2}(?:-co-patch)?$/.test(product.slug));
}
