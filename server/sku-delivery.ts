import { randomUUID } from "node:crypto";
import { and,eq } from "drizzle-orm";
import { z } from "zod";
import { siteSettings,productVariants } from "../drizzle/schema";
import { artKey,artSets,type ArtSet } from "./art-sets";
import { getDb } from "./db";
import { designDeliveryUrl } from "./design-files";
import { driveItemId,readPublic } from "./drive-listing";
import { checkedArchive } from "./sku-zip";
import { storagePut } from "./storage";

export const deliveryInput=z.object({
  productId:z.number().int().positive(),sku:z.string().max(128).regex(/^[A-Z0-9-]+$/),
  current:z.string().min(1).max(2048),source:z.string().trim().min(1).max(24_000_000).nullable()
});

export async function changeDelivery(input:z.infer<typeof deliveryInput>,userId:number) {
  const db=await getDb();
  if(!db)throw Error("Chưa kết nối được kho dữ liệu.");
  const {productId,sku,current,source}=input;
  const set=(await artSets(db,[productId])).get(productId);
  if(!set)throw Error("Chưa có SKU riêng.");
  const matches=Object.entries(set.files).filter(([,a])=>a.sku===sku);
  if(matches.length!==1)throw Error("SKU không khớp sản phẩm.");
  const [id,old]=matches[0];
  const conflict="Tệp vừa thay đổi. Mở lại danh sách để kiểm tra.";
  if(current!==designDeliveryUrl(productId,Number(id),old) || (!source && !old.zipUrl))throw Error(conflict);
  let zipUrl:string|undefined;
  let names:string[]=[];
  if(source){
    let data:Buffer;
    if(source.startsWith("UEs"))data=Buffer.from(source,"base64");
    else {
      const drive=driveItemId(source,"file");
      if(!drive)throw Error("Dùng liên kết của một tệp ZIP trên Drive.");
      try {
        data=(await readPublic("https://drive.usercontent.google.com/download?export=download&confirm=t&id="+drive,
          18_000_000,/^application\/(?:zip|x-zip(?:-compressed)?|octet-stream)$/)).data;
      } catch {throw Error("Không tải được tệp Drive. Có thể chọn trực tiếp ZIP trên máy.");}
    }
    const archive=checkedArchive(data,set.sku,sku);
    names=archive.names;
    const saved=await storagePut("digital-art/"+randomUUID()+"/"+sku+".zip",archive.bytes,"application/zip");
    zipUrl=saved.url;
    if(!designDeliveryUrl(productId,Number(id),{...old,zipUrl}))throw Error("Chưa lưu được bản ZIP mới.");
  }
  await db.transaction(async tx=>{
    const [row]=await tx.select().from(siteSettings).where(eq(siteSettings.settingKey,artKey(productId))).for("update");
    if(!row)throw Error(conflict);
    const live:ArtSet=JSON.parse(row.settingValue);
    const asset=live.files[id];
    if(!asset || live.sku!==set.sku || live.count!==Object.keys(live.files).length || asset.sku!==sku ||
       asset.url!==old.url || asset.zipUrl!==old.zipUrl)throw Error(conflict);
    const [v]=await tx.select({sku:productVariants.sku}).from(productVariants)
      .where(and(eq(productVariants.id,Number(id)),eq(productVariants.productId,productId))).for("update");
    if(!v || v.sku!==sku)throw Error(conflict);
    if(zipUrl)asset.zipUrl=zipUrl;
    else delete asset.zipUrl;
    await tx.update(siteSettings).set({settingValue:JSON.stringify(live),updatedByUserId:userId}).where(eq(siteSettings.id,row.id));
  });
  return {sku,names};
}
