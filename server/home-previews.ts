import { publicRetailProductCopy } from "../shared/retail-copy";
import { collectionFor } from "../shared/digital-collections";
import { catalogPriceRange } from "../shared/catalog-sku";
import { departments, jacketSlug, trainingSlug, volleyballSlug, isDesignApparel, type Department } from "../shared/departments";
import { isKit } from "../shared/size-charts";
import type { ProductType } from "./db";

type Listing = Pick<ProductType, "id" | "sku" | "name" | "nameEn" | "type" | "slug" | "image" | "gallery" |
  "price" | "priceUsd" | "categorySlug" | "categoryId" | "isActive">;
type Option = { productId: number; size?: string | null; stock: number; priceAdjustment: string; isActive: boolean };
type Score = { productId: number; rating: number; count: number };

export type Preview = Pick<Listing, "name" | "nameEn" | "image" | "type" | "price" | "priceUsd"> & {
  gallery: string[];
  retailPriceRange?: { min: number; max: number };
  reviews?: { rating: number; count: number };
};
export type HomePreviews = {
  latest?: (Preview & Pick<Listing, "id" | "slug" | "sku">)[];
  groups: Partial<Record<Department, Preview[]>>;
  clearance: { count: number; min?: number };
};

function departmentFor(p: Listing) {
  if (p.isActive === false || p.categorySlug === "si") return;
  if (p.categorySlug === "do-thanh-ly") return "sale";
  if (p.type === "physical" && p.categorySlug === trainingSlug) return "training";
  if (p.type === "physical" && p.categorySlug === jacketSlug) return "jackets";
  if (p.type === "physical" && p.categorySlug === volleyballSlug) return "volleyball";
  if (isDesignApparel(p)) return "design";
  if (isKit(p)) return "football";
  if (p.type === "digital") {
    const collection = collectionFor(p);
    if (collection === "fonts-patches") return "fonts";
    if (collection === "shirt-art") return "digital";
    return "unclassified";
  }
  return departments.find(d => d.id === p.categoryId && d.key !== "fonts")?.key;
}

// Keep variant inventories, customer information, download URLs and supplier costs off the home feed.
export function buildPreviews(list: Listing[], options: Option[], scores: Score[]): HomePreviews {
  const byId = new Map<number, Option[]>();
  for (const option of options) {
    if (!option.isActive) continue;
    if (!byId.has(option.productId)) byId.set(option.productId, []);
    byId.get(option.productId)!.push(option);
  }
  const ratings = new Map(scores.map(r => [r.productId, r]));
  const latest: NonNullable<HomePreviews["latest"]> = [];
  const groups: HomePreviews["groups"] = {};
  const clearance: HomePreviews["clearance"] = {count: 0};
  for (const p of list) {
    const key = departmentFor(p);
    if (!key) continue;
    const rows = byId.get(p.id) || [];
    const available = key === "sale" ? rows.filter(v => v.stock > 0 && v.size?.trim()) : rows;
    const retailPriceRange = p.type === "physical" ? catalogPriceRange(p.price, available) : undefined;
    if (key === "sale") {
      if (!available.length) continue;
      clearance.count++;
      const price = retailPriceRange?.min ?? Number(p.price);
      if (price > 0 && Number.isFinite(price)) clearance.min = Math.min(clearance.min ?? Infinity, price);
    }
    const group = key==="unclassified" ? [] : groups[key] ??= [];
    if (group.length >= (key === "sale" ? 24 : 10)) continue;
    const valid = (src: string) => /^(?:https?:\/\/|\/(?!\/))/i.test(src);
    const photos = [...new Set([p.image, ...(p.gallery || [])].filter(valid))];
    if (!photos.length || group.some(item => item.image === photos[0])) continue;
    const review = ratings.get(p.id);
    const display=publicRetailProductCopy(p);
    const preview: Preview = {
      name: display.name, nameEn: display.nameEn, type: p.type, price: p.price, priceUsd: p.priceUsd,
      image: photos[0], gallery: photos.slice(1,4), retailPriceRange,
      reviews: review?.count ? {rating: Number(review.rating), count: Number(review.count)} : undefined,
    };
    group.push(preview);
    // Legacy volleyball route remains usable; the storefront parent groups all three sports.
    if (key==="volleyball") {
      const design=groups.design ??= [];
      if(design.length<10 && !design.some(item=>item.image===preview.image)) design.push(preview);
    }
    // Rows are already ordered newest first. Only project public product fields.
    if (key !== "sale" && latest.length < 4 && p.slug && Number(p.price)>0)
      latest.push({...preview, id:p.id, slug:p.slug, sku:p.sku});
  }
  return {groups, clearance, latest};
}
