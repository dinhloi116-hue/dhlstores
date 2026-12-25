import { CatalogImage } from "@/components/CatalogImage";
import React, { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Pause, Play, Star } from "lucide-react";
import { Link } from "wouter";
import { departments } from "@/lib/departments";
import { catalogName } from "@/lib/catalogLocale";
import { previewPath } from "@shared/catalog-images";
import { getPublicImageUrl } from "@/lib/image";
import { formatLocalizedPrice } from "@/lib/pricing";
import { ProductCard, catalogPriceLabel } from "./ProductCard";
import type { Department } from "../../../shared/departments";
import type { HomePreviews, Preview } from "../../../server/home-previews";
import "./FootballShop.css";

export function ShopSign({ logo, home }: { logo: string; home: string }) {
  return (
    <Link className="club-sign" href="/" aria-label={`ĐHL Sports · ${home}`}>
      <img width="40" height="40" src={logo} alt="" />
      <span className="club-name">ĐHL <em>SPORTS</em></span>
    </Link>
  );
}

export const wholesaleUrl = "https://si.dhlstores.com/";
const wholesaleShirts = ["01","16","10","49"].map(id => wholesaleUrl + "RET-LS-983049189293-" + id + "-0.webp");
const clearance = (id: string) => "/clearance/2026-12-18/" + id + ".webp";
const covers: Record<Department, string[]> = {
  sale: ["19","13","01"].map(clearance),
  football: ["/store/27.webp","/store/17.webp","/store/24.webp"],
  print: ["/retro-ls/77.jpg","/storage/catalog/1798008888747-NoqmssWq-IMG_20261223_133850_24018a89.jpg","/retro-ls/76.jpg"],
  nameset: ["/previews/psg-a2/0.webp", "/previews/bvb-away/4.webp"],
  patch: ["/store/12.webp", "/store/13.webp"],
  fonts: ["/previews/epl-1723-full5/1.jpg", "/previews/man-city-2627-cup/1.webp"],
  digital: ["/previews/real-champions-13/1.png", "/previews/germany-legends/00.webp"],
};
const aisle: Department[] = ["football", "fonts", "nameset", "patch", "print", "digital"];
const subtitles: Record<Department, [string, string]> = {
  sale:["Thanh lý","Sale"], football:["CLB & đội tuyển","Clubs & countries"],
  fonts:["Chữ và số áo","Letters & numbers"], nameset:["Bộ tên số cầu thủ","Player lettering"],
  patch:["Phù hiệu tay áo","Sleeve badges"], print:["Hình in thể thao","Football prints"],
  digital:["Đồ họa bóng đá","Football graphics"],
};

function Pitch() {
  return <svg aria-hidden="true" className="sale-pitch" viewBox="0 0 530 340" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M5 5H525V335H5Z M265 5V335 M5 74H87V266H5 M5 125H32V215H5 M525 74H443V266H525 M525 125H498V215H525"/>
    <circle cx="265" cy="170" r="46"/><circle cx="265" cy="170" r="3" fill="currentColor"/>
    <path d="M87 134a46 46 0 0 1 0 72M443 134a46 46 0 0 0 0 72"/>
  </svg>;
}

type Slide = { src: string; item?: Preview };
function slidesFor(key: Department, items: Preview[]) {
  const slides: Slide[] = [];
  const add = (src: string, item?: Preview) => {
    const url = getPublicImageUrl(src).replace(/^https:\/\/dhlstores\.com\//,"/");
    if (!url || slides.some(s => s.src === url)) return;
    slides.push({src: url, item});
  };
  // Lead with different products, then supplement short collections with their own detail photos.
  const products = items.filter(p => !(key === "print" && p.image.includes("photo-1551958219-acbc608c6377")));
  products.forEach(p => add(p.image, p));
  if (slides.length < 5) products.forEach(p => p.gallery.forEach(photo => add(photo,p)));
  if (!slides.length && key !== "sale") covers[key].forEach(src => add(src));
  return slides;
}

function montage(key: Department, slides: Slide[], loaded: boolean) {
  if (key !== "sale" || !loaded) return covers[key];
  if (!slides.length) return covers.football;
  // Only feature a preferred shirt while it is still available.
  const photos = slides.map(s => s.src);
  return [...new Set([...covers.sale.filter(src => photos.includes(src)), ...photos])].slice(0,3);
}

// Leave the last loaded picture visible while the next one is fetched, even on a slow connection.
function useReel(slides: Slide[], active: boolean, playing: boolean) {
  const [index, setIndex] = useState(-1);
  const urls = slides.map(s => s.src).join("\n");
  useEffect(() => {
    if (!active || !urls) { setIndex(-1); return; }
    const photos = urls.split("\n");
    let stopped = false;
    let timer: number;
    const failures = new Set<number>();
    const advance = (next: number, earliest: number) => {
      if (stopped || failures.size === photos.length) return;
      const image = new Image();
      const preview = previewPath(photos[next], 480);
      image.onerror = () => {
        if (stopped) return;
        if (image.getAttribute("src") === preview && preview !== photos[next]) {
          image.src = photos[next];
          return;
        }
        failures.add(next);
        advance((next + 1) % photos.length, earliest);
      };
      image.onload = () => {
        if (stopped) return;
        timer = window.setTimeout(() => {
          setIndex(next);
          if (playing && photos.length - failures.size > 1)
            advance((next + 1) % photos.length, performance.now() + 950);
        }, Math.max(0, earliest - performance.now()));
      };
      image.src = preview;
    };
    if (index < 0 || index >= photos.length) advance(0, 0);
    else if (playing && photos.length > 1) advance((index+1)%photos.length, performance.now()+950);
    return () => { stopped = true; clearTimeout(timer); };
    // index advances inside the same preload loop. Resume from the paused frame.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, playing, urls]);
  return active ? slides[index] : undefined;
}

function PhotoStrip({photos, eager=false}: {photos: string[]; eager?: boolean}) {
  return <div className="shop-montage" aria-hidden="true">
    {photos.map((src,i) => <div key={src}>
      <CatalogImage size={480} src={src} alt="" fetchPriority={eager && i===0 ? "high" : "auto"} loading={eager ? "eager" : "lazy"} decoding="async"
        onError={e => {
          const img = e.currentTarget;
          const fallback = photos[(i+1)%photos.length];
          if (img.getAttribute("src") === src && fallback !== src) img.src = fallback;
          else img.hidden = true;
        }}/>
    </div>)}
  </div>;
}

export function PreviewCaption({item, vi}: {item: Preview; vi: boolean}) {
  const lang = vi ? "vi" : "en";
  const range = item.retailPriceRange;
  const price = catalogPriceLabel(item, lang);
  return <div className="reel-caption">
    <span>{catalogName(item, lang)}</span>
    <strong>{range && range.max > range.min ? <>
      <span className="reel-range">{price}</span>
      <span className="reel-from">{(vi ? "Từ " : "From ") + formatLocalizedPrice(range.min, lang)}</span>
    </> : price}</strong>
    {item.reviews && <small>
      <Star fill="currentColor" size={14} aria-hidden="true"/>
      {item.reviews.rating.toFixed(1)} ({item.reviews.count})
    </small>}
  </div>;
}

function Banner({section, vi, data}: {section: Department; vi: boolean; data?: HomePreviews}) {
  const hero = section === "sale";
  const d = departments.find(d => d.key === section)!;
  const label = vi ? d.vi : d.en;
  const slides = slidesFor(section, data?.groups[section] || []);
  const photos = montage(section, slides, !!data);
  const [mode, setMode] = useState<"off" | "play" | "pause">("off");
  const slide = useReel(slides, mode !== "off", mode === "play");
  const start = () => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setMode("play");
  };
  const stop = () => setMode("off");
  const action = mode === "play" ? (vi ? "Tạm dừng" : "Pause") : (vi ? "Xem nhanh" : "Preview");
  const sale = data?.clearance;
  const stock = sale?.count ? sale.count + (vi ? " mẫu còn hàng" : " styles in stock")
    : sale ? (vi ? "Tạm hết hàng" : "Sold out") : (vi ? "Áo bóng đá" : "Football kits");
  return <div className={hero ? "shop-banner sale-hero" : "shop-banner"} data-tile={section}
    onPointerEnter={e => { if (e.pointerType === "mouse") start(); }}
    onPointerLeave={e => { if (e.pointerType === "mouse") stop(); }}
    onKeyDown={e => { if (e.key === "Escape") stop(); }}
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) stop(); }}>
    <Link href={d.href} onFocus={e => { if (e.target.matches(":focus-visible")) start(); }}>
      {hero && <Pitch/>}
      {hero && <div className="sale-copy">
        <span className="sale-stock">{stock}</span>
        <h1>{vi?"Áo thanh lý":"Kit sale"}</h1>
        <p>{sale?.min ? <>{vi ? "Chỉ từ " : "From "}<strong>{formatLocalizedPrice(sale.min,vi ? "vi" : "en")}</strong></>
          : (vi ? "Áo CLB & đội tuyển" : "Club & national teams")}</p>
        <span className="sale-shop">{vi ? "Chọn áo" : "Shop sale"} <ArrowRight size={18}/></span>
      </div>}
      <div className="shop-photos" data-previewing={!!slide}>
        <PhotoStrip photos={photos} eager={hero}/>
        {slide && <div className="shop-reel" aria-hidden="true">
          <CatalogImage size={480} alt="" src={slide.src} loading="eager"/>
          {slide.item && <PreviewCaption item={slide.item} vi={vi}/>}
        </div>}
      </div>
      {!hero && <div className="aisle-label"><strong>{label}</strong>
        <small>{subtitles[section][vi?0:1]}</small><ArrowRight size={19} aria-hidden="true"/></div>}
    </Link>
    {!!slides.length && <button type="button" className="reel-toggle" aria-label={action+" · "+label} title={action}
      onClick={e => {
        e.currentTarget.focus({preventScroll:true});
        setMode(mode === "play" ? "pause" : "play");
      }}>
      {mode === "play" ? <Pause size={14} fill="currentColor"/> : <Play size={13} fill="currentColor"/>}
      <span>{action}</span>
    </button>}
  </div>;
}

function Wholesale({vi}: {vi: boolean}) {
  const [active, setActive] = useState(false);
  const photo = useReel(wholesaleShirts.map(src=>({src})), active, active);
  const start = () => setActive(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  return <a className="shop-wholesale" href={wholesaleUrl} target="_blank" rel="noopener noreferrer"
    onPointerEnter={e=>{if (e.pointerType==="mouse") start();}} onPointerLeave={()=>setActive(false)}
    onFocus={start} onBlur={()=>setActive(false)} onKeyDown={e=>{if (e.key==="Escape") setActive(false);}}>
    <PhotoStrip photos={wholesaleShirts.slice(0,3)}/>
    {photo && <img className="wholesale-reel" src={photo.src} alt=""/>}
    <div><strong>{vi ? "Mua sỉ" : "Wholesale"}</strong>
      <span>{vi ? "Áo retro · Nameset · Patch" : "Retro shirts · Namesets · Patches"}</span>
    </div>
    <b>{vi ? "Sang shop sỉ" : "Open wholesale store"} <ArrowUpRight size={20} aria-hidden="true"/></b>
  </a>;
}

export function ShopTiles({vi, previews}: {vi: boolean; previews?: HomePreviews}) {
  return <div className="store-floor"><nav aria-labelledby="department-heading">
    <Banner section="sale" vi={vi} data={previews}/>
    <div className="aisle-title">
      <h2 id="department-heading">{vi ? "Danh mục sản phẩm" : "Shop by category"}</h2>
      <Link href="/products">{vi ? "Tất cả sản phẩm" : "Shop all"} <ArrowRight size={17}/></Link>
    </div>
    <div className="shop-tiles">
      {aisle.map(key => <Banner key={key} section={key} vi={vi} data={previews}/>)}
    </div>
    <Wholesale vi={vi}/>
  </nav>
  {!!previews?.latest?.length && <section className="new-arrivals" aria-labelledby="arrival-heading">
    <div className="aisle-title">
      <h2 id="arrival-heading">{vi?"Mới lên kệ":"New arrivals"}</h2>
      <Link href="/products">{vi?"Xem tất cả":"View all"} <ArrowRight size={17}/></Link>
    </div>
    <div className="merch-grid">{previews.latest.map(product=>
      <ProductCard key={product.id} product={product} lang={vi?"vi":"en"} share={false}/>)}</div>
  </section>}
  </div>;
}
