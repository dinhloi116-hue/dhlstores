import { ProductCard } from "@/components/ProductCard";
import { useCatalogTabs } from "@/components/CatalogTabs";
import FootballShop from "@/components/FootballShop";
import { isKit } from "@/lib/departments";
import { useEffect, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { Link, useLocation } from "wouter";
import StoreLayout from "@/components/StoreLayout";
import { getClientLanguage } from "@/lib/i18n";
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

  const clearanceCount = products.data?.filter(p => p.categorySlug === "do-thanh-ly").length;
  const newest = (products.data ?? [])
    .filter(isKit)
    .sort((a, b) => new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime() || b.id - a.id);
  const groups = useCatalogTabs(newest, "home", vi);

  return (
    <StoreLayout>
      <div className="mx-auto max-w-7xl px-3 pt-2 sm:px-6 lg:px-8 lg:pt-4">
        <form role="search" className="mb-3 flex items-center gap-2 rounded-lg bg-slate-100 py-1 pl-3 pr-1 focus-within:ring-2 focus-within:ring-blue-700 xl:hidden"
          onSubmit={event => {
            event.preventDefault();
            const term = search.trim();
            navigate(term ? "/products?search=" + encodeURIComponent(term) : "/products");
          }}>
          <Search aria-hidden="true" className="size-5 text-slate-500"/>
          <input type="search" aria-label={vi ? "Tìm sản phẩm" : "Search products"} className="min-w-0 flex-1 outline-none"
            placeholder={vi ? "Tìm áo, đội bóng, SKU…" : "Find a kit, team or SKU…"} value={search} onChange={e => setSearch(e.target.value)}/>
          <button className="rounded-md bg-slate-950 px-5 py-2.5 text-sm font-bold text-white">{vi ? "Tìm" : "Search"}</button>
        </form>
        <FootballShop vi={vi} clearanceCount={clearanceCount} />
        <section aria-labelledby="new-products-title" className="kit-shelf py-6 sm:py-9">
          <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4">
            <h2 id="new-products-title" className="store-heading">{vi ? "Áo đấu mới nhất" : "Latest kits"}</h2>
            <Link href="/products?department=football" className="flex min-h-10 shrink-0 items-center gap-1 text-xs font-bold hover:underline sm:text-sm">
              {vi ? "Xem tất cả" : "View all"} <ArrowRight aria-hidden="true" size={16} />
            </Link>
          </div>
          {!!newest.length && groups.tabs}
          {products.isError && <button className="rounded-lg border border-stone-300 bg-white px-4 py-2 font-semibold" onClick={() => void products.refetch()}>{vi ? "Tải lại sản phẩm" : "Retry loading products"}</button>}
          {products.isSuccess && !newest.length && <Link href="/products" className="underline">{vi ? "Xem sản phẩm ở các gian khác" : "Explore other departments"}</Link>}
          <div aria-busy={products.isLoading} className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">
            {products.isLoading && Array.from({ length: 5 }, (_, i) => <div key={i} className="aspect-[3/4] rounded-xl bg-slate-100 motion-safe:animate-pulse" />)}
            {groups.items.map((product, index) => <ProductCard key={product.id} product={product} lang={lang} eager={index < 4} />)}
          </div>
        </section>
      </div>
    </StoreLayout>
  );
}
