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

  return (
    <StoreLayout>
      <div className="bg-[#f7f7f2]">
        {clearanceCount > 0 && (
          <Link href="/product/thanh-ly" className="block bg-[#b71f24] text-white hover:bg-[#a5171a]">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
              <span className="flex items-center gap-2 text-sm font-semibold">
                <Flame aria-hidden="true" className="h-5 w-5 shrink-0 fill-yellow-300 text-yellow-300" />
                <strong className="text-base text-yellow-200">Thanh Lý</strong>
                <span className="text-white/90">· {vi ? `${clearanceCount} mẫu áo` : `${clearanceCount} kits`}</span>
              </span>
              <span className="flex shrink-0 items-center gap-1.5 text-sm font-semibold">{vi ? "Xem mẫu" : "View kits"} <ArrowRight aria-hidden="true" className="h-4 w-4" /></span>
            </div>
          </Link>
        )}

        <section className="border-b border-stone-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-5 sm:px-8 sm:py-7 md:flex md:items-center md:justify-between md:gap-4">
            <h1 className="max-w-4xl text-3xl font-black leading-[1.1] tracking-tight text-slate-950 sm:text-4xl">
              {vi ? "Quần áo bóng đá" : "Football kits"}
            </h1>
            <form className="mt-4 md:mt-0 md:w-1/2 flex max-w-2xl items-center gap-2 rounded-xl border border-stone-300 bg-[#f7f7f2] p-1.5 pl-3 focus-within:ring-2 focus-within:ring-slate-700" onSubmit={event => {
              event.preventDefault();
              const query = search.trim();
              navigate(query ? `/products?department=football&search=${encodeURIComponent(query)}` : "/products?department=football");
            }}>
              <Search aria-hidden="true" className="h-5 w-5 shrink-0 text-slate-500" />
              <input type="search" value={search} onChange={event => setSearch(event.target.value)} aria-label={vi ? "Tìm sản phẩm" : "Search products"} placeholder={vi ? "Tìm áo, tên cầu thủ, SKU…" : "Search kits, player names, SKUs…"} className="min-w-0 flex-1 bg-transparent text-base outline-none" />
              <button className="min-h-10 rounded-lg bg-slate-950 px-4 text-sm font-bold text-white hover:bg-slate-700">{vi ? "Tìm" : "Search"}</button>
            </form>
          </div>
        </section>

        <section aria-labelledby="new-products-title" className="mx-auto max-w-7xl px-4 py-5 sm:px-8 sm:py-7">
          <div className="mb-4 flex items-center justify-between gap-3 sm:mb-6">
            <h2 id="new-products-title" className="text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">{vi ? "Mẫu áo mới" : "New arrivals"}</h2>
            <Link href="/products?department=football" className="flex min-h-10 shrink-0 items-center gap-1 text-sm font-semibold text-slate-800 hover:underline">{vi ? "Xem tất cả" : "View all"} <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
          </div>
          {!products.isLoading && groups.tabs}
          {products.isLoading && <HomeSkeleton />}
          {products.isError && <button className="rounded-lg border border-stone-300 bg-white px-4 py-2 font-semibold" onClick={() => void products.refetch()}>{vi ? "Tải lại sản phẩm" : "Retry loading products"}</button>}
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {groups.items.slice(0,8).map(product => {
              const name = catalogName(product, lang);
              const placeholder = getProductImagePlaceholder(name);
              return <Link key={product.id} href={`/product/${product.slug}`} className="group flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white hover:border-slate-500 focus-visible:outline-offset-4">
                <img src={getPublicImageUrl(product.image) || placeholder} alt={name} loading="lazy" decoding="async" className="aspect-square w-full bg-stone-50 object-contain" onError={event => {
                  if (event.currentTarget.getAttribute("src") !== placeholder) event.currentTarget.src = placeholder;
                }} />
                <div className="flex flex-1 flex-col justify-between gap-2 p-3 sm:p-4">
                  <h3 className="line-clamp-2 text-sm font-semibold leading-snug group-hover:underline sm:text-base">{name}</h3>
                  <p className="text-base font-extrabold text-slate-950">{formatLocalizedPrice(Number(product.price), lang, product.priceUsd)}</p>
                </div>
              </Link>;
            })}
          </div>
        </section>
      </div>
    </StoreLayout>
  );
}
