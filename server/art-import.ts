import { createHash, randomUUID } from "node:crypto";
import { and, eq, inArray, or } from "drizzle-orm";
import { z } from "zod";
import { products, productVariants, siteSettings } from "../drizzle/schema";
import { DESIGN_CENTS, DESIGN_VND } from "../shared/art-pricing";
import { fileDownloadUrl } from "../shared/digital-payment";
import { artKey, artSets, type ArtSet } from "./art-sets";
import { designThumbnail, splitArtwork } from "./art-pack";
import { getDb, getAdminProducts, withCatalogSkuRegistry } from "./db";
import { driveItemId, readPublic } from "./drive-listing";
import { designFiles, designPath } from "./design-files";
import { readDesignObject, storagePut } from "./storage";

const halloween="DHL-DIGITAL-HW-CUTE-20", copa="DHL-DIGI-COPA2024-CAMPEON-01";
export const artInput=z.object({
  productId:z.number().int().positive(), sku:z.string().max(64),
  expected:z.number().int().min(1).max(50),
  digest:z.string().regex(/^[a-f0-9]{64}$/).optional(),
  source:z.string().trim().max(24_000_000).optional()
});
type Asset={sku:string; name:string; image:string; url:string};
export function artKind(sku:string) {
  if(sku===halloween) return {mode:"links",count:20};
  if(sku===copa) return {mode:"single",count:1};

  return {mode:"zip",count:0};
}

export async function importDesigns(input:z.infer<typeof artInput>) {
  const {productId,sku,expected,source}=input;
  const db=await getDb();
  if(!db) throw Error("Chưa kết nối kho dữ liệu.");
  const p=(await getAdminProducts()).find(p=>p.id===productId && p.sku===sku);
  if(!p || !p.isActive || p.type!=="digital" || p.orderOnly || !p.fileUrl || !fileDownloadUrl(p.fileUrl) ||
    /(?:^|[- ])(?:font|nameset|ttf|otf)(?:[- ]|$)/i.test(p.slug+" "+p.name))
    throw Error("Kiểm tra SKU, loại sản phẩm và file tải gốc.");
  const kind=artKind(sku);
  if(kind.count && expected!==kind.count) throw Error("Số hình khác với danh mục đã kiểm tra.");
  const existing=(await artSets(db,[productId])).get(productId);
  if(existing) {
    if(existing.sku!==sku || existing.count!==expected) throw Error("Sản phẩm có bộ hình khác.");
    return {sku,count:existing.count};
  }
  if((await db.select({id:productVariants.id}).from(productVariants).where(eq(productVariants.productId,productId)).limit(1)).length)
    throw Error("Sản phẩm đã có biến thể. Giữ nguyên để tránh ghi đè.");
  const code=(n:number)=>sku+"-"+String(n).padStart(2,"0");
  let assets:Asset[]=[];
  if(kind.mode==="single") {
    assets=[{sku:sku+"-01", name:"Campeón 2024 · SVG, PNG, CDR", image:p.image, url:p.fileUrl}];
  } else if(kind.mode==="links") {
    const ids=new Set<string>();
    assets=(source||"").split(/\r?\n/).map((line,i)=>{
      const [name,url]=line.split("\t");
      const id=url && driveItemId(url,"file");
      if(!id || ids.has(id) || !name.startsWith("M"+String(i+1).padStart(2,"0")+" ") || name.length>110 || !p.gallery?.[i+1])
        throw Error("Kiểm tra mã hình, ảnh mẫu và link Drive ở dòng "+(i+1));
      ids.add(id);
      return {sku:code(i+1),name,url:"https://drive.google.com/file/d/"+id+"/view",image:p.gallery[i+1]};
    });
  } else {
    const digest=input.digest;
    let bytes:Buffer;
    if(source?.startsWith("UEs")) bytes=Buffer.from(source,"base64");
    else {
      const id=driveItemId(source || p.fileUrl,"file");
      if(!id) throw Error("Chọn file ZIP gốc hoặc điền link Drive của file.");
      try {
        bytes=(await readPublic("https://drive.usercontent.google.com/download?export=download&confirm=t&id="+id,
          18_000_000,/^application\/(?:zip|x-zip(?:-compressed)?|octet-stream)$/)).data;
      } catch { throw Error("Chưa đọc được ZIP từ Drive. Chọn ZIP gốc trên máy."); }
    }
    if(digest && createHash("sha256").update(bytes).digest("hex")!==digest)
      throw Error("ZIP khác bản đã đối chiếu. Chọn đúng file "+sku+".zip");
    const designs=splitArtwork(bytes);
    if(designs.length!==expected || designs.some((g,i)=>!g.name || g.index!==i+1))
      throw Error("Cần đúng "+expected+" hình đánh số từ 01.");
    const folder=randomUUID();
    let next=0;
    await Promise.all(Array.from({length:Math.min(2,expected)},async()=>{
      while(next<expected) {
        const i=next++, g=designs[i], child=code(g.index);
        const thumb=await designThumbnail(g.image);
        const [preview,download]=await Promise.all([
          storagePut("catalog/art-hd/"+child+".webp",thumb,"image/webp"),
          storagePut("digital-art/"+folder+"/"+child+".zip",Buffer.from(g.zip),"application/zip"),
        ]);
        assets[i]={sku:child,name:g.name,image:preview.url,url:download.url};
      }
    }));
  }
  if(assets.length!==expected) throw Error("Số hình và số link không khớp.");
  return withCatalogSkuRegistry(db,async(tx,registry)=>{
    const [row]=await tx.select().from(products).where(eq(products.id,productId)).for("update");
    if(!row?.isActive || row.type!=="digital" || registry[String(productId)]!==sku || row.slug!==p.slug ||
       Number(row.price)!==Number(p.price)) throw Error("Dữ liệu vừa đổi. Hãy tải lại.");
    const codes=assets.map(a=>a.sku);
    const conflict=await tx.select({id:productVariants.id}).from(productVariants)
      .where(or(eq(productVariants.productId,productId),inArray(productVariants.sku,codes))).limit(1);
    if(conflict.length || Object.values(registry).some(s=>codes.includes(s))) throw Error("Trùng SKU. Chưa cập nhật giá.");
    await tx.insert(productVariants).values(assets.map(({name,sku,image},sortOrder)=>({
      productId,sku,image,attributes:name,sortOrder,stock:0,isActive:true,priceAdjustment:"0"
    })));
    const rows=await tx.select().from(productVariants).where(eq(productVariants.productId,productId));
    const set:ArtSet={sku,count:expected,files:{}};
    for(const {name,sku,url} of assets) {
      const variant=rows.find(v=>v.sku===sku);
      if(!variant || !fileDownloadUrl(url)) throw Error("Chưa khớp tệp cho "+sku);
      set.files[String(variant.id)]={sku,name,url};
    }
    await tx.insert(siteSettings).values({settingKey:artKey(productId),settingValue:JSON.stringify(set)});
    await tx.update(products).set({price:String(DESIGN_VND),priceUsd:(DESIGN_CENTS/100).toFixed(2)}).where(eq(products.id,productId));
    return {sku,count:expected};
  });
}

// Owner-only, resumable migration. Read solely from the private mapping and
// swap only the public picture of the exact variant seen at the start.
export const refreshInput=artInput.pick({productId:true,sku:true});
export async function refreshArtPreviews({productId,sku}:z.infer<typeof refreshInput>) {
  const db=await getDb();
  if(!db) throw Error("Chưa kết nối kho dữ liệu.");
  const set=(await artSets(db,[productId])).get(productId);
  if(!set || set.sku!==sku) throw Error("Bộ hình đã thay đổi.");
  const load=()=>db.select({id:productVariants.id,image:productVariants.image,sku:productVariants.sku})
    .from(productVariants).where(and(eq(productVariants.productId,productId),eq(productVariants.isActive,true)));
  const old=(image:string|null)=>image?.startsWith("/storage/catalog/art-previews/");
  const rows=await load();
  if(rows.length!==set.count) throw Error("Thiếu SKU đang bán.");
  const batch=rows.filter(v=>old(v.image)).slice(0,6);
  for(let i=0;i<batch.length;i+=2) {
    await Promise.all(batch.slice(i,i+2).map(async v=>{
      const asset=set.files[String(v.id)];
      if(!v.image || !asset || asset.sku!==v.sku || !designPath(productId,v.id,asset))
        throw Error("Tệp gốc không khớp SKU.");
      const files=designFiles(await readDesignObject(asset.url.slice("/storage/".length)));
      const source=files.get("png")??files.get("webp")??files.get("jpg")??files.get("jpeg")??files.get("svg");
      if(!source) throw Error("Thiếu ảnh gốc "+asset.sku);
      const thumb=await designThumbnail(source);
      const preview=await storagePut("catalog/art-hd/"+asset.sku+".webp",thumb,"image/webp");
      await db.update(productVariants).set({image:preview.url}).where(and(eq(productVariants.id,v.id),
        eq(productVariants.productId,productId),eq(productVariants.sku,asset.sku),eq(productVariants.image,v.image)));
    }));
  }
  const after=batch.length?await load():rows;
  const remaining=after.filter(v=>old(v.image)).length;
  if(batch.length && remaining>=rows.filter(v=>old(v.image)).length) throw Error("Ảnh đã thay đổi. Vui lòng tải lại.");
  return {remaining,hd:after.filter(v=>v.image?.startsWith("/storage/catalog/art-hd/")).length};
}
