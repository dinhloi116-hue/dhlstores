import { eq, inArray, or } from "drizzle-orm";
import { z } from "zod";
import { categories, products, productVariants, siteSettings } from "../drizzle/schema";
import { getDb, withCatalogSkuRegistry } from "./db";
import { driveItemId } from "./drive-listing";
import { fileDownloadUrl } from "../shared/digital-payment";
import { artKey, type ArtSet } from "./art-sets";
import { DESIGN_VND, DESIGN_CENTS, printSet } from "../shared/art-pricing";
import { guideFor } from "./product-guide";

export const printInput = z.object({links:z.array(z.string().trim().max(300)).length(7)});
const slug="los-gardelitos-vol-01-6-hinh-tram-png-ao-toi-mau";
const name="Los Gardelitos Vol. 01 – 6 hình tram PNG in áo tối màu";
const nameEn="Los Gardelitos Vol. 01 – 6 halftone PNG designs for dark shirts";
const designs=["Rock Sudaka","Bajo Flores","Tango","Gardeliando","Buenos Aires","30 Años"];
const photos=Array.from({length:9},(_,i)=>"/previews/lg_0"+(i+1)+"_vol01.webp");

// Check the ordered private manifest without distributing customer files in the source tree.
export async function publishPrintSet({links}:z.infer<typeof printInput>) {
  const urls=links.map(link=>fileDownloadUrl(link) || "");
  const ids=urls.map(url=>driveItemId(url,"file"));
  if(ids.some(id=>!id) || new Set(ids).size!==urls.length)
    throw Error("Kiểm tra tệp gốc và sáu liên kết tải riêng.");
  const db=await getDb();
  if(!db) throw Error("Chưa kết nối dữ liệu.");
  const sku=printSet;
  const codes=designs.map((_,i)=>sku+"-0"+(i+1));
  const copy=guideFor({slug,name,nameEn,type:"digital",description:""});
  if(Math.min(copy.description.length,copy.descriptionEn.length)<3000) throw Error("Thiếu mô tả chi tiết.");
  return withCatalogSkuRegistry(db,async(tx,registry)=>{
    // Never attach a file already sold under another product.
    const downloads=await tx.select({file:products.fileUrl}).from(products);
    if(downloads.some(row=>row.file && ids.includes(driveItemId(row.file,"file"))))
      throw Error("Tệp đã có trong danh mục.");
    const used=new Set(Object.values(registry));
    const dupe=await tx.select({id:products.id}).from(products).where(or(
      eq(products.slug,slug),eq(products.name,name),eq(products.nameEn,nameEn))).limit(1);
    const children=await tx.select({id:productVariants.id}).from(productVariants)
      .where(inArray(productVariants.sku,[sku,...codes])).limit(1);
    if (dupe.length || children.length || [sku,...codes].some(code=>used.has(code))) throw Error("Bộ hình hoặc SKU đã tồn tại.");
    const [cat]=await tx.select().from(categories).where(eq(categories.slug,"file-in-ao-dtf")).limit(1);
    if(!cat?.isActive || cat.type!=="digital") throw Error("Kiểm tra danh mục File In Áo.");
    const inserted=await tx.insert(products).values({
      name,nameEn,slug,...copy,price:String(DESIGN_VND),priceUsd:(DESIGN_CENTS/100).toFixed(2),
      type:"digital",categoryId:cat.id,image:photos[0],gallery:JSON.stringify(photos),fileUrl:urls[0],
      stock:9999, isActive:true, specs:"PNG nền trong suốt · 4.206 px chiều cao · 300 ppi · tram 30 lpi. Mỗi hình đã chọn có một liên kết tải riêng.",
      specsEn:"Transparent PNG · 4,206 px tall · 300 ppi · 30 lpi halftones. One download per selected design."
    });
    const productId=Number(inserted[0].insertId);
    if(!productId) throw Error("Chưa tạo được mã sản phẩm.");
    registry[String(productId)]=sku;
    await tx.insert(productVariants).values(designs.map((attributes,i)=>({
      productId,attributes,sku:codes[i],image:photos[i+2],sortOrder:i,stock:0,isActive:true,priceAdjustment:"0"
    })));
    const rows=await tx.select().from(productVariants).where(eq(productVariants.productId,productId));
    const set:ArtSet={sku,count:designs.length,files:{}};
    for (const [i,code] of codes.entries()) {
      const match=rows.find(row=>row.sku===code && row.image===photos[i+2]);
      if(!match) throw Error("Tệp chưa khớp "+code);
      set.files[String(match.id)]={name:designs[i],sku:code,url:urls[i+1]};
    }
    await tx.insert(siteSettings).values({settingKey:artKey(productId),settingValue:JSON.stringify(set)});
    return {slug,count:set.count};
  });
}
