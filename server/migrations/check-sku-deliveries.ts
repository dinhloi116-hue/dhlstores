import { createHash } from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { siteSettings,productVariants } from "../../drizzle/schema";
import { getAdminProducts,getDb } from "../db";
import { artSets } from "../art-sets";
import { driveItemId } from "../drive-listing";
import { designDeliveryUrl, designFiles } from "../design-files";
import { readDesignObject } from "../storage";
import { stems } from "../sku-stems";

const fingerprint=(data:string|Uint8Array)=>createHash("sha256").update(data).digest("hex");
const mark=(data:string)=>fingerprint(data).slice(0,24);

// One bounded post-deploy catalog check. No orders, customer data, credentials,
// Drive links, object keys or download capabilities in output. Never change a listing.
export async function checkSkuDeliveries() {
  const db=await getDb();
  if(!db)return;
  const settingKey="sku_delivery_audit_20261231_v1";
  if((await db.select({id:siteSettings.id}).from(siteSettings).where(eq(siteSettings.settingKey,settingKey)).limit(1)).length)return;
  const catalog=(await getAdminProducts()).filter(p=>p.type==="digital" && p.isActive);
  if(!catalog.length)return;
  const ids=catalog.map(p=>p.id);
  const sets=await artSets(db,ids);
  const variants=await db.select({id:productVariants.id,product:productVariants.productId,sku:productVariants.sku,active:productVariants.isActive})
    .from(productVariants).where(inArray(productVariants.productId,ids));
  const result:string[]=[];
  let checked=0,errors=0;
  for(const p of catalog) {
    const pack=sets.get(p.id);
    const code=p.sku && /^[A-Z0-9_-]{1,100}$/.test(p.sku)?p.sku:"P"+p.id;
    const parent=driveItemId(p.fileUrl||"","file");
    if(!pack) {
      result.push(code+"="+(parent?mark(parent):"local"));
      continue;
    }
    const files=Object.entries(pack.files).sort(([a],[b])=>Number(a)-Number(b));
    const active=variants.filter(v=>v.product===p.id && v.active);
    const signatures:string[]=[],links=new Set<string>();
    const issues:string[]=[];
    for(const [key,file] of files){
      const v=active.find(v=>String(v.id)===key);
      const target=designDeliveryUrl(p.id,Number(key),file);
      if(!v || v.sku!==file.sku || pack.sku!==code || !target || links.has(target)){
        issues.push("variant-"+key);continue;
      }
      links.add(target);
      const id=driveItemId(target,"file");
      if(id){
        if(id===parent)issues.push("parent-"+key);
        signatures.push(file.sku+"="+id);
      }else if(target.endsWith("/zip") && Object.hasOwn(stems,file.sku) && !file.zipUrl && file.url.startsWith("/storage/digital-art/") && checked<200){
        checked++;
        try {
          const data=await readDesignObject(file.url.slice("/storage/".length));
          const files=designFiles(data);
          const parts=[...files].map(([ext,bytes])=>ext+"="+fingerprint(bytes)).sort();
          signatures.push(file.sku+"="+parts.join(","));
        }catch{issues.push("archive-"+key)}
      }else signatures.push(file.sku+"=local");
    }
    if(active.length!==pack.count) issues.push("count");
    errors+=issues.length;
    result.push([code,pack.count,links.size,mark(signatures.sort().join("|")),issues.join(",")].join(":"));
  }
  for(let i=0;i<result.length;i+=6)console.info("SKU-QA31 groups",result.slice(i,i+6).join(" "));
  console.info("SKU-QA31 complete",catalog.length,sets.size,checked,errors);
  if(!errors)await db.insert(siteSettings).values({settingKey,settingValue:String(checked)}).onDuplicateKeyUpdate({set:{settingValue:String(checked)}});
}
