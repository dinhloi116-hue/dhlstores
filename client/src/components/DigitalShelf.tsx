import type { ShopCategory } from "@shared/shop-categories";
import { ShopCategories } from "./ShopCategories";
import { colourFile } from "@shared/file-editions";
import { digitalKind as kind, collections, type Collection } from "@shared/digital-collections";
import { useState } from "react";
import { Link } from "wouter";
import { ArrowUpRight, Search, X } from "lucide-react";
import { filterTeams } from "@/lib/teamFilters";
import { localizedPriceUsd } from "@/lib/pricing";
import { catalogName } from "@/lib/catalogLocale";
import { catalogPriceLabel, productCardGallery } from "./ProductCard";
import { CatalogImage } from "./CatalogImage";
import { designTotal } from "@shared/art-pricing";
import { getProductImagePlaceholder } from "@/lib/image";
import "./digital-shelf.css";

type Item=Parameters<typeof productCardGallery>[0] & {artCount?:number;categoryId:number;categorySlug?:string|null;specs?:string|null;specsEn?:string|null};
const groups=[
  ["all","Tất cả","All files"],["print","Hình in áo","T-shirt art"],["patch","Patch & huy hiệu","Patches & badges"],
  ["font","Font áo đấu","Jersey fonts"],["names","Tên & số","Namesets"],["other","Vector khác","Other vectors"]
];
function formats(p:Item) {
  if(p.artCount && p.sku?.includes("PATCH")) return "SVG · PDF · EPS";
  if(p.sku==="DHL-P-690001") return "SVG · PDF · EPS · PNG";
  if(p.sku==="DHL-DIGI-COPA2024-CAMPEON-01") return "SVG · PNG · CDR";
  if(p.sku==="LG-VOL01" || p.sku==="DHL-DIGITAL-HW-CUTE-20") return "PNG";
  return [...new Set(([p.name,p.nameEn,p.specs,p.specsEn].join(" ").toUpperCase().match(/\b(?:TTF|SVG|EPS|PNG|PDF|OTF|CDR)\b/g)||[]))].slice(0,4).join(" · ");
}
const fold=(value:string)=>value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").replace(/[^a-z0-9]+/g," ").trim();

export default function DigitalShelf({items,vi,first,collection,categoryTitle,categories,search,change,loading,retry,error}:{
  categoryTitle?:string; categories?:ShopCategory[];
  items:Item[]; collection?:Collection; vi:boolean; first:string; search:string; change:(s:string)=>void; loading:boolean; retry:()=>void;error:boolean;
}) {
  const [group,choose]=useState(first),[team,pickTeam]=useState(""),[year,pickYear]=useState(""),[sort,sortBy]=useState("");
  const section=collection && collections[collection];
  const lang=vi?"vi":"en";
  const [low,setLow]=useState(""),[high,setHigh]=useState("");
  const price=(p:Item)=>localizedPriceUsd(Number(p.price),lang,p.priceUsd);
  function reset(next:string) {choose(next);pickTeam("");pickYear("");change("");setLow("");setHigh("");sortBy("")}
  const counts=groups.map(([key])=>key==="all"?items.length:items.filter(p=>kind(p)===key).length);
  const terms=fold(search).split(" ");
  const list=items.filter(p=>{
    if(group!=="all" && kind(p)!==group) return false;
    const hay=fold([p.slug,p.name,p.nameEn,p.sku,formats(p),...groups.find(g=>g[0]===kind(p))!].join(" "));
    return terms.every(t=>hay.includes(t)) && (!low || price(p)>=+low) && (!high || price(p)<=+high);
  });
  const data=filterTeams(list,team,year);
  const products=data.items;
  if(sort==="up"||sort==="down")products.sort((a,b)=>(price(a)-price(b))*(sort==="up"?1:-1));
  if(sort==="name")products.sort((a,b)=>catalogName(a,lang).localeCompare(catalogName(b,lang),lang));
  const labels=vi?["Tất cả đội","Mọi mùa","Mới nhất","Giá tăng dần","Giá giảm dần","Tên A–Z"]:["All teams","All seasons","Newest","Price low to high","Price high to low","Name A–Z"];
  return <div className="file-shelf">
    <header><div>
      {(section || categoryTitle) && <Link href="/products?type=digital" className="mb-1 inline-block text-sm font-semibold text-blue-800 hover:underline">{vi?"← Tất cả file thiết kế":"← All downloads"}</Link>}
      <h1>{categoryTitle || (section?section[lang]:vi?"Kho file thiết kế":"Design downloads")}</h1>
      <p>{vi?"Chọn mẫu, thanh toán và tải file trong đơn hàng. Không giao hàng vật lý.":"Choose a design, pay and download from your order. No physical delivery."}</p></div>
      <label><Search size={18}/><input type="search" aria-label={vi?"Tìm trong kho file":"Search downloads"} value={search} onChange={e=>change(e.target.value)}
        placeholder={vi?"Tìm đội, mùa giải, định dạng hoặc SKU":"Team, season, format or SKU"}/></label>
    </header>
    <ShopCategories categories={categories} section="digital" vi={vi}/>
    {!categoryTitle && collection!=="shirt-art" && <div className="file-groups">{groups.map(([key,v,e],i)=>!!(counts[i]||key===group||!i) && <button key={key} type="button" aria-pressed={key===group} onClick={()=>reset(key)}>
      {vi?v:e}<span>{counts[i]}</span></button>)}</div>}
    <div className="file-tools mt-4">
      {data.options.length>0 && <select value={data.active} aria-label={labels[0]} onChange={e=>{pickTeam(e.target.value);pickYear("")}}><option value="">{labels[0]}</option>
        {data.options.map(([id,v,e])=><option key={id} value={id}>{vi?v:e}</option>)}</select>}
      {data.seasons.length>0 && <select aria-label={labels[1]} value={data.year} onChange={e=>pickYear(e.target.value)}><option value="">{labels[1]}</option>
        {data.seasons.map(s=><option key={s}>{s}</option>)}</select>}
      <select aria-label={vi?"Sắp xếp":"Sort"} value={sort} onChange={e=>sortBy(e.target.value)}>{["","up","down","name"].map((s,i)=><option key={s} value={s}>{labels[i+2]}</option>)}</select>
      <details><summary>{vi?"Khoảng giá":"Price"}</summary><div>
        <input aria-label={vi?"Giá từ":"Min price"} type="number" min={0} placeholder={vi?"Từ ₫":"Min $"} value={low} onChange={e=>setLow(e.target.value)}/>
        <input aria-label={vi?"Giá đến":"Max price"} type="number" min={0} placeholder={vi?"Đến ₫":"Max $"} value={high} onChange={e=>setHigh(e.target.value)}/>
      </div></details>
      {(team||year||sort||search||low||high) && <button onClick={()=>reset(group)}><X size={14}/>{vi?"Xóa lọc":"Reset"}</button>}
      <span role="status">{loading?(vi?"Đang tải…":"Loading…"):products.length+(vi?" sản phẩm":" products")}</span>
    </div>
    {error?<button onClick={retry}>{vi?"Tải lại danh sách":"Retry"}</button>:!loading && !products.length?<div className="py-12 text-center">{vi?"Chưa tìm thấy mẫu phù hợp.":"No matches."} {categoryTitle?<Link href="/products?type=digital" className="underline">{vi?"Xem tất cả":"Show all"}</Link>:<button className="underline" onClick={()=>reset("all")}>{vi?"Xem tất cả":"Show all"}</button>}</div>:
    <div className="file-grid">{products.map((p,i)=>{
      const colour=colourFile(p.sku);
      const n=p.artCount||0, name=catalogName(p,lang), group=groups.find(g=>g[0]===kind(p))!;
      const total=designTotal(price(p),n,n);
      const amount=vi?Math.round(total).toLocaleString("vi-VN")+" ₫":"$"+total.toFixed(2);
      const alt=getProductImagePlaceholder(name);
      return <Link key={p.id} href={"/product/"+p.slug} className="file-card">
        <div className="file-photo"><CatalogImage size={480} src={productCardGallery(p)[0]||alt} alt={name} loading={i<5?"eager":"lazy"} onError={e=>{if(e.currentTarget.getAttribute("src")!==alt)e.currentTarget.src=alt}}/></div>
        <div className="file-copy">
          <div><b>{group[vi?1:2]}</b>{n>0 && <span>{n} {colour?(vi?"màu":"colours"):vi?"hình":n===1?"design":"designs"}</span>}</div>
          <h2>{name}</h2><small>{formats(p)|| (vi?"Tải về":"Download")}</small>
          <strong>{catalogPriceLabel(p,lang)}{n>0 && <span>{colour?(vi?" / màu":" / colour"):vi?" / hình":" / design"}</span>}</strong>
          {n>1 && !colour && <em>{vi?"Cả bộ ":"Full set "}{amount}</em>}
          <footer>{colour&&n?(vi?"Chọn màu":"Choose colour"):n>1?(vi?"Chọn hình":"Choose designs"):(vi?"Xem chi tiết":"View details")}<ArrowUpRight size={16}/></footer>
        </div>
      </Link>
    })}</div>}
  </div>
}
