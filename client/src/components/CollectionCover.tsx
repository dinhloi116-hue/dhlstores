import { CatalogImage } from "@/components/CatalogImage";
import React from "react";
import {getPublicImageUrl,getProductImagePlaceholder,getStoragePreviewFallback} from "@/lib/image";
const retro = ["/retro-ls/77.jpg","/retro-ls/61.jpg","/retro-ls/7.jpg","/retro-ls/28.jpg","/retro-ls/42.jpg","/retro-ls/52.jpg","/retro-ls/22.jpg","/retro-ls/20.jpg","/retro-ls/72.jpg"];
export function collectionPhotos(p:{slug:string;name:string;type?:string;gallery?:unknown;image?:string|null}){
 if(p.slug==="ao-bong-da-retro-dai-tay-in-ten-so") return retro;
 if(p.type==="digital" || !/bộ sưu tập|tổng hợp|\d+ mẫu|collection|thanh-ly/i.test(p.name+" "+p.slug))return [];
 const urls=Array.from(new Set([p.image,...(Array.isArray(p.gallery)?p.gallery:[])].filter((x):x is string=>typeof x==="string"&&!!x).map(x=>getPublicImageUrl(x)).filter((u):u is string=>!!u)));
 return urls.length>=9?urls.slice(0,9):[];
}
export function CollectionCover({photos,name}:{photos:string[];name:string}){
 const placeholder=getProductImagePlaceholder(name);
 return <div role="img" aria-label={name} className="relative z-10 grid aspect-square w-full grid-cols-3 grid-rows-3 gap-[2px] overflow-hidden rounded-xl bg-white">
 {photos.map(url=><CatalogImage size={160} key={url} src={url} loading="lazy" decoding="async" alt="" onError={event=>{const image=event.currentTarget; const fallback=getStoragePreviewFallback(url); if(fallback&&image.getAttribute("src")!==fallback)image.src=fallback;else if(image.getAttribute("src")!==placeholder)image.src=placeholder;}} className="block h-full min-h-0 w-full min-w-0 bg-stone-100 object-contain"/>)}
 </div>
}
