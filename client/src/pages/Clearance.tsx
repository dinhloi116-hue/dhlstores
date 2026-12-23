import { ProductCard } from "@/components/ProductCard";
import { useCatalogTabs } from "@/components/CatalogTabs";
import { useEffect } from "react";
import { ArrowLeft, Flame } from "lucide-react";
import { Link } from "wouter";
import StoreLayout from "@/components/StoreLayout";
import { getClientLanguage } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";

export default function Clearance() {
  const lang = getClientLanguage();
  const isVietnamese = lang === "vi";
  const productsQuery = trpc.store.products.useQuery({});
  const products = (productsQuery.data ?? [])
    .filter(product => product.categorySlug === "do-thanh-ly")
    .sort((a, b) => b.id - a.id);

  const groups = useCatalogTabs(products,"sale",isVietnamese);
  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Thanh Lý Áo Bóng Đá | DHL Stores";
    return () => { document.title = previousTitle; };
  }, []);

  return (
    <StoreLayout>
      <main className="min-h-screen bg-orange-50 pb-12">
        <header className="bg-gradient-to-br from-rose-800 via-red-600 to-orange-600 px-4 py-8 text-white sm:px-8">
          <div className="mx-auto max-w-7xl">
            <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold">
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              {isVietnamese ? "Về trang chủ" : "Back to home"}
            </Link>
            <h1 className="mt-4 flex items-center gap-3 text-5xl font-black uppercase text-yellow-200 sm:text-7xl">
              <Flame aria-hidden="true" className="h-10 w-10 fill-yellow-300 text-yellow-300 sm:h-14 sm:w-14" />
              {isVietnamese ? "Thanh lý" : "Clearance"}
            </h1>
            {products.length > 0 && <p className="mt-2 text-sm font-semibold">{isVietnamese ? `${products.length} mẫu áo bóng đá giá thanh lý` : `${products.length} football kits on clearance`}</p>}
          </div>
        </header>
        <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-8">
          {productsQuery.isLoading && <p role="status">{isVietnamese ? "Đang tải mẫu thanh lý…" : "Loading clearance kits…"}</p>}
          {productsQuery.isError && <button type="button" onClick={() => void productsQuery.refetch()} className="rounded-lg bg-white px-4 py-2 font-semibold text-rose-800 ring-1 ring-orange-200">{isVietnamese ? "Tải lại mẫu thanh lý" : "Retry loading clearance kits"}</button>}
          {productsQuery.isSuccess && products.length === 0 && <p>{isVietnamese ? "Hiện chưa có mẫu thanh lý." : "There are no clearance kits right now."}</p>}
          {!productsQuery.isLoading && groups.tabs}
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {groups.items.map(product => <li key={product.id} className="min-w-0">
              <ProductCard product={product} lang={lang} supplemental={
                <div className="flex flex-wrap items-center gap-1 text-xs font-bold">
                  {product.clearanceSizes && <span className="text-slate-500">Size</span>}
                  {Object.entries(product.clearanceSizes ?? {}).map(([size,n])=><span key={size} className="rounded-md bg-emerald-50 px-2 py-1 text-emerald-900">{size} × {n}</span>)}
                </div>
              } />
            </li>)}
          </ul>
        </div>
      </main>
    </StoreLayout>
  );
}
