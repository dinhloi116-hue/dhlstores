import { driveItemId } from "./drive-listing";
import { createHash } from "node:crypto";
import { stems, printDigests } from "./sku-stems";
import { unzipSync } from "fflate";
import { fileDownloadUrl } from "../shared/digital-payment";

export const fileTypes=["svg","pdf","eps","png","jpg","jpeg","webp"] as const;
export type DesignType=typeof fileTypes[number];
export type Asset={sku:string;name:string;url:string;zipUrl?:string};
export const internalAsset=/^\/storage\/digital-art\/[0-9a-f-]{36}\/[A-Z0-9-]+_[0-9a-f]{8}\.zip$/;

// Each delivery key depends on the complete random private object path.
// The catalog, product IDs and filenames alone never grant access.
export function designPath(productId:number,variantId:number,asset:Asset) {
  if(!internalAsset.test(asset.url) || !asset.url.endsWith(".zip") ||
    !asset.url.split("/").at(-1)?.startsWith(asset.sku+"_")) return null;
  const key=createHash("sha256").update(JSON.stringify([productId,variantId,asset.url])).digest("hex");
  return "/design-file/"+productId+"/"+variantId+"/"+key;
}

// Existing individual print downloads contain a single approved PNG.
// Their random Drive file ID stays private, and the ZIP route verifies the bytes.
export function printPath(productId:number,variantId:number,asset:Asset) {
  if(!Object.hasOwn(printDigests,asset.sku) || !asset.url.startsWith("https://drive.google.com/"))return null;
  const key=createHash("sha256").update(JSON.stringify(["print",productId,variantId,asset.sku,asset.url])).digest("hex");
  return "/design-file/"+productId+"/"+variantId+"/"+key;
}

// Only the two approved single-print collections. Preserve previously sent ZIP links.
export const singlePrint=(sku:string)=>/^(?:LG|DESTELLOS)-VOL01-0[1-6]$/.test(sku);

export function designDeliveryUrl(productId:number,variantId:number,asset:Asset) {
  if(asset.zipUrl) {
    const custom=designPath(productId,variantId,{...asset,url:asset.zipUrl});
    return custom?"https://dhlstores.com"+custom+(singlePrint(asset.sku)?"/png":"/zip"):null;
  }
  if(singlePrint(asset.sku)) {
    // These links already point at the approved, separate PNGs. Never accept a folder.
    const id=driveItemId(asset.url,"file");
    return id?"https://drive.google.com/file/d/"+id+"/view":null;
  }
  const print=printPath(productId,variantId,asset);
  if(print)return "https://dhlstores.com"+print+"/zip";
  if(!asset.url.startsWith("/storage/digital-art/")) return fileDownloadUrl(asset.url);
  const path=designPath(productId,variantId,asset);
  // For known numbered patch packs the private object already is the SKU ZIP.
  const patch=Object.hasOwn(stems,asset.sku) && !asset.sku.startsWith("DHL-P-690001-") && !Object.hasOwn(printDigests,asset.sku);
  return path?"https://dhlstores.com"+path+(patch?"/zip":""):null;
}

export function designFiles(bytes:Uint8Array) {
  const seen=new Set<string>();
  let stem="",size=0;
  const files=unzipSync(bytes,{filter(e){
    const ext=e.name.split(".").at(-1)?.toLowerCase()||"";
    const base=e.name.slice(0,-ext.length-1);
    if(!base || !/^M?\d+[ _-]/i.test(base) || /[\\/\x00-\x1f]/.test(e.name) ||
       !fileTypes.includes(ext as DesignType)||seen.has(ext)||(stem&&stem!==base) ||
       !e.originalSize||e.originalSize>24000000||(size+=e.originalSize)>60000000)
      throw Error("Expected the files of exactly one design");
    stem=base;
    seen.add(ext);
    return true;
  }});
  if(!seen.size)throw Error("Empty design");
  const byType=new Map<string,Uint8Array>();
  for(const [name,data] of Object.entries(files)) byType.set(name.split(".").at(-1)!.toLowerCase(),data);
  return byType;
}
