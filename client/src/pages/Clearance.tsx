import { ProductCard } from "@/components/ProductCard";
import { useCatalogTabs, CatalogToolbar } from "@/components/CatalogTabs";
import { useEffect, useState } from "react";
import StoreLayout from "@/components/StoreLayout";
import { getClientLanguage } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";

import { sizeKey } from "@shared/size-charts";

const order = ["XXS","XS","S","M","L","XL","2XL","3XL","4XL","5XL","6XL"];
function rank(value:string) {
  const index = order.indexOf(sizeKey(value));
  return index < 0 ? order.length : index;
}

export default function Clearance() {
  const [lang,setLang] = useState(getClientLanguage);
  const [size,setSize] = useState("");
  useEffect(()=>{
    const sync=()=>setLang(getClientLanguage());
    window.addEventListener("dhlstores-language-detected",sync);
    return ()=>window.removeEventListener("dhlstores-language-detected",sync);
  },[]);
  const isVietnamese = lang === "vi";
  const productsQuery = trpc.store.products.useQuery({});
  const products = (productsQuery.data ?? [])
    .filter(product => product.categorySlug === "do-thanh-ly")
    .sort((a, b) => b.id - a.id);

  const sizes = [...new Set<string>(products.flatMap(product =>
    Object.entries(product.clearanceSizes ?? {}).filter(([,n]) => Number(n)>0).map(([key])=>key)
  ))].sort((a,b) => rank(a)-rank(b) || a.localeCompare(b,"vi",{numeric:true}));
  const sizeChoices = sizes.map(value => <button type="button" className="facet-choice" key={value}
    aria-pressed={value===size} onClick={()=>setSize(value===size?"":value)}>{value}</button>);
  const groups = useCatalogTabs(products.filter(p=>!size || Number(p.clearanceSizes?.[size])>0),"sale",isVietnamese);
  const reset = ()=>{groups.reset();setSize("")};
  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Thanh Lý Áo Bóng Đá | DHL Stores";
    return () => { document.title = previousTitle; };
  }, []);

  return (
    <StoreLayout>
      <div className="catalog-page">
        <CatalogToolbar title={isVietnamese?"Áo thanh lý":"Clearance shirts"} vi={isVietnamese}
          busy={productsQuery.isLoading} count={groups.items.length} reset={reset} quickTeams={groups.quickTeams}
          quickSizes={sizes.length>0 && <div className="size-strip" role="group" aria-label={isVietnamese?"Chọn nhanh size":"Quick size filter"}>{sizeChoices}</div>}
          selected={[...groups.selected,...(size?["Size "+size]:[])]}>
          {!!sizes.length && <fieldset><legend>Size</legend>
            <div className="facet-choices">{sizeChoices}</div>
          </fieldset>}
          {groups.tabs}
        </CatalogToolbar>
        <div>
          {productsQuery.isLoading && <p role="status">{isVietnamese ? "Đang tải mẫu thanh lý…" : "Loading clearance kits…"}</p>}
          {productsQuery.isError && <button type="button" onClick={() => void productsQuery.refetch()} className="rounded-lg bg-white px-4 py-2 font-semibold text-rose-800 ring-1 ring-orange-200">{isVietnamese ? "Tải lại mẫu thanh lý" : "Retry loading clearance kits"}</button>}
          {productsQuery.isSuccess && products.length === 0 && <p>{isVietnamese ? "Hiện chưa có mẫu thanh lý." : "There are no clearance kits right now."}</p>}
          <ul className="merch-grid clearance-grid">
            {groups.items.map((product,index) => <li key={product.id} className="min-w-0">
              <ProductCard eager={index<4} product={product} lang={lang} supplemental={
                <div className="flex flex-wrap items-center gap-1 text-xs font-bold">
                  {product.clearanceSizes && <span className="text-slate-500">Size</span>}
                  {Object.entries(product.clearanceSizes ?? {}).filter(([,n])=>Number(n)>0).sort(([a],[b])=>rank(a)-rank(b)).map(([size,n])=><span key={size} className="rounded-md bg-emerald-50 px-2 py-1 text-emerald-900">{size} × {String(n)}</span>)}
                </div>
              } />
            </li>)}
          </ul>
        </div>
      </div>
    </StoreLayout>
  );
}