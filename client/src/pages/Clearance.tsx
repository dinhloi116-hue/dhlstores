import { useCatalogTabs } from "@/components/CatalogTabs";
import { useEffect } from "react";
import { ArrowLeft, Flame } from "lucide-react";
import { Link } from "wouter";
import StoreLayout from "@/components/StoreLayout";
import { catalogName } from "@/lib/catalogLocale";
import { getClientLanguage } from "@/lib/i18n";
import { getProductImagePlaceholder, getPublicImageUrl } from "@/lib/image";
import { formatLocalizedPrice } from "@/lib/pricing";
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
            {groups.items.map(product => {
              const name = catalogName(product, lang);
              const placeholder = getProductImagePlaceholder(name);
              return (
                <li key={product.id} className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-orange-200">
                  <Link href={"/product/"+product.slug} className="group flex h-full flex-col focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-600">
                  <div className="relative">
                  <img
                    src={getPublicImageUrl(product.image) || placeholder}
                    alt={name}
                    loading="lazy"
                    decoding="async"
                    className="aspect-square w-full bg-white object-contain"
                    onError={event => {
                      if (event.currentTarget.getAttribute("src") !== placeholder) event.currentTarget.src = placeholder;
                    }}
                  />
                  <span className="absolute bottom-2 right-2 rounded-full bg-slate-950/80 px-2 py-1 text-xs font-semibold text-white">{isVietnamese?"Xem ảnh":"Photos"} ↗</span>
                  </div>
                  <div className="flex flex-1 flex-col p-3 sm:p-4">
                    <h2 className="text-sm font-bold text-slate-900 sm:text-base">{name}</h2>
                    <p className="mt-1 text-base font-black text-rose-700 sm:text-lg">{formatLocalizedPrice(Number(product.price), lang, product.priceUsd)}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-1 text-xs font-bold">
                      {product.clearanceSizes && <span className="text-slate-500">Size</span>}
                      {Object.entries(product.clearanceSizes ?? {}).map(([size,n])=><span key={size} className="rounded-md bg-emerald-50 px-2 py-1 text-emerald-900">{size} × {n}</span>)}
                    </div>
                    <span className="mt-auto pt-3 text-xs font-bold text-rose-800 group-hover:underline">{isVietnamese?"Xem chi tiết & chọn size":"View details & sizes"} →</span>
                  </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </main>
    </StoreLayout>
  );
}
