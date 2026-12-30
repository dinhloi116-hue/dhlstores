export const trainingSlug = "bo-tap-dai-tay";
export const jacketSlug = "ao-khoac-gio";
export const volleyballSlug = "quan-ao-bong-chuyen";
export const basketballSlug = "quan-ao-bong-ro";
export const amacFootballSlug = "quan-ao-bong-da-amac";
export const amacFootballHref = "/products?department=football&category=" + amacFootballSlug;
export const designCategories = [
  {slug:amacFootballSlug,vi:"Áo bóng đá AMAC thiết kế",en:"AMAC custom football apparel"},
  {slug:basketballSlug,vi:"Áo bóng rổ",en:"Basketball Apparel"},
  {slug:volleyballSlug,vi:"Áo bóng chuyền",en:"Volleyball Apparel"},
] as const;
export const isDesignCategory=(slug?:string|null)=>designCategories.some(category=>category.slug===slug);
export const isDesignApparel=(p:{type:string;categorySlug?:string|null})=>p.type==="physical" && isDesignCategory(p.categorySlug);
export const designCategoryHref=(slug?:string|null)=>"/products?department=design"+(isDesignCategory(slug)?"&category="+slug:"");
export type Department = "football" | "design" | "volleyball" | "training" | "jackets" | "fonts" | "nameset" | "patch" | "print" | "digital" | "sale";
export const departments: Array<{ key: Department; vi: string; en: string; href: string; id?: number }> = [
  { key: "football", vi: "Áo bóng đá", en: "Football kits", href: "/products?department=football" },
  { key: "design", vi: "Quần áo thiết kế", en: "Custom Teamwear", href: "/products?department=design" },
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

// Keep the old volleyball route available, but present the design parent in the shop navigation.
export const navigationDepartments=departments.filter(d=>d.key!=="volleyball");
