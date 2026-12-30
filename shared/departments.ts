export const trainingSlug = "bo-tap-dai-tay";
export const jacketSlug = "ao-khoac-gio";
export const volleyballSlug = "quan-ao-bong-chuyen";
export const amacFootballSlug = "quan-ao-bong-da-amac";
export const amacFootballHref = "/products?department=football&category=" + amacFootballSlug;
export type Department = "football" | "volleyball" | "training" | "jackets" | "fonts" | "nameset" | "patch" | "print" | "digital" | "sale";
export const departments: Array<{ key: Department; vi: string; en: string; href: string; id?: number }> = [
  { key: "football", vi: "Áo bóng đá", en: "Football kits", href: "/products?department=football" },
  { key: "volleyball", vi: "Áo bóng chuyền", en: "Volleyball Apparel", href: "/products?department=volleyball" },
  { key: "training", vi: "Bộ tập dài tay", en: "Training sets", href: "/products?department=training" },
  { key: "jackets", vi: "Áo khoác gió", en: "Windbreakers", href: "/products?department=jackets" },
  { key: "fonts", vi: "Font số bóng đá", en: "Football fonts", href: "/products?department=fonts", id: 1 },
  { key: "nameset", vi: "Nameset", en: "Namesets", href: "/products?department=nameset", id: 30013 },
  { key: "patch", vi: "Patch tay", en: "Patches", href: "/products?department=patch", id: 30012 },
  { key: "print", vi: "Áo in hình", en: "Printed tees", href: "/products?department=print", id: 11070079 },
  { key: "digital", vi: "File thiết kế", en: "Design files", href: "/products?type=digital" },
  { key: "sale", vi: "Thanh lý", en: "Sale", href: "/product/thanh-ly" },
];
