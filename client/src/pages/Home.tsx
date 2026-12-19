import { ProductShare } from "@/components/ProductShare";
import {CollectionCover,collectionPhotos} from "@/components/CollectionCover";
import { useCatalogTabs } from "@/components/CatalogTabs";
import { isKit } from "@/lib/departments";
import { useEffect, useState } from "react";
import { ArrowRight, Flame, Search } from "lucide-react";
import { Link, useLocation } from "wouter";
import StoreLayout from "@/components/StoreLayout";
import { HomeSkeleton } from "@/components/StorefrontSkeletons";
import { catalogName } from "@/lib/catalogLocale";
import { getClientLanguage } from "@/lib/i18n";
import { getProductImagePlaceholder, getPublicImageUrl } from "@/lib/image";
import { formatLocalizedPrice } from "@/lib/pricing";
import { trpc } from "@/lib/trpc";

export default function Home() {
  const [lang, setLang] = useState(getClientLanguage);
  const [search, setSearch] = useState("");
  const [, navigate] = useLocation();
  const products = trpc.store.products.useQuery({});

  const vi = lang === "vi";

  useEffect(() => {
    const syncLanguage = () => setLang(getClientLanguage());
    window.addEventListener("dhlstores-language-detected", syncLanguage);
    return () => window.removeEventListener("dhlstores-language-detected", syncLanguage);
  }, []);

  const clearance = (products.data ?? []).filter(product => product.categorySlug === "do-thanh-ly").sort((a,b) => b.id - a.id);
  const newest = (products.data ?? [])
    .filter(isKit)
    .sort((a, b) => new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime() || b.id - a.id);
  const groups = useCatalogTabs(newest,"home",vi);

  const cover = clearance.find(item => item.image)?.image;
  return (
    <StoreLayout>
      <div className="mx-auto max-w-7xl px-3 pt-3 sm:px-6 lg:px-8 lg:pt-5">
        <form className="mb-3 flex items-center gap-2 rounded-full bg-slate-100 py-1 pl-4 pr-1 focus-within:ring-2 focus-within:ring-blue-700 xl:hidden" onSubmit={event=>{
          event.preventDefault();
          navigate("/products?department=football&search="+encodeURIComponent(search.trim()));
        }}>
          <Search className="size-5 text-slate-500"/>
          <input type="search" aria-label={vi?"Tìm áo":"Search kits"} className="min-w-0 flex-1 outline-none" placeholder={vi?"Tìm áo, cầu thủ, đội bóng…":"Find a kit, player or team…"} value={search} onChange={e=>setSearch(e.target.value)}/>
          <button className="rounded-full bg-slate-950 px-5 py-2.5 text-sm font-bold text-white">{vi?"Tìm":"Search"}</button>
        </form>
        <Link href="/product/thanh-ly" className="group relative isolate flex min-h-56 items-center overflow-hidden rounded-2xl bg-red-800 px-5 py-7 text-white sm:min-h-72 sm:px-10 lg:min-h-[370px] lg:px-16">
          <img src={cover ? getPublicImageUrl(cover) : "/clearance/2026-12-13/20.webp"} alt="" fetchPriority="high"
            onError={e => { if (!e.currentTarget.src.endsWith("/20.webp")) e.currentTarget.src="/clearance/2026-12-13/20.webp"; }}
            className="absolute inset-y-0 right-0 -z-20 h-full w-[58%] object-cover transition duration-500 group-hover:scale-105 lg:object-contain"/>
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(105deg,#710717_0%,#de1827_39%,transparent_65%)]"/>
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-yellow-300 px-3 py-1 text-xs font-black tracking-widest text-red-950"><Flame className="size-4 fill-orange-500"/>SALE</span>
            <h1 className="mt-3 text-[clamp(1.65rem,8vw,6.5rem)] font-black uppercase italic leading-none tracking-tighter">{vi?"Thanh lý":"Clearance"}</h1>
            <p className="mt-2 text-xs font-bold sm:text-lg">{clearance.length || ""} {vi?"mẫu áo bóng đá":"football kits"}</p>
            <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-bold text-red-900 sm:text-sm">{vi?"Xem áo thanh lý":"Shop clearance"}<ArrowRight className="size-4"/></span>
          </div>
        </Link>
        <section aria-labelledby="new-products-title" className="py-6 sm:py-9">
          <div className="mb-4 flex items-center justify-between gap-3 sm:mb-6">
            <h2 id="new-products-title" className="text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">{vi ? "Quần áo bóng đá" : "Football kits"}</h2>
            <Link href="/products?department=football" className="flex min-h-10 shrink-0 items-center gap-1 text-sm font-semibold text-slate-800 hover:underline">{vi ? "Xem tất cả" : "View all"} <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
          </div>
          {!products.isLoading && groups.tabs}
          {products.isLoading && <HomeSkeleton />}
          {products.isError && <button className="rounded-lg border border-stone-300 bg-white px-4 py-2 font-semibold" onClick={() => void products.refetch()}>{vi ? "Tải lại sản phẩm" : "Retry loading products"}</button>}
          <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">
            {groups.items.map(product => {
              const name = catalogName(product, lang);
              const photos=collectionPhotos(product);
              const placeholder = getProductImagePlaceholder(name);
              return <div key={product.id} className="relative min-w-0"><Link href={`/product/${product.slug}`} className="group flex h-full flex-col overflow-hidden rounded-xl bg-white focus-visible:outline-offset-4">
                {photos.length ? <CollectionCover photos={photos} name={name}/> : <img src={getPublicImageUrl(product.image) || placeholder} alt={name} loading="lazy" decoding="async" className="aspect-square w-full rounded-xl bg-stone-50 object-contain transition group-hover:brightness-95" onError={event => {
                  if (event.currentTarget.getAttribute("src") !== placeholder) event.currentTarget.src = placeholder;
                }} />}
                <div className="flex flex-1 flex-col justify-between gap-1 pt-3">
                  <h3 className="line-clamp-2 text-sm font-semibold leading-snug group-hover:underline sm:text-base">{name}</h3>
                  <p className="flex min-h-9 items-center pr-10 text-base font-extrabold text-blue-700 sm:text-lg">{formatLocalizedPrice(Number(product.price), lang, product.priceUsd)}</p>
                </div>
              </Link><div className="absolute bottom-0 right-0 z-20"><ProductShare compact slug={product.slug} image={product.image} name={name} vi={vi}/></div></div>;
            })}
          </div>
        </section>
      </div>
    </StoreLayout>
  );
}
