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

  const clearanceCount = (products.data ?? []).filter(product => product.categorySlug === "do-thanh-ly").length;
  const newest = (products.data ?? [])
    .filter(isKit)
    .sort((a, b) => new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime() || b.id - a.id);
  const groups = useCatalogTabs(newest,"home",vi);

  const hero = newest.find(p=>p.id===570001);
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
        <div className="grid gap-3 lg:grid-cols-[2.2fr_1fr]">
          <Link href={hero?"/product/"+hero.slug:"/products?department=football"} className="kit-hero group relative isolate flex min-h-52 items-center overflow-hidden rounded-2xl bg-[#081631] px-5 py-7 text-white sm:min-h-72 sm:px-10 lg:min-h-[350px]">
            <img src="/store/23.webp" fetchPriority="high" alt="Arsenal 2011/12 Away" className="absolute inset-y-0 right-0 -z-20 h-full w-[60%] object-cover transition duration-500 group-hover:scale-105"/>
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#081631_24%,#081631_40%,transparent_77%)]"/>
            <div><p className="text-[10px] font-bold tracking-[.18em] text-cyan-300 sm:text-xs">RETRO / 2011–12</p>
              <h1 className="mt-3 text-[clamp(2rem,6vw,4.7rem)] font-black uppercase italic leading-[.94] tracking-tighter">Arsenal<br/>Away</h1>
              <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-bold text-slate-950 sm:text-sm">{vi?"Xem mẫu áo":"Shop the kit"}<ArrowRight className="size-4"/></span>
            </div>
          </Link>
          <Link href="/product/thanh-ly" className="relative isolate flex items-center justify-between overflow-hidden rounded-2xl bg-[#ac1626] px-4 py-3 text-white lg:flex-col lg:items-start lg:justify-end lg:p-6">
            <img alt="" className="absolute inset-0 -z-20 hidden h-full w-full object-cover lg:block" src="/clearance/2026-12-13/20.webp"/>
            <div className="absolute inset-0 -z-10 hidden bg-gradient-to-t from-black/90 via-black/20 to-transparent lg:block"/>
            <div><strong className="flex items-center gap-1 text-lg font-black italic uppercase lg:text-4xl"><Flame className="size-5 fill-yellow-300 text-yellow-300"/>{vi?"Thanh lý":"Clearance"}</strong>
            <p className="text-xs lg:mt-2 lg:text-sm">{clearanceCount || ""} {vi?"mẫu áo · Số lượng có hạn":"kits · Limited stock"}</p></div>
            <span className="flex items-center gap-2 text-sm font-bold lg:mt-4">{vi?"Xem ngay":"Shop sale"}<ArrowRight className="size-4"/></span>
          </Link>
        </div>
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
              const placeholder = getProductImagePlaceholder(name);
              return <Link key={product.id} href={`/product/${product.slug}`} className="group flex flex-col overflow-hidden rounded-xl bg-white focus-visible:outline-offset-4">
                <img src={getPublicImageUrl(product.image) || placeholder} alt={name} loading="lazy" decoding="async" className="aspect-square w-full rounded-xl bg-stone-50 object-contain transition group-hover:brightness-95" onError={event => {
                  if (event.currentTarget.getAttribute("src") !== placeholder) event.currentTarget.src = placeholder;
                }} />
                <div className="flex flex-1 flex-col justify-between gap-1 pt-3">
                  <h3 className="line-clamp-2 text-sm font-semibold leading-snug group-hover:underline sm:text-base">{name}</h3>
                  <p className="text-lg font-extrabold text-blue-700">{formatLocalizedPrice(Number(product.price), lang, product.priceUsd)}</p>
                </div>
              </Link>;
            })}
          </div>
        </section>
      </div>
    </StoreLayout>
  );
}
