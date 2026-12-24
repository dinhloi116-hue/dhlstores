import { ProductCard } from "@/components/ProductCard";
import { useCatalogTabs } from "@/components/CatalogTabs";
import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";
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
      <div className="mx-auto min-h-screen max-w-7xl px-3 pb-12 pt-5 sm:px-8">
        <header className="mb-5">
          <Link href="/" className="inline-flex items-center gap-1 text-sm hover:underline">
            <ArrowLeft aria-hidden="true" size={16} />{isVietnamese ? "Về trang chủ" : "Back to home"}
          </Link>
          <h1 className="mt-3 text-2xl font-bold text-red-800 sm:text-3xl">
            {isVietnamese ? "Áo thanh lý" : "Clearance shirts"}
          </h1>
          {!!products.length && <p className="mt-1 text-sm text-slate-600">{isVietnamese ? products.length+" mẫu áo còn hàng" : products.length+" shirts in stock"}</p>}
        </header>
        <div>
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
      </div>
    </StoreLayout>
  );
}