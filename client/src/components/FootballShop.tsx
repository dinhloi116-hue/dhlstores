import { collections } from "@shared/digital-collections";
import { CatalogImage } from "@/components/CatalogImage";
import React, { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Pause, Play, Shirt, Star, Store } from "lucide-react";
import { Link } from "wouter";
import { publicDepartments, tileCategory, type ShopCategory } from "@shared/shop-categories";
import { ShopCategories } from "./ShopCategories";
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
const clearance = (id: string) => "/clearance/2026-12-18/" + id + ".webp";
const trainingCover = "/storage/catalog/drive/hcXgkPd8djs30nbfCpHF_439cd7da.jpg";
const covers: Record<Department, string[]> = {
  sale: ["19","13","01"].map(clearance),
  training: [trainingCover],
  jackets: [],
  volleyball: [],
  design: [],
  football: ["/store/27.webp","/store/17.webp","/store/24.webp"],
  print: ["/retro-ls/77.jpg","/storage/catalog/1798008888747-NoqmssWq-IMG_20261223_133850_24018a89.jpg","/retro-ls/76.jpg"],
  nameset: ["/previews/psg-a2/0.webp", "/previews/bvb-away/4.webp"],
  patch: ["/store/12.webp", "/store/13.webp"],
  fonts: ["/previews/epl-1723-full5/1.jpg", "/previews/man-city-2627-cup/1.webp"],
  digital: ["/previews/lg_04_vol01.webp", "/previews/lg_06_vol01.webp"],
};
const physical = ["football", "design", "training", "jackets", "nameset", "patch", "print"] as const;
// Each display window in FootballShop.css is specific to its corresponding studio photo.
// Unavailable covers fall back to a full product image, without the display window.
const portraits: Record<Exclude<Department,"sale" | "jackets" | "volleyball" | "design" | "digital">,string> = {
  football: "/store/27.webp",
  training: trainingCover,
  fonts: "/previews/man-city-2627-cup/1.webp",
  nameset: "/previews/psg-a2/6.webp",
  patch: "/store/12.webp",
  print: "/retro-ls/77.jpg",
};

function DepartmentPhoto({section,slides}: {section:Exclude<Department,"sale" | "digital">; slides:Slide[]}) {
  const [missing, setMissing] = useState(false);
  const cover = section === "jackets" || section === "volleyball" || section === "design" ? slides[0]?.src : portraits[section];
  const alternate = [...slides.map(s=>s.src), ...covers[section]].find(src=>src!==cover);
  return <div className="department-photo" aria-hidden="true">
    {(missing ? alternate : cover) ? <CatalogImage size={480} src={missing ? alternate : cover} alt="" loading="lazy"
      className={missing ? "department-backup" : "portrait-"+section}
      onError={() => setMissing(true)} /> : <Shirt className="cover-icon"/>}
  </div>;
}

function FilePhotos({fonts, slides}: {fonts:boolean;slides:Slide[]}) {
  return <div className="file-pair" aria-hidden="true">
    {fonts ? <>
      <DepartmentPhoto section="fonts" slides={slides}/>
      <DepartmentPhoto section="patch" slides={slides}/>
    </> : covers.digital.map((src,i)=>
      <CatalogImage key={src} size={480} src={src} alt="" loading="lazy"
        onError={e=>{
          const substitute=slides[i]?.src;
          if(substitute && e.currentTarget.getAttribute("src")!==substitute) e.currentTarget.src=substitute;
        }}/>)}
  </div>;
}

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
function useReel(slides: Slide[], active: boolean, playing: boolean, interval = 950) {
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
            advance((next + 1) % photos.length, performance.now() + interval);
        }, Math.max(0, earliest - performance.now()));
      };
      image.src = preview;
    };
    if (index < 0 || index >= photos.length) advance(0, 0);
    else if (playing && photos.length > 1) advance((index+1)%photos.length, performance.now()+interval);
    return () => { stopped = true; clearTimeout(timer); };
    // index advances inside the same preload loop. Resume from the paused frame.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, playing, urls, interval]);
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

function Banner({section, vi, data, category}: {category?:ShopCategory; section: Department; vi: boolean; data?: HomePreviews}) {
  const hero = section === "sale";
  const files = section==="fonts"?collections["fonts-patches"]:section==="digital"?collections["shirt-art"]:undefined;
  const d = files || departments.find(d => d.key === section)!;
  const label = category && !hero && section!=="football" ? catalogName(category,vi?"vi":"en") : vi ? d.vi : d.en;
  const slides = slidesFor(section, data?.groups[section] || []);
  const photos = hero ? montage(section, slides, !!data) : [];
  const [mode, setMode] = useState<"off" | "play" | "pause">("off");
  const slide = useReel(slides, mode !== "off", mode === "play", hero ? 950 : 1450);
  const delay = React.useRef<number | undefined>(undefined);
  const clearDelay = () => window.clearTimeout(delay.current);
  useEffect(() => () => window.clearTimeout(delay.current), []);
  const start = () => {
    clearDelay();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (hero) setMode("play");
    else delay.current = window.setTimeout(() => setMode("play"), 350);
  };
  const stop = () => { clearDelay(); setMode("off"); };
  const touch = React.useRef<{x:number;y:number} | null>(null);
  const action = mode === "play" ? (vi ? "Tạm dừng" : "Pause") : (vi ? "Xem nhanh" : "Preview");
  const sale = data?.clearance;
  const stock = sale?.count ? sale.count + (vi ? " mẫu còn hàng" : " styles in stock")
    : sale ? (vi ? "Tạm hết hàng" : "Sold out") : (vi ? "Áo bóng đá" : "Football kits");
  return <div className={hero ? "shop-banner sale-hero" : "shop-banner"} data-tile={section} data-playing={mode!=="off"}
    onPointerEnter={e => { if (e.pointerType === "mouse") start(); }}
    onPointerLeave={e => { if (e.pointerType === "mouse") stop(); }}
    onTouchStart={e => {
      const finger = e.touches[0];
      touch.current = !hero && e.touches.length===1 ? {x:finger.clientX,y:finger.clientY} : null;
    }}
    onTouchCancel={()=>{ touch.current=null; }}
    onTouchEnd={e => {
      const from=touch.current;
      touch.current=null;
      if (!from || !e.changedTouches.length || e.touches.length) return;
      const finger=e.changedTouches[0];
      const dx=finger.clientX-from.x;
      if (Math.abs(dx)>36 && Math.abs(dx)>1.6*Math.abs(finger.clientY-from.y)) {
        e.currentTarget.querySelector("button")?.focus({preventScroll:true});
        if (dx<0) setMode("play"); else { stop(); e.currentTarget.querySelector("button")?.blur(); }
      }
    }}
    onKeyDown={e => { if (e.key === "Escape") stop(); }}
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) stop(); }}>
    <Link data-category={category?.slug} href={d.href} aria-label={files?label:undefined} onFocus={e => { if (e.target.matches(":focus-visible")) start(); }}>
      {hero && <Pitch/>}
      {hero && <div className="sale-copy">
        <span className="sale-stock">{stock}</span>
        <h1>{vi?"Áo thanh lý":"Kit sale"}</h1>
        <p>{sale?.min ? <>{vi ? "Chỉ từ " : "From "}<strong>{formatLocalizedPrice(sale.min,vi ? "vi" : "en")}</strong></>
          : (vi ? "Áo CLB & đội tuyển" : "Club & national teams")}</p>
        <span className="sale-shop">{vi ? "Chọn áo" : "Shop sale"} <ArrowRight size={18}/></span>
      </div>}
      <div className="shop-photos" data-previewing={!!slide}>
        {hero ? <PhotoStrip photos={photos} eager/> :
          section==="fonts" || section==="digital" ? <FilePhotos fonts={section==="fonts"} slides={slides}/> :
          <DepartmentPhoto section={section} slides={slides}/>}
        {slide && <div className="shop-reel" aria-hidden="true">
          <CatalogImage size={480} alt="" src={slide.src} loading="eager"/>
          {slide.item && <PreviewCaption item={slide.item} vi={vi}/>}
        </div>}
      </div>
      {files ? <div className="file-tile-copy">
        <strong>{label} <ArrowRight size={19} aria-hidden="true"/></strong>
        <span>{vi ? files.detailVi : files.detailEn}</span>
      </div> : !hero && <strong className="aisle-label">{label}</strong>}
    </Link>
    {!!slides.length && <button type="button" className="reel-toggle" aria-label={action+" · "+label} title={action}
      onClick={e => {
        clearDelay();
        e.currentTarget.focus({preventScroll:true});
        setMode(mode === "play" ? "pause" : "play");
      }}>
      {mode === "play" ? <Pause size={14} fill="currentColor"/> : <Play size={13} fill="currentColor"/>}
      <span>{action}</span>
    </button>}
  </div>;
}

function Wholesale({vi}: {vi: boolean}) {
  return <a className="shop-wholesale" data-category="si" href={wholesaleUrl} target="_blank" rel="noopener noreferrer">
    <Store size={24} aria-hidden="true" />
    <strong>{vi ? "Giá sỉ theo số lượng" : "Volume pricing"}</strong>
    <b>{vi ? "Sang shop sỉ" : "Wholesale shop"} <ArrowUpRight size={18} aria-hidden="true"/></b>
  </a>;
}

export function ShopTiles({vi, previews, categories}: {vi: boolean; previews?: HomePreviews; categories?:ShopCategory[]}) {
  const visible=new Set(publicDepartments(categories).map(d=>d.key));
  const physicalTiles=physical.filter(key=>visible.has(key));
  const showPhysical=physicalTiles.length>0 || categories?.some(c=>c.isActive!==false && c.type!=="digital" && c.slug!=="si" && c.slug!=="do-thanh-ly");
  return <div className="store-floor"><nav aria-label={vi ? "Danh mục sản phẩm" : "Shop by category"}>
    {visible.has("sale") && <Banner section="sale" category={tileCategory(categories,"sale")} vi={vi} data={previews}/>}
    {showPhysical && <section aria-labelledby="physical-heading">
      <div className="aisle-title">
        <h2 id="physical-heading">{vi ? "Sản phẩm vật lý" : "Physical products"}</h2>
        <Link href="/products?type=physical" aria-label={vi?"Xem tất cả sản phẩm vật lý":"All physical products"}>
          {vi ? "Xem tất cả" : "View all"} <ArrowRight size={17} aria-hidden="true"/>
        </Link>
      </div>
      <div className="shop-tiles physical-tiles">
        {physicalTiles.map(key =>
          <Banner key={key} section={key} category={tileCategory(categories,key)} vi={vi} data={previews}/>)}
      </div>
      <ShopCategories vi={vi} categories={categories} section="physical" skipTiles/>
    </section>}
    {visible.has("digital") && <section aria-labelledby="digital-heading">
      <div className="aisle-title">
        <h2 id="digital-heading">{vi ? "Sản phẩm digital" : "Digital products"}</h2>
        <Link href="/products?type=digital" aria-label={vi?"Xem tất cả sản phẩm digital":"All digital products"}>
          {vi ? "Xem tất cả" : "View all"} <ArrowRight size={17} aria-hidden="true"/>
        </Link>
      </div>
      <div className="shop-tiles download-tiles">
        <Banner section="fonts" vi={vi} data={previews}/>
        <Banner section="digital" vi={vi} data={previews}/>
      </div>
      <ShopCategories vi={vi} categories={categories} section="digital"/>
    </section>}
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
