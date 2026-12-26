import { and,eq } from "drizzle-orm";
import { products } from "../drizzle/schema";
import { getDb,getProductBySlug } from "./db";
import type { FindListing } from "./product-preview";

// Both initial HTML and preview image should need only a single catalogue query.
// Keep fileUrl, supplierUrl, order information and payment status out of this projection.
export const findListing:FindListing=async slug=>{
  if(!slug || slug.length>255 || /[\/\\]/.test(slug)) return;
  const db=await getDb();
  if(!db) {
    const p=await getProductBySlug(slug);
    if(!p || p.isActive===false) return;
    return {slug:p.slug,name:p.name,nameEn:p.nameEn,descriptionEn:p.descriptionEn,price:p.price,description:p.description,image:p.image,gallery:p.gallery||[]};
  }
  const [record]=await db.select({
    slug:products.slug,name:products.name,price:products.price,
    nameEn:products.nameEn,descriptionEn:products.descriptionEn,
    description:products.description,image:products.image,gallery:products.gallery,
  }).from(products).where(and(eq(products.slug,slug),eq(products.isActive,true))).limit(1);
  if(!record) return;
  let gallery:string[]=[];
  try {
    const parsed:unknown=JSON.parse(record.gallery||"[]");
    if(Array.isArray(parsed)) gallery=parsed.filter((src):src is string=>typeof src==="string");
  } catch { /* The primary cover remains usable for old or malformed galleries. */ }
  return {...record,description:record.description??"",gallery};
};
