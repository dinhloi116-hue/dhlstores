import { CatalogImage } from "@/components/CatalogImage";
import { ProductCard, productCardGallery, catalogPriceLabel } from "@/components/ProductCard";
import { ProductSku } from "@/components/ProductSku";
import { catalogSeo } from "../../../shared/catalog-seo";
import { digitalOffer } from "../../../shared/store-promotions";
import { useCatalogTabs } from "@/components/CatalogTabs";
import { departments, kitCategories, isKit, isApparel } from "@/lib/departments";
import { useState, useEffect, useMemo } from "react";
import { toast } from "sonner";
import StoreLayout from "@/components/StoreLayout";
import { trpc } from "@/lib/trpc";
import { Link, useLocation, useSearch } from "wouter";
import { translations, getClientLanguage, Language } from "@/lib/i18n";
import { catalogDescription, catalogName } from "@/lib/catalogLocale";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, Search, Filter, Eye, ShoppingCart, Zap } from "lucide-react";
import { getProductImagePlaceholder, getStoragePreviewFallback } from "@/lib/image";
import { localizedPriceUsd } from "@/lib/pricing";
import { dispatchFirstCartAdd } from "@/lib/cart-events";

export default function Products({ wholesaleOnly = false }: any) {
  const [lang, setLang] = useState<Language>(getClientLanguage());

  useEffect(() => {
    const interval = setInterval(() => {
      const current = getClientLanguage();
      if (current !== lang) setLang(current);
    }, 500);
    return () => clearInterval(interval);
  }, [lang]);

  const t = translations[lang];
  const addToCartMutation = trpc.store.addToCart.useMutation({
    onError: error => toast.error(error.message),
  });
  const [, navigate] = useLocation();
  const handleQuickAdd = (product: (typeof products)[number]) => {
    if (isApparel(product)) return navigate("/product/" + product.slug);
    if (!Number(product.price) || Number(product.price) <= 0) { toast.error(lang === 'vi' ? 'Sản phẩm chưa có giá bán' : 'This product has no active price'); return; }
    addToCartMutation.mutate({ productId: product.id, quantity: 1 }, { onSuccess: () => { dispatchFirstCartAdd({ productName: catalogName(product, lang), itemCount: 1 }); toast.success(lang === 'vi' ? 'Đã thêm nhanh vào giỏ hàng' : 'Added to cart', { icon: <CatalogImage size={160} src={product.image} alt="" className="h-8 w-8 rounded object-cover" /> }); } });
  };

  const routeSearch = useSearch();
  useEffect(() => {
    if (wholesaleOnly) return;
    const {title, description, canonical} = catalogSeo(routeSearch, lang === "en");
    document.title = title;
    document.querySelector('link[rel="canonical"]')?.setAttribute("href",canonical);
    for (const [key,value] of Object.entries({description,"og:title":title,"og:description":description,"og:type":"website","og:url":canonical,"twitter:title":title,"twitter:description":description})) {
      document.querySelector('meta[name="'+key+'"],meta[property="'+key+'"]')?.setAttribute("content",value);
    }
  },[routeSearch,lang,wholesaleOnly]);
  const searchParams = new URLSearchParams(routeSearch);
  const department = wholesaleOnly ? undefined : departments.find(d => (d.id || d.key === "football") && d.key === searchParams.get("department"));
  const football = department?.key === "football";
  const initialCategory = department?.id ?? ( searchParams.get("categoryId") ? Number(searchParams.get("categoryId")) : undefined);
  const initialType = searchParams.get("type");
  const isPhysicalCatalog = wholesaleOnly || (department ? department.key !== "fonts" : initialType === "physical");
  const isDigitalCatalog = department?.key === "fonts" || initialType === "digital";
  const isTypeScoped = wholesaleOnly || isPhysicalCatalog || isDigitalCatalog;
  const isPrintShop = initialCategory === 11070079;

  const [selectedCategory, setSelectedCategory] = useState<number | undefined>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>(searchParams.get("search") || "");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState<string>("");
  useEffect(() => {
    const params = new URLSearchParams(routeSearch);
    setSearchQuery(params.get("search") ?? "");
    setSelectedCategory(initialCategory);
    setDebouncedSearchQuery(params.get("search") ?? "");
    setColorFilter("");
    setMinPrice("");
    setMaxPrice("");
    setCatalogQuickFilter("all");
    setQuickViewProduct(null);
  }, [routeSearch]);

  const [sortBy, setSortBy] = useState<string>("default");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [colorFilter, setColorFilter] = useState("");
  const [catalogQuickFilter, setCatalogQuickFilter] = useState<"all" | "digital" | "physical">("all");
  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearchQuery(searchQuery.trim()), 280);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);
  const clearCatalogFilters = () => {
    setSelectedCategory(department?.id);
    setSearchQuery("");
    setMinPrice("");
    setMaxPrice("");
    setColorFilter("");
    setCatalogQuickFilter("all");
  };

  const categoriesQuery = trpc.store.categories.useQuery();
  const facetsQuery = trpc.store.productVariantFacets.useQuery(isPhysicalCatalog ? { categoryId: department?.id ?? selectedCategory } : undefined, { enabled: isPhysicalCatalog });
  const productsQuery = trpc.store.products.useQuery({
    categoryId: department?.id ?? selectedCategory,
    search: debouncedSearchQuery || undefined,
    type: isTypeScoped ? (isPhysicalCatalog ? "physical" : "digital") : undefined,
    minPrice: lang === "vi" && minPrice ? Number(minPrice) : undefined,
    maxPrice: lang === "vi" && maxPrice ? Number(maxPrice) : undefined,
    color: isPhysicalCatalog ? (colorFilter || undefined) : undefined,
  });

  const categories = (categoriesQuery.data || []).filter(category => {
    if (wholesaleOnly) return category.slug === "si";
    if (isDigitalCatalog && !department && category.id === 1 && initialCategory !== 1) return false;
    if (football) return kitCategories.has(category.slug);
    if (category.slug === "si") return false;
    return !isTypeScoped || category.type === (isPhysicalCatalog ? "physical" : "digital");
  });
  let products = (productsQuery.data || []).filter(product => {
    if (wholesaleOnly) return product.categorySlug === "si";
    if (isDigitalCatalog && !department && product.categoryId === 1 && initialCategory !== 1) return false;
    if (football) return isKit(product);
    if (department?.id) return product.categoryId === department.id;
    if (product.categorySlug === "si") return false;
    if (product.categorySlug === "do-thanh-ly" && selectedCategory !== product.categoryId) return false;
    return !isTypeScoped || product.type === (isPhysicalCatalog ? "physical" : "digital");
  });
  if (catalogQuickFilter === "digital") products = products.filter(product => product.type === "digital");
  if (catalogQuickFilter === "physical") products = products.filter(product => product.type === "physical");
  const newestFirst = (a: (typeof products)[number], b: (typeof products)[number]) => {
    const createdDiff = new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime();
    return Number.isFinite(createdDiff) && createdDiff !== 0 ? createdDiff : b.id - a.id;
  };
  products = [...products].sort(newestFirst);
  const physicalProductIds = useMemo(() => (productsQuery.data || []).filter(product => product.type === "physical").map(product => product.id), [productsQuery.data]);
  const wholesaleTiersQuery = trpc.store.productWholesaleTiersForProducts.useQuery({ productIds: physicalProductIds.length ? physicalProductIds : [1] }, { enabled: wholesaleOnly && physicalProductIds.length > 0 });
  const lowestWholesalePriceByProduct = useMemo(() => new Map((wholesaleTiersQuery.data || []).flatMap(entry => { const prices = entry.tiers.map(tier => Number(tier.unitPrice)).filter(price => Number.isFinite(price) && price > 0); return prices.length ? [[entry.productId, Math.min(...prices)] as const] : []; })), [wholesaleTiersQuery.data]);
  const previewPrice = (product: (typeof products)[number]) => wholesaleOnly
    ? lowestWholesalePriceByProduct.get(product.id) || Number(product.price)
    : product.retailPriceRange?.min ?? Number(product.price);
  const isCatalogLoading = categoriesQuery.isLoading || productsQuery.isLoading;
	  const hasActiveCatalogFilters = (!department?.id && selectedCategory !== undefined) || Boolean(searchQuery || minPrice || maxPrice || colorFilter) || catalogQuickFilter !== "all";
  const [quickViewProduct, setQuickViewProduct] = useState<(typeof products)[number] | null>(null);
  const quickViewPlaceholder = getProductImagePlaceholder(quickViewProduct ? catalogName(quickViewProduct, lang) : undefined);
  const quickViewCover = quickViewProduct ? productCardGallery(quickViewProduct)[0] || quickViewPlaceholder : quickViewPlaceholder;
  const displayPrice = (p: (typeof products)[number]) => localizedPriceUsd(previewPrice(p), lang, p.type === "digital" ? p.priceUsd : undefined);
  if (lang === "en") products = products.filter(p=>(!minPrice || displayPrice(p)>=Number(minPrice)) && (!maxPrice || displayPrice(p)<=Number(maxPrice)));
  const groups = useCatalogTabs(products, routeSearch, lang==="vi");
  products = groups.items;
  if (sortBy === "price-asc") {
    products = [...products].sort((a, b) => displayPrice(a) - displayPrice(b));
  } else if (sortBy === "price-desc") {
    products = [...products].sort((a, b) => displayPrice(b) - displayPrice(a));
  } else if (sortBy === "name") {
    products = [...products].sort((a, b) => a.name.localeCompare(b.name));
  }

  return (
    <StoreLayout>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-9">
        <h1 className="mb-2 md:mb-5 text-2xl font-black tracking-tight text-slate-950 sm:text-4xl">
          {department ? (lang === "vi" ? department.vi : department.en) : wholesaleOnly ? (lang === "vi" ? "Sản phẩm sỉ" : "Wholesale products") : isPrintShop ? (lang === "vi" ? "Áo in hình" : "Printed T-shirts") : isPhysicalCatalog ? (lang === "vi" ? "Áo bóng đá & phụ kiện" : "Football kits & accessories") : isDigitalCatalog ? (lang === "vi" ? "File thiết kế" : "Design files") : (lang === "vi" ? "Tất cả sản phẩm" : "All products")}
        </h1>
        {isDigitalCatalog && <div className="hidden md:block my-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-800">{digitalOffer(lang==="vi")}</div>}
        {!isCatalogLoading && groups.tabs}
        <div className={`bg-white border border-slate-200 p-3 sm:p-4 rounded-xl mb-4 space-y-3 ${isPhysicalCatalog ? '' : ''}`}>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 items-center">
            <div className="md:col-span-8 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder={t.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 rounded-xl"
              />
            </div>

            <div className="md:col-span-4">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="bg-slate-50 border-slate-200 text-slate-800 rounded-xl">
                  <SelectValue placeholder={t.sortBy} />
                </SelectTrigger>
                <SelectContent className="bg-white border-slate-200 text-slate-800">
                  <SelectItem value="default">{t.defaultSort}</SelectItem>
                  <SelectItem value="price-asc">{t.priceAsc}</SelectItem>
                  <SelectItem value="price-desc">{t.priceDesc}</SelectItem>
                  <SelectItem value="name">{t.nameSort}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <details className="group mt-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 open:bg-white">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-2 text-xs font-black text-slate-700 [&::-webkit-details-marker]:hidden">
              <span className="flex items-center gap-2"><Filter className="h-3.5 w-3.5 text-sky-500" />{lang === 'vi' ? 'Bộ lọc nâng cao' : 'Advanced filters'}{hasActiveCatalogFilters && <span className="rounded-full bg-sky-500 px-2 py-0.5 text-[10px] text-white">{lang === 'vi' ? 'đang dùng' : 'active'}</span>}</span>
              <span className="text-lg leading-none text-slate-400 transition-transform group-open:rotate-180" aria-hidden="true">⌄</span>
            </summary>
            <div className="space-y-2 pb-2">
	          {!isTypeScoped && <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
	            <span className="text-xs font-bold text-slate-500">Lọc nhanh:</span>
	            {([['all', 'Tất cả'], ...(!isPhysicalCatalog ? [['digital', 'Tài nguyên số'], ['physical', 'Hàng vật lý']] : []), ] as Array<["all" | "digital" | "physical", string]>).map(([value, label]) => <button key={value} type="button" onClick={() => setCatalogQuickFilter(value)} className={`rounded-full border px-3 py-1.5 text-xs font-black transition ${catalogQuickFilter === value ? 'border-emerald-400 bg-emerald-50 text-emerald-800' : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-200 hover:bg-emerald-50'}`}>{label}</button>)}
	          </div>}
          <div className={`grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 ${isPhysicalCatalog ? 'border-sky-100 sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
            <Input type="number" min="0" placeholder={lang === 'vi' ? 'Giá từ (đ)' : 'Min price ($)'} value={minPrice} onChange={(event) => setMinPrice(event.target.value)} className={`h-9 rounded-lg text-xs ${isPhysicalCatalog ? 'bg-sky-50/40' : 'bg-slate-50'}`} />
            <Input type="number" min="0" placeholder={lang === 'vi' ? 'Giá đến (đ)' : 'Max price ($)'} value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} className={`h-9 rounded-lg text-xs ${isPhysicalCatalog ? 'bg-sky-50/40' : 'bg-slate-50'}`} />
            {isPhysicalCatalog && <>
              <Select value={colorFilter || 'all'} onValueChange={(value) => setColorFilter(value === 'all' ? '' : value)}>
                <SelectTrigger className="h-9 rounded-lg bg-sky-50/40 text-xs"><SelectValue placeholder={lang === 'vi' ? 'Màu sắc' : 'Color'} /></SelectTrigger>
                <SelectContent><SelectItem value="all">{lang === 'vi' ? 'Mọi màu sắc' : 'All colors'}</SelectItem>{(facetsQuery.data?.colors || []).map(color => <SelectItem key={color} value={color}>{color}</SelectItem>)}</SelectContent>
              </Select>
            </>}
          </div>
            </div>
          </details>
        </div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          {!department?.id && <label className="flex items-center gap-2 text-sm font-semibold">
            {lang === "vi" ? "Danh mục" : "Category"}
            <select value={selectedCategory ?? ""} onChange={event => setSelectedCategory(event.target.value ? Number(event.target.value) : undefined)} className="max-w-[58vw] rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm font-medium">
              <option value="">{t.allCategories}</option>
              {categories.map(category => <option key={category.id} value={category.id}>{catalogName(category, lang)}</option>)}
            </select>
          </label>}
          {!isCatalogLoading && <span className="text-sm text-slate-500">{lang === "vi" ? `${products.length} sản phẩm` : `${products.length} products`}</span>}
        </div>

        {/* Product Grid */}
        {isCatalogLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => <div key={index} className="overflow-hidden border border-slate-200 bg-white"><div className="aspect-[4/3] animate-pulse bg-slate-200" /><div className="space-y-3 p-4"><div className="h-3 w-4/5 animate-pulse bg-slate-200" /><div className="h-3 w-full animate-pulse bg-slate-100" /><div className="h-4 w-1/3 animate-pulse bg-slate-200" /></div></div>)}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-200">
            <Download className="w-16 h-16 mx-auto mb-3 text-slate-300" />
            <h3 className="text-base font-bold text-slate-800">
              {lang === 'vi' ? 'Không tìm thấy tài nguyên phù hợp' : 'No resources found'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {lang === 'vi' ? 'Vui lòng thử lại với từ khóa hoặc danh mục khác.' : 'Please try another search or category.'}
            </p>
            <Button
	              onClick={clearCatalogFilters}
              className="mt-5 bg-slate-900 text-white font-bold"
            >
              {lang === 'vi' ? 'Xóa bộ lọc' : 'Clear filters'}
            </Button>
          </div>
        ) : (
          <div className={`grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 ${isPhysicalCatalog ? 'lg:grid-cols-4 xl:grid-cols-5' : 'lg:grid-cols-4 xl:grid-cols-5'}`}>
            {products.map((p, index) => <ProductCard
              key={p.id} product={p} lang={lang} price={previewPrice(p)}
              priceUsd={p.type === "digital" ? p.priceUsd : null} share={!wholesaleOnly} eager={index < 4}
              actions={<><button type="button" onClick={() => setQuickViewProduct(p)} aria-label={`${lang === 'vi' ? 'Xem nhanh' : 'Quick view'} ${catalogName(p, lang)}`} className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/80 bg-white/95 px-2 text-[10px] font-black text-slate-800 shadow-sm transition hover:bg-sky-400 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"><Eye className="h-3.5 w-3.5" /><span className="hidden sm:inline">{lang === 'vi' ? 'Xem nhanh' : 'Quick view'}</span></button><button type="button" disabled={addToCartMutation.isPending} onClick={() => handleQuickAdd(p)} aria-label={`${isApparel(p) ? (lang === 'vi' ? 'Chọn size' : 'Select size') : lang === 'vi' ? 'Thêm nhanh' : 'Quick add'} ${catalogName(p, lang)}`} className="inline-flex h-8 items-center gap-1 rounded-lg bg-sky-500 px-2 text-[10px] font-black text-slate-950 shadow-sm transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50"><ShoppingCart className="h-3.5 w-3.5" /><span className="hidden sm:inline">{isApparel(p) ? (lang === 'vi' ? 'Chọn size' : 'Select size') : lang === 'vi' ? 'Thêm nhanh' : 'Quick add'}</span></button></>} />)}
          </div>
        )}
      </div>
      <Dialog open={Boolean(quickViewProduct)} onOpenChange={open => { if (!open) setQuickViewProduct(null); }}>
        <DialogContent className="max-w-2xl max-h-[90dvh] overflow-y-auto border-slate-200 bg-white p-0 text-slate-900">
          {quickViewProduct && <div className="grid sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"><div className="aspect-square bg-slate-50 p-4"><CatalogImage size={960} loading="eager" src={quickViewCover} alt={catalogName(quickViewProduct, lang)} className="h-full w-full object-contain" onError={event => { const fallback = getStoragePreviewFallback(quickViewCover); const image = event.currentTarget; if (fallback && image.getAttribute("src") !== fallback) image.src = fallback; else if (image.getAttribute("src") !== quickViewPlaceholder) image.src = quickViewPlaceholder; }} /></div><div className="flex flex-col p-6"><DialogHeader><Badge className={`w-fit ${quickViewProduct.type === "physical" ? "bg-sky-100 text-sky-800" : "bg-violet-100 text-violet-800"}`}>{quickViewProduct.type === "physical" ? (lang === 'vi' ? 'Hàng vật lý' : 'Physical item') : (lang === 'vi' ? 'Tài nguyên số' : 'Digital asset')}</Badge><DialogTitle className="mt-3 text-left font-display text-3xl font-black leading-tight text-slate-900">{catalogName(quickViewProduct, lang)}</DialogTitle><DialogDescription className="mt-3 text-left text-xs leading-relaxed text-slate-600">{catalogDescription(quickViewProduct, lang) || (lang === 'vi' ? 'Mở chi tiết để xem toàn bộ thông tin sản phẩm.' : 'Open details to view the full product information.')}</DialogDescription></DialogHeader><ProductSku product={quickViewProduct} lang={lang} /><div className="mt-5 space-y-3"><p className="text-2xl font-black text-[#0759b8]">{catalogPriceLabel(quickViewProduct, lang, previewPrice(quickViewProduct))}</p>{quickViewProduct.type === "physical" ? <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900"><p className="font-black">{lang === 'vi' ? 'Phân loại sản phẩm' : 'Product options'}</p><p className="mt-1 leading-relaxed">{isApparel(quickViewProduct) ? (lang === 'vi' ? 'Mở chi tiết để chọn mẫu áo, kiểu in và size.' : 'Choose your design, printing and size in the product details.') : lang === 'vi' ? 'Mở chi tiết để chọn màu, size và số lượng theo từng SKU.' : 'Open details to choose colour, size and quantity by SKU.'}</p></div> : <div className="rounded-xl border border-violet-200 bg-violet-50 p-3 text-xs leading-relaxed text-violet-900"><p className="font-black">{lang === 'vi' ? 'Tài nguyên số' : 'Digital asset'}</p><p className="mt-1">{lang === 'vi' ? 'Liên kết tải được mở sau khi giao dịch được xác nhận.' : 'Your download link becomes available once payment is confirmed.'}</p></div>}</div><Link href={`/product/${quickViewProduct.slug}`} onClick={() => setQuickViewProduct(null)} className="mt-auto inline-flex justify-center rounded-xl bg-slate-900 px-4 py-3 text-sm font-black text-white transition hover:bg-sky-500 hover:text-slate-950">{lang === 'vi' ? 'Xem chi tiết & chọn SKU' : 'View details & choose SKU'}</Link></div></div>}
        </DialogContent>
      </Dialog>
    </StoreLayout>
  );
}