import StoreLayout from "@/components/StoreLayout";
import { Button } from "@/components/ui/button";
import { catalogName } from "@/lib/catalogLocale";
import { formatLocalizedPrice } from "@/lib/pricing";
import { getClientLanguage } from "@/lib/i18n";
import { getPublicImageUrl } from "@/lib/image";
import { trpc } from "@/lib/trpc";
import { AlertCircle, ArrowRight, Home } from "lucide-react";
import { Link } from "wouter";

export default function NotFound() {
  const lang = getClientLanguage();
  const productsQuery = trpc.store.products.useQuery({}, { staleTime: 60_000 });
  const featuredProducts = (productsQuery.data || []).filter(product => product.featured).slice(0, 4);

  return (
    <StoreLayout>
      <main className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <section className="relative overflow-hidden rounded-2xl border border-slate-800 bg-[#0b1220] p-7 text-center text-white shadow-xl sm:p-12">
          <div className="pointer-events-none absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.08)_1px,transparent_1px)] [background-size:24px_24px]" />
          <div className="relative">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-white/10 text-sky-300"><AlertCircle className="h-8 w-8" /></div>
            <p className="mt-5 text-[10px] font-black uppercase tracking-[0.22em] text-sky-300">DHL Stores · Resource Library</p>
            <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">404</h1>
            <h2 className="mt-2 text-xl font-black sm:text-2xl">{lang === "vi" ? "Trang này không tồn tại" : "This page could not be found"}</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300">{lang === "vi" ? "Liên kết có thể đã thay đổi hoặc nội dung đã được chuyển sang địa chỉ mới. Hãy quay lại trang chủ hoặc chọn sản phẩm nổi bật bên dưới." : "The link may have changed or the content may have moved. Return home or choose a featured product below."}</p>
            <Link href="/"><Button className="mt-6 bg-sky-500 px-5 font-black text-slate-950 hover:bg-sky-400"><Home className="mr-2 h-4 w-4" />{lang === "vi" ? "Về trang chủ" : "Go home"}</Button></Link>
          </div>
        </section>

        {featuredProducts.length > 0 && <section className="mt-8" aria-label={lang === "vi" ? "Sản phẩm nổi bật gợi ý" : "Featured product suggestions"}>
          <div className="mb-3 flex items-end justify-between gap-3"><div><p className="text-[10px] font-black uppercase tracking-[0.18em] text-sky-700">DHL Stores</p><h2 className="mt-1 text-xl font-black text-slate-900">{lang === "vi" ? "Sản phẩm nổi bật" : "Featured products"}</h2></div><Link href="/products" className="inline-flex items-center gap-1 text-xs font-black text-sky-700 hover:text-sky-900">{lang === "vi" ? "Xem tất cả" : "View all"}<ArrowRight className="h-3.5 w-3.5" /></Link></div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{featuredProducts.map(product => <Link key={product.id} href={`/product/${product.slug}`} className="group min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md"><div className="aspect-square overflow-hidden bg-slate-50">{product.image ? <img src={getPublicImageUrl(product.image)} alt={catalogName(product, lang)} loading="lazy" decoding="async" className="h-full w-full object-contain transition duration-200 group-hover:scale-105" /> : <div className="grid h-full place-items-center text-xs font-black text-sky-500">DHL</div>}</div><div className="p-3"><p className="line-clamp-2 text-xs font-black leading-snug text-slate-900 group-hover:text-sky-700">{catalogName(product, lang)}</p><p className="mt-1 text-xs font-black text-sky-700">{formatLocalizedPrice(Number(product.price), lang, product.priceUsd)}</p></div></Link>)}</div>
        </section>}
      </main>
    </StoreLayout>
  );
}
