import { colourFile } from "../shared/file-editions";
import { inArray } from "drizzle-orm";
import { siteSettings } from "../drizzle/schema";
import type { getDb } from "./db";
import { fileDownloadUrl } from "../shared/digital-payment";
import { DESIGN_CENTS, DESIGN_VND } from "../shared/art-pricing";

export type ArtSet = {
  sku:string;
  count:number;
  files:Record<string,{sku:string; name:string; url:string; zipUrl?:string}>;
};
export const artKey = (id:number) => "private-art:"+id;

// Read only the requested parents. Asset URLs never appear on product or variant objects.
export async function artSets(conn:Awaited<ReturnType<typeof getDb>>, ids:number[]) {
  const sets = new Map<number, ArtSet>();
  const keys = [...new Set(ids)].map(artKey);
  if (!conn || !keys.length) return sets;
  const rows = await conn.select().from(siteSettings).where(inArray(siteSettings.settingKey,keys));
  for (const row of rows) {
    const set:ArtSet = JSON.parse(row.settingValue);
    if (!Number.isInteger(set.count) || set.count<1 || Object.keys(set.files).length!==set.count)
      throw new Error("Danh sách hình chưa hoàn chỉnh.");
    sets.set(Number(row.settingKey.slice("private-art:".length)),set);
  }
  return sets;
}
export function validateDesign(set:ArtSet|undefined, product:{sku?:string; price:string; priceUsd?:string}, item:{variantId?:number|null;quantity:number;attributes?:string|null}, variants:{id:number;sku?:string|null;priceAdjustment?:string|number}[]) {
  if (!set) {
    if(item.variantId) throw new Error("Hình đã chọn không thuộc sản phẩm này.");
    return;
  }
  if (set.sku!==product.sku || Number(product.price)!==(colourFile(set.sku)?65000:DESIGN_VND) || Number(product.priceUsd)!==(colourFile(set.sku)?3.99:DESIGN_CENTS/100))
    throw new Error("Giá hoặc SKU vừa thay đổi. Hãy tải lại sản phẩm.");
  if (item.attributes || item.quantity!==1) throw new Error("Mỗi hình chỉ cần chọn một lần.");
  const variant=variants.find(v=>v.id===item.variantId);
  const asset=set.files[String(item.variantId)];
  if (!variant || !asset || asset.sku!==variant.sku || !fileDownloadUrl(asset.url) || Number(variant.priceAdjustment)!==0)
    throw new Error("Hãy chọn hình hợp lệ trong sản phẩm trước khi thanh toán.");
  return asset;
}
