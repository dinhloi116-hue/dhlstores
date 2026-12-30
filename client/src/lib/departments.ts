export { departments, navigationDepartments, jacketSlug, trainingSlug, volleyballSlug, amacFootballSlug, amacFootballHref, designCategories, designCategoryHref, isDesignCategory, isDesignApparel } from "../../../shared/departments";
export { isApparel, isKit, kitCategories } from "../../../shared/size-charts";
import type { Item } from "../../../shared/size-charts";

// Older clearance listings describe the printing in the title, not the variant fields.
export function soldPrinted(product: Item & {name: string}) {
  return product.categoryId === 11070079 || product.categorySlug === "shop-ao-in" ||
    /(?:in sẵn|in tên số|đã in)/i.test(product.name) ||
    (product.categorySlug === "do-thanh-ly" && /-\d{1,2}(?:-co-patch)?$/.test(product.slug));
}
