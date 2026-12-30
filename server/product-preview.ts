import type { Express } from "express";
import sharp from "sharp";
import path from "node:path";
import { imageSource } from "../shared/catalog-images";
import { productShareImage, publicCovers, retroShareImage, shareSize } from "../shared/product-share";
import { readCatalogPhoto } from "./storage";

export type PublicListing = {
  slug:string; name:string; price:string; description:string;
  type?:string; specs?:string|null; specsEn?:string|null; orderOnly?:boolean; priceUsd?:string|null; categorySlug?:string|null;
  nameEn?:string|null; descriptionEn?:string|null;
  image:string; gallery:string[];
};
export type FindListing = (slug:string)=>Promise<PublicListing | undefined>;

const maxInput = 12 * 1024 * 1024;
const origin = "https://dhlstores.com";

async function readCover(dir:string, source:string):Promise<Buffer|string> {
  const url = new URL(source);
  if (url.origin === origin) {
    const type = imageSource(url.pathname);
    if (type === "stored") return readCatalogPhoto(url.pathname);
    if (type === "static" || source === retroShareImage || url.pathname === "/products/halloween-cute-cover.svg")
      return path.join(dir,url.pathname);
    throw new Error("Not a public product image");
  }
  // Only public image hosts and paths already in the catalogue, no user-supplied fetch URL.
  if (productShareImage("",source)!==source) throw new Error("Unsupported cover");
  const response = await fetch(source, { redirect:"error", signal:AbortSignal.timeout(4000) });
  if (!response.ok || !response.body || !/^image\/(?:png|jpeg|webp|avif)\b/i.test(response.headers.get("content-type")||"")
      || Number(response.headers.get("content-length"))>maxInput) {
    await response.body?.cancel();
    throw new Error("Cover unavailable");
  }
  const reader=response.body.getReader();
  const chunks:Uint8Array[]=[];
  let length=0;
  for (;;) {
    const {done,value}=await reader.read();
    if (done) break;
    length+=value.byteLength;
    if (length>maxInput) {await reader.cancel();throw new Error("Cover too large");}
    chunks.push(value);
  }
  return Buffer.concat(chunks,length);
}

/** Fit the whole public photo, including the margins of transparent fonts and shirt numbers. */
export async function renderShareJpeg(input:Buffer|string) {
  const image=sharp(input, {limitInputPixels:25_000_000,failOn:"error"});
  const meta=await image.metadata();
  const bundledSvg=typeof input==="string" && input.endsWith("/products/halloween-cute-cover.svg");
  if (!["png","jpeg","webp","heif"].includes(meta.format) && !(bundledSvg && meta.format==="svg"))
    throw new Error("Unsupported cover format");
  return image.autoOrient().resize(shareSize,shareSize,{fit:"contain",background:"#fff"})
    .flatten({background:"#fff"}).toColourspace("srgb").jpeg({quality:87,mozjpeg:true}).toBuffer();
}

export function registerProductPreviews(app:Express, dir:string, find:FindListing) {
  const cache=new Map<string,Buffer>();
  const pending=new Map<string,Promise<Buffer>>();
  const lanes=[Promise.resolve(),Promise.resolve()];
  let bytes=0;
  let next=0;
  function jpeg(source:string) {
    const cached=cache.get(source);
    if(cached) return Promise.resolve(cached);
    const active=pending.get(source);
    if(active) return active;
    if(pending.size>=12) throw new Error("Preview queue full");
    const lane=next++ % lanes.length;
    const task=lanes[lane].then(async()=>{
      const result=await renderShareJpeg(await readCover(dir, source));
      cache.set(source,result);
      bytes+=result.length;
      while(bytes>12*1024*1024 || cache.size>100) {
        const [first,old]=cache.entries().next().value!;
        cache.delete(first);
        bytes-=old.length;
      }
      return result;
    }).finally(()=>pending.delete(source));
    pending.set(source,task);
    lanes[lane]=task.then(()=>{},()=>{});
    return task;
  }
  app.get("/share/products/:slug.jpg",async(req,res)=>{
    res.set("Cache-Control","no-store");
    try {
      // Check publication on every request even if a JPEG is already in memory.
      const product=await find(req.params.slug);
      if(!product) return res.sendStatus(404);
      const covers=publicCovers(product.slug,product.image,product.gallery);
      if(!covers.length) return res.sendStatus(404);
      const deadline=Date.now()+6500;
      for(const [i,source] of covers.slice(0,4).entries()) {
        try {
          const photo=await jpeg(source);
          res.set("Cache-Control",i===0?"public, max-age=3600, stale-while-revalidate=86400":"public, max-age=120");
          return res.type("image/jpeg").send(photo);
        } catch {
          if(Date.now()>deadline) break;
        }
      }
    } catch { /* Do not send storage paths, redirect targets or a placeholder HTML page. */ }
    return res.set("Retry-After","30").sendStatus(503);
  });
  app.use("/share/products",(_req,res)=>{res.set("Cache-Control","no-store").sendStatus(404);});
}
