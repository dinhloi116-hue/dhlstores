import { edition } from "../shared/file-editions";
import { createHash, randomUUID } from "node:crypto";
import { eq, inArray, or } from "drizzle-orm";
import { z } from "zod";
import { products, productVariants, productDownloadLinks, siteSettings } from "../drizzle/schema";
import { DESIGN_CENTS, DESIGN_VND } from "../shared/art-pricing";
import { fileDownloadUrl } from "../shared/digital-payment";
import { artKey, artSets, type ArtSet } from "./art-sets";
import { designThumbnail, splitArtwork } from "./art-pack";
import { getDb, getAdminProducts, withCatalogSkuRegistry } from "./db";
import { driveItemId, readPublic } from "./drive-listing";
import { storagePut } from "./storage";

const halloween="DHL-DIGITAL-HW-CUTE-20", copa="DHL-DIGI-COPA2024-CAMPEON-01";
export const artInput=z.object({
  productId:z.number().int().positive(), sku:z.string().max(64),
  expected:z.number().int().min(1).max(50),
  digest:z.string().regex(/^[a-f0-9]{64}$/).optional(),
  source:z.string().trim().max(24_000_000).optional()
});
type Asset={sku:string; name:string; image:string; url:string};
export function artKind(sku:string) {
  const def=edition(sku);
  if(def) return {mode:"edition",count:def.variants.length};
  if(sku===halloween) return {mode:"links",count:20};
  if(sku===copa) return {mode:"single",count:1};

  return {mode:"zip",count:0};
}

export async function importDesigns(input:z.infer<typeof artInput>) {
  const {productId,sku,expected,source}=input;
  const db=await getDb();
  if(!db) throw Error("Chưa kết nối kho dữ liệu.");
  const p=(await getAdminProducts()).find(p=>p.id===productId && p.sku===sku);
  const def=edition(sku);
  if(!p || !p.isActive || p.type!=="digital" || p.orderOnly || !p.fileUrl || !fileDownloadUrl(p.fileUrl) ||
    (def ? def.slug!==p.slug : /(?:^|[- ])(?:font|nameset|ttf|otf)(?:[- ]|$)/i.test(p.slug+" "+p.name)))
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
  if(def) {
    const lines=(source||"").trim().split(/\r?\n/);
    if(lines.length!==def.variants.length) throw Error("Cần đủ link riêng cho từng mã.");
    assets=def.variants.map((v,i)=>{
      const [code,link,extra]=lines[i].split("\t");
      const id=link&&driveItemId(link,"file");
      if(!id || code!==v.sku || extra!==undefined || createHash("sha256").update(id).digest("hex")!==v.fingerprint)
        throw Error("Kiểm tra liên kết của "+v.sku);
      return {sku:v.sku,name:v.name,image:"",url:"https://drive.google.com/file/d/"+id+"/view"};
    });
  } else if(kind.mode==="single") {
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
    // Process one large raster at a time on small instances.
    for(let i=0;i<expected;i++) {
      const g=designs[i], child=code(g.index);
      const thumb=await designThumbnail(g.image);
      const [preview,download]=await Promise.all([
        storagePut("catalog/art-hd/"+child+".webp",thumb,"image/webp"),
        storagePut("digital-art/"+folder+"/"+child+".zip",Buffer.from(g.zip),"application/zip"),
      ]);
      assets[i]={sku:child,name:g.name,image:preview.url,url:download.url};
    }
  }
  if(assets.length!==expected) throw Error("Số hình và số link không khớp.");
  return withCatalogSkuRegistry(db,async(tx,registry)=>{
    const [row]=await tx.select().from(products).where(eq(products.id,productId)).for("update");
    // Use the same effective URL as getAdminProducts, under the transaction lock.
    const [override]=await tx.select({url:productDownloadLinks.driveUrl}).from(productDownloadLinks)
      .where(eq(productDownloadLinks.productId,productId)).limit(1).for("update");
    if(!row?.isActive || row.type!=="digital" || (registry[String(productId)]??("DHL-P-"+productId))!==sku || row.slug!==p.slug ||
       (override?.url??row.fileUrl)!==p.fileUrl || Number(row.price)!==Number(p.price)) throw Error("Dữ liệu vừa đổi. Hãy tải lại.");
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
    const withPng=sku==="DHL-P-870001";
    const copy=def ? {
      name:def.font?"Font áo đấu "+def.name+" – Chọn từng màu":withPng?"Tên số Đức Huyền thoại 2026–27 SVG + PNG – Chọn từng cầu thủ":"Tên số Đức Legends 2026–27 – Chọn từng cầu thủ",
      nameEn:def.name+(def.font?" jersey font – Choose a colour":" nameset – Choose a player"),
      specs:def.font?"Mỗi màu có SVG, PDF, EPS và hai TTF tiếng Anh, tiếng Việt.":withPng?"Mỗi cầu thủ có SVG, PDF, EPS và PNG nền trong suốt.":"Mỗi cầu thủ có SVG, PDF và EPS, gồm bản có và không có huy hiệu.",
      specsEn:def.font?"One colour per ZIP with SVG, PDF, EPS and EN and VI TrueType fonts.":withPng?"One player per ZIP with SVG, PDF, EPS and transparent PNG.":"One player per ZIP with SVG, PDF and EPS, with and without the crest.",
      description:("Chọn từng "+(def.font?"màu":"cầu thủ")+" cho "+def.name+". Mỗi mã có một ZIP riêng. ")+def.variants.map(v=>v.name).join(", ")+".",
      descriptionEn:"Choose your "+(def.font?"colour":"player")+" for "+def.name+". Each option has its own download. "+def.variants.map(v=>v.name).join(", ")+"."
    } : {};
    await tx.update(products).set({...copy,price:def?.font?"65000":String(DESIGN_VND),priceUsd:def?.font?"3.99":(DESIGN_CENTS/100).toFixed(2)}).where(eq(products.id,productId));
    return {sku,count:expected};
  });
}
