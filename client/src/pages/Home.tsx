import { ProductCard } from "@/components/ProductCard";
import { useCatalogTabs } from "@/components/CatalogTabs";
import { Shelf, shelfItems } from "@/components/FootballShop";
import { departments } from "@/lib/departments";
import { useEffect, useState } from "react";
import { Link } from "wouter";
import StoreLayout from "@/components/StoreLayout";
import { getClientLanguage } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";

const order = ["football", "sale", "nameset", "patch", "print", "fonts", "digital"];
const aisles = [...departments].sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));

export default function Home() {
  const [lang, setLang] = useState(getClientLanguage);
  const products = trpc.store.products.useQuery({});
  const vi = lang === "vi";
  useEffect(() => {
    const syncLanguage = () => setLang(getClientLanguage());
    window.addEventListener("dhlstores-language-detected", syncLanguage);
    return () => window.removeEventListener("dhlstores-language-detected", syncLanguage);
  }, []);

  const newest = [...(products.data ?? [])].sort((a, b) =>
    new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime() || b.id - a.id);
  const shelves = aisles.map(department => ({ department, items: shelfItems(newest, department) }));
  const kits = shelves.find(s => s.department.key === "football")!;
  const groups = useCatalogTabs(kits.items, "home", vi);
  const hasStock = shelves.some(s => s.items.length > 0);
  const pairSmallShelves = ["patch", "print"].every(key => {
    const count = shelves.find(s => s.department.key === key)?.items.length ?? 0;
    return count > 0 && count <= (key === "patch" ? 3 : 1);
  });

  return (
    <StoreLayout>
      <div className="store-floor">
        <h1 className="sr-only">{vi ? "ĐHL Sports · Cửa hàng bóng đá" : "ĐHL Sports · Football shop"}</h1>
        {products.isLoading && <div className="merch-loading" role="status" aria-label={vi ? "Đang tải áo" : "Loading kits"}>
          <div /><div /><div />
        </div>}
        {products.isError && <button className="my-8 underline" onClick={() => void products.refetch()}>{vi ? "Tải lại sản phẩm" : "Retry loading products"}</button>}
        {products.isSuccess && !hasStock && <Link href="/products" className="my-8 underline">{vi ? "Xem tất cả sản phẩm" : "All products"}</Link>}
        {shelves.map(({ department, items }) => {
          if (!items.length) return null;
          const football = department.key === "football";
          const rows = football ? groups.items : items;
          const paired = pairSmallShelves && ["patch", "print"].includes(department.key);
          return (
            <div key={department.key} className={paired ? "paired-" + department.key : "whole-shelf"}>
              <Shelf vi={vi} department={department} filters={football && groups.tabs} count={rows.length} compact={paired}>
                {rows.map((product, index) => (
                  <ProductCard key={product.id} product={product} lang={lang} eager={football && index < 3}
                    supplemental={department.key === "sale" && product.clearanceSizes &&
                      <span className="text-xs text-slate-600">{vi ? "Cỡ còn" : "Sizes"} {Object.keys(product.clearanceSizes).join(", ")}</span>}
                  />
                ))}
              </Shelf>
            </div>
          );
        })}
      </div>
    </StoreLayout>
  );
}
