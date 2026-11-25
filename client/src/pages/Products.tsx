import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { toast } from "sonner";
import StoreLayout from "@/components/StoreLayout";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { translations, getClientLanguage, Language } from "@/lib/i18n";
import { catalogDescription, catalogName } from "@/lib/catalogLocale";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, Search, Filter, Eye, ShoppingCart, Zap } from "lucide-react";
import { getProductImagePlaceholder, getStoragePreviewFallback, isRenderableImageUrl } from "@/lib/image";
import { formatLocalizedPrice } from "@/lib/pricing";

export default function Products({ wholesaleOnly = false }: any) {
  const { isAuthenticated } = useAuth();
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
  const handleQuickAdd = (product: (typeof products)[number]) => {
    if (!isAuthenticated) { startLogin(); return; }
    if (!Number(product.price) || Number(product.price) <= 0) { toast.error(lang === 'vi' ? 'Sản phẩm chưa có giá bán' : 'This product has no active price'); return; }
    if (product.type === 'physical' && Number(product.stock) <= 0) { toast.error(lang === 'vi' ? 'Sản phẩm đang hết hàng' : 'This product is out of stock'); return; }
    addToCartMutation.mutate({ productId: product.id, quantity: 1 }, { onSuccess: () => toast.success(lang === 'vi' ? 'Đã thêm nhanh vào giỏ hàng' : 'Added to cart', { icon: <img src={product.image} alt="" className="h-8 w-8 rounded object-cover" /> }) });
  };

  const searchParams = new URLSearchParams(window.location.search);
  const initialCategory = searchParams.get("categoryId") ? Number(searchParams.get("categoryId")) : undefined;
  const initialType = searchParams.get("type");
  const isPhysicalCatalog = wholesaleOnly || initialType === "physical";
  const isDigitalCatalog = initialType === "digital";
  const isTypeScoped = wholesaleOnly || isPhysicalCatalog || isDigitalCatalog;
  const isPrintShop = initialCategory === 11070079;

  const [selectedCategory, setSelectedCategory] = useState<number | undefined>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>(searchParams.get("search") || "");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("default");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [colorFilter, setColorFilter] = useState("");
  const [catalogQuickFilter, setCatalogQuickFilter] = useState<"all" | "digital" | "physical" | "in-stock">("all");
  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearchQuery(searchQuery.trim()), 280);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);
  const clearCatalogFilters = () => {
    setSelectedCategory(undefined);
    setSearchQuery("");
    setMinPrice("");
    setMaxPrice("");
    setColorFilter("");
    setCatalogQuickFilter("all");
  };

  const categoriesQuery = trpc.store.categories.useQuery();
  const facetsQuery = trpc.store.productVariantFacets.useQuery(isPhysicalCatalog ? { categoryId: selectedCategory } : undefined, { enabled: isPhysicalCatalog });
  const productsQuery = trpc.store.products.useQuery({
    categoryId: selectedCategory,
    search: debouncedSearchQuery || undefined,
    type: isTypeScoped ? (isPhysicalCatalog ? "physical" : "digital") : undefined,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    color: isPhysicalCatalog ? (colorFilter || undefined) : undefined,
  });

  const categories = (categoriesQuery.data || []).filter(category => {
    if (wholesaleOnly) return category.slug === "si";
    if (category.slug === "si") return false;
    return !isTypeScoped || category.type === (isPhysicalCatalog ? "physical" : "digital");
  });
  let products = (productsQuery.data || []).filter(product => {
    if (wholesaleOnly) return product.categorySlug === "si";
    if (product.categorySlug === "si") return false;
    return !isTypeScoped || product.type === (isPhysicalCatalog ? "physical" : "digital");
  });
  if (catalogQuickFilter === "digital") products = products.filter(product => product.type === "digital");
  if (catalogQuickFilter === "physical") products = products.filter(product => product.type === "physical");
  if (catalogQuickFilter === "in-stock") products = products.filter(product => product.type === "digital" || Number(product.stock) > 0);
  const newestFirst = (a: (typeof products)[number], b: (typeof products)[number]) => {
    const createdDiff = new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime();
    return Number.isFinite(createdDiff) && createdDiff !== 0 ? createdDiff : b.id - a.id;
  };
  products = [...products].sort(newestFirst);
  const physicalProductIds = useMemo(() => (productsQuery.data || []).filter(product => product.type === "physical").map(product => product.id), [productsQuery.data]);
  const wholesaleTiersQuery = trpc.store.productWholesaleTiersForProducts.useQuery({ productIds: physicalProductIds.length ? physicalProductIds : [1] }, { enabled: isPhysicalCatalog && physicalProductIds.length > 0 });
  const lowestWholesalePriceByProduct = useMemo(() => new Map((wholesaleTiersQuery.data || []).flatMap(entry => { const prices = entry.tiers.map(tier => Number(tier.unitPrice)).filter(price => Number.isFinite(price) && price > 0); return prices.length ? [[entry.productId, Math.min(...prices)] as const] : []; })), [wholesaleTiersQuery.data]);
  const previewPrice = (product: (typeof products)[number]) => lowestWholesalePriceByProduct.get(product.id) || Number(product.price);
  const productCardGallery = (product: (typeof products)[number]) => Array.from(new Set([product.image, ...(product.gallery || [])].filter((image): image is string => isRenderableImageUrl(image))));
  const productCardImage = (product: (typeof products)[number]) => productCardGallery(product)[0] || "";
  const hasWholesalePreviewPrice = (product: (typeof products)[number]) => lowestWholesalePriceByProduct.has(product.id);
  const isWholesale = (product: (typeof products)[number]) => product.categorySlug === "si";
  const isCatalogLoading = categoriesQuery.isLoading || productsQuery.isLoading;
	  const hasActiveCatalogFilters = selectedCategory !== undefined || Boolean(searchQuery || minPrice || maxPrice || colorFilter) || catalogQuickFilter !== "all";
  const [quickViewProduct, setQuickViewProduct] = useState<(typeof products)[number] | null>(null);
  const [hoverPreview, setHoverPreview] = useState<{ productId: number; index: number } | null>(null);

  useEffect(() => {
    if (!hoverPreview) return;
    const previewProduct = products.find(product => product.id === hoverPreview.productId);
    if (!previewProduct) return;
    const gallery = productCardGallery(previewProduct);
    if (gallery.length < 2) return;
    const timer = window.setInterval(() => setHoverPreview(current => current && current.productId === hoverPreview.productId ? { ...current, index: (current.index + 1) % gallery.length } : current), 600);
    return () => window.clearInterval(timer);
  }, [hoverPreview, products]);

  if (sortBy === "price-asc") {
    products = [...products].sort((a, b) => Number(a.price) - Number(b.price));
  } else if (sortBy === "price-desc") {
    products = [...products].sort((a, b) => Number(b.price) - Number(a.price));
  } else if (sortBy === "name") {
    products = [...products].sort((a, b) => a.name.localeCompare(b.name));
  }

  const formatCurrency = (val: string | number, priceUsd?: string | number | null) => {
    const num = Number(val);
    if (!Number.isFinite(num) || num <= 0) return lang === 'vi' ? 'Đang cập nhật giá' : 'Price being updated';
    return formatLocalizedPrice(num, lang, priceUsd);
  };

  return (
    <StoreLayout>
      <div className={`mx-auto flex max-w-[1600px] items-end justify-between gap-4 border-b px-4 py-5 sm:px-6 lg:px-8 2xl:px-10 ${isPhysicalCatalog ? 'border-sky-200 bg-[#f5f5f5]' : 'border-slate-200'}`}>
        <div><p className="text-[10px] font-black uppercase tracking-[0.16em] text-sky-600">DHL Stores · {wholesaleOnly ? (lang === 'vi' ? 'Khu Sỉ' : 'Wholesale') : isPrintShop ? 'Shop áo in' : isPhysicalCatalog ? 'Shop hàng thể thao' : isDigitalCatalog ? 'Kho tải xuống' : 'Cửa hàng'}</p><h1 className="mt-1 font-display text-3xl font-black uppercase leading-none text-slate-900 sm:text-4xl">{wholesaleOnly ? (lang === 'vi' ? 'Trang bán Sỉ' : 'Wholesale') : isPrintShop ? (lang === 'vi' ? 'Shop áo in' : 'Printed apparel shop') : isPhysicalCatalog ? (lang === 'vi' ? 'Hàng thể thao' : 'Sports shop') : isDigitalCatalog ? (lang === 'vi' ? 'Tài nguyên số' : 'Digital resources') : (lang === 'vi' ? 'Tất cả sản phẩm' : 'All products')}</h1></div>
        <p className="hidden max-w-sm text-right text-xs leading-relaxed text-slate-500 md:block">{wholesaleOnly ? (lang === 'vi' ? 'Khu riêng dành cho khách nhập hàng. Giá Sỉ chỉ hiện sau khi đăng nhập; MOQ và điều kiện từng sản phẩm nằm trong trang chi tiết.' : 'A separate area for wholesale buyers. Wholesale prices appear after sign-in; product detail shows MOQ and terms.') : isPrintShop ? (lang === 'vi' ? 'Khu vực áo in của cửa hàng. Chủ shop có thể thêm sản phẩm, ảnh, giá, SKU và tồn kho trong quản trị.' : 'Your printed apparel shop. Add products, images, prices, SKUs and stock from admin.') : isPhysicalCatalog ? (lang === 'vi' ? 'Chọn áo bóng đá, patch tay và nameset. Kiểm tra SKU, tồn kho, địa chỉ và phí SPX trước khi mua.' : 'Shop jerseys, patches and namesets with live SKU stock and SPX estimates.') : isDigitalCatalog ? (lang === 'vi' ? 'Chọn font, vector, file in, mockup và tài nguyên tải xuống. Thanh toán xong nhận link trong 7 ngày.' : 'Choose fonts, vectors, print files and downloadable assets. Get the link for 7 days after payment.') : (lang === 'vi' ? 'Chọn trước loại sản phẩm để lọc đúng cách nhận hàng và phương thức thanh toán.' : 'Choose a product type first to match delivery and payment.')}</p>
      </div>

      <div className={`mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 2xl:px-10 ${isPhysicalCatalog ? 'bg-[#f5f5f5]' : ''}`}>
        {/* Toolbar */}
	        {isPhysicalCatalog && <div className="mb-3 flex items-center justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-900 sm:hidden"><span className="font-bold">{isPrintShop ? 'Shop áo in của tôi' : 'Mua hàng vật lý dễ hơn'}</span><span className="text-right text-[11px]">SPX · QR thanh toán</span></div>}
        <div className={`bg-white border border-slate-200 p-3 sm:p-4 rounded-2xl mb-8 space-y-4 shadow-sm ${isPhysicalCatalog ? 'border-t-4 border-t-sky-500 sm:rounded-md' : ''}`}>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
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
	          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
	            <span className="text-xs font-bold text-slate-500">Lọc nhanh:</span>
	            {([['all', 'Tất cả'], ...(!isPhysicalCatalog ? [['digital', 'Tài nguyên số'], ['physical', 'Hàng vật lý']] : []), ['in-stock', 'Có thể mua ngay']] as Array<["all" | "digital" | "physical" | "in-stock", string]>).map(([value, label]) => <button key={value} type="button" onClick={() => setCatalogQuickFilter(value)} className={`rounded-full border px-3 py-1.5 text-xs font-black transition ${catalogQuickFilter === value ? 'border-emerald-400 bg-emerald-50 text-emerald-800' : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-200 hover:bg-emerald-50'}`}>{label}</button>)}
	          </div>
          <div className={`grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 ${isPhysicalCatalog ? 'border-sky-100 sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
            <Input type="number" min="0" placeholder={lang === 'vi' ? 'Giá từ (đ)' : 'Min price'} value={minPrice} onChange={(event) => setMinPrice(event.target.value)} className={`h-9 rounded-lg text-xs ${isPhysicalCatalog ? 'bg-sky-50/40' : 'bg-slate-50'}`} />
            <Input type="number" min="0" placeholder={lang === 'vi' ? 'Giá đến (đ)' : 'Max price'} value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} className={`h-9 rounded-lg text-xs ${isPhysicalCatalog ? 'bg-sky-50/40' : 'bg-slate-50'}`} />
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
        <section aria-labelledby="catalog-major-categories" className="mb-5 rounded-2xl border border-sky-100 bg-white p-3 shadow-sm sm:p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-sky-600">DHL Stores</p>
              <h2 id="catalog-major-categories" className="mt-0.5 text-base font-black text-slate-900 sm:text-lg">{lang === 'vi' ? 'Danh mục lớn' : 'Main categories'}</h2>
            </div>
            <span className="text-[11px] font-bold text-slate-500">{lang === 'vi' ? 'Chọn để lọc nhanh' : 'Choose to filter'}</span>
          </div>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 snap-x sm:flex-wrap sm:overflow-visible">
            <button type="button" onClick={() => setSelectedCategory(undefined)} className={`flex min-w-[128px] snap-start items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-black transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 sm:min-w-0 ${selectedCategory === undefined ? 'border-sky-500 bg-sky-500 text-white shadow-md shadow-sky-100' : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300 hover:bg-sky-50'}`}>
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-black ${selectedCategory === undefined ? 'bg-white/20 text-white' : 'bg-sky-100 text-sky-700'}`}>All</span>
              <span>{t.allCategories}</span>
            </button>
            {categories.map(category => {
              const categoryLabel = catalogName(category, lang);
              return <button key={category.id} type="button" onClick={() => setSelectedCategory(category.id)} className={`flex min-w-[158px] snap-start items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-black transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 sm:min-w-0 ${selectedCategory === category.id ? 'border-sky-500 bg-sky-500 text-white shadow-md shadow-sky-100' : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300 hover:bg-sky-50'}`}>
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-black ${selectedCategory === category.id ? 'bg-white/20 text-white' : 'bg-sky-100 text-sky-700'}`}>{categoryLabel.trim().charAt(0).toUpperCase() || '•'}</span>
                <span className="line-clamp-2">{categoryLabel}</span>
              </button>;
            })}
          </div>
        </section>
        {!isCatalogLoading && <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs"><p className="text-slate-600">Hiển thị <span key={`${products.length}-${searchQuery}-${selectedCategory ?? 'all'}`} className="inline-block animate-in fade-in-0 slide-in-from-bottom-1 font-black text-slate-900">{products.length}</span> sản phẩm phù hợp</p>{hasActiveCatalogFilters && <Button type="button" variant="ghost" size="sm" onClick={clearCatalogFilters} className="h-7 px-2.5 text-xs font-black text-sky-700 transition hover:bg-sky-100 hover:text-sky-800"><span aria-hidden="true">×</span> Xóa bộ lọc</Button>}</div>}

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
          <div className={`grid grid-cols-2 gap-3 sm:gap-6 ${isPhysicalCatalog ? 'lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5' : 'lg:grid-cols-3 xl:grid-cols-4'}`}>
            {products.map((p, index) => {
              const cardGallery = productCardGallery(p);
              const activeCardImage = hoverPreview?.productId === p.id ? cardGallery[hoverPreview.index % cardGallery.length] : productCardImage(p);
              return <div key={p.id} className="group relative" onMouseEnter={() => cardGallery.length > 1 && setHoverPreview({ productId: p.id, index: 1 })} onMouseLeave={() => setHoverPreview(current => current?.productId === p.id ? null : current)}>
              <Link href={`/product/${p.slug}`} className="block h-full">
                  <div className={`dhl-hover-card flex h-full flex-col overflow-hidden border border-slate-200 bg-white ${isPhysicalCatalog ? 'rounded-2xl shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-lg' : ''}`}>
                  <div className="group/media relative aspect-square overflow-hidden bg-[#0b1220] [background-image:linear-gradient(rgba(255,255,255,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.06)_1px,transparent_1px)] [background-size:22px_22px]">
                    <div className="absolute inset-0 grid place-items-center p-6 text-center text-white/80"><div><p className="font-display text-2xl font-black uppercase leading-none text-white/90">DHL</p><p className="mt-1 text-[9px] font-black uppercase tracking-[0.22em] text-sky-300">{p.type === 'physical' ? 'Sports gear' : 'Resource file'}</p></div></div>
                    {activeCardImage ? <img key={activeCardImage} src={activeCardImage} alt={catalogName(p, lang)} loading={index < 4 ? "eager" : "lazy"} decoding="async" onError={event => { const fallback = getStoragePreviewFallback(activeCardImage); if (fallback && event.currentTarget.src !== fallback) event.currentTarget.src = fallback; else { event.currentTarget.onerror = null; event.currentTarget.src = getProductImagePlaceholder(lang === "vi" ? "Ảnh sản phẩm đang cập nhật" : "Product image updating"); } }} className={`relative z-10 h-full w-full transition-transform duration-300 group-hover/media:scale-105 motion-safe:animate-[dhl-card-image-in_220ms_ease-out] ${isPhysicalCatalog ? 'object-cover' : 'object-contain'}`} /> : <div className="relative z-10 grid h-full w-full place-items-center p-6 text-center text-white/75"><div><p className="font-display text-2xl font-black uppercase leading-none text-white/90">DHL</p><p className="mt-2 text-[10px] font-black uppercase tracking-[0.18em] text-sky-300">{lang === 'vi' ? 'Ảnh đang cập nhật' : 'Image updating'}</p></div></div>}
                    {cardGallery.length > 1 && <div className="pointer-events-none absolute bottom-2 left-2 z-20 hidden items-center gap-1 rounded-full bg-slate-950/65 px-2 py-1 text-[9px] font-black text-white backdrop-blur-sm sm:flex" aria-label={lang === 'vi' ? `Đang xem ảnh ${((hoverPreview?.productId === p.id ? hoverPreview.index : 0) % cardGallery.length) + 1} trên ${cardGallery.length}` : `Preview image ${((hoverPreview?.productId === p.id ? hoverPreview.index : 0) % cardGallery.length) + 1} of ${cardGallery.length}`}><span className="text-sky-300">●</span>{((hoverPreview?.productId === p.id ? hoverPreview.index : 0) % cardGallery.length) + 1}/{cardGallery.length}</div>}
                  </div>
                  <div className={`flex flex-1 flex-col justify-between ${isPhysicalCatalog ? 'space-y-2 p-3 sm:p-4' : 'space-y-2 p-2.5 sm:space-y-3 sm:p-4'}`}>
                    <div>
                      {p.type !== 'physical' && <Badge className="mb-2 bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-800">{lang === 'vi' ? 'Tài liệu số' : 'Digital asset'}</Badge>}
                      <h3 className={`font-black text-slate-800 transition-colors group-hover:text-sky-600 line-clamp-2 leading-tight ${isPhysicalCatalog ? "text-[17px] text-center sm:text-sm" : "text-[12px] sm:text-xs"}`}>
                        {catalogName(p, lang)}
                      </h3>
                      {!isPhysicalCatalog && <p className="mt-1 line-clamp-2 text-[10px] text-slate-500 sm:text-[11px]">
                        {catalogDescription(p, lang)}
                      </p>}
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <span className={`${isPhysicalCatalog ? 'text-[1.15rem] text-[#0759b8] text-center w-full' : 'text-sm text-sky-600'} font-black`}>
                        {isWholesale(p) && <Badge className="mb-1 w-fit bg-amber-100 text-[10px] font-black text-amber-800">{lang === "vi" ? "Giá Sỉ" : "Wholesale"}</Badge>}{<>{isPhysicalCatalog && hasWholesalePreviewPrice(p) && <span className="mr-1 text-[10px] font-bold text-[#0759b8]"><Zap className="mr-0.5 inline-block h-3 w-3 animate-[pulse_1.8s_ease-in-out_infinite] align-[-1px] text-[#38bdf8]" aria-hidden="true" />{lang === "vi" ? "Giá sỉ từ" : "Wholesale from"}</span>}{formatCurrency(isPhysicalCatalog ? previewPrice(p) : p.price)}</>}
                      </span>
                      <span className={`${isPhysicalCatalog ? 'hidden sm:inline-flex' : 'inline-flex'} text-[11px] font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded group-hover:bg-sky-500 group-hover:text-slate-950 transition-colors`}>
                        {t.details}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
              <div className="absolute right-2 top-2 z-30 flex items-center gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100"><button type="button" onClick={() => setQuickViewProduct(p)} aria-label={`${lang === 'vi' ? 'Xem nhanh' : 'Quick view'} ${catalogName(p, lang)}`} className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/80 bg-white/95 px-2 text-[10px] font-black text-slate-800 shadow-sm transition hover:bg-sky-400 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"><Eye className="h-3.5 w-3.5" /><span className="hidden sm:inline">{lang === 'vi' ? 'Xem nhanh' : 'Quick view'}</span></button>{(p.type === 'digital' || (p.type === 'physical' && !p.orderOnly && Number(p.stock) > 0)) && <button type="button" disabled={addToCartMutation.isPending} onClick={() => handleQuickAdd(p)} aria-label={`${lang === 'vi' ? 'Thêm nhanh' : 'Quick add'} ${catalogName(p, lang)}`} className="inline-flex h-8 items-center gap-1 rounded-lg bg-sky-500 px-2 text-[10px] font-black text-slate-950 shadow-sm transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50"><ShoppingCart className="h-3.5 w-3.5" /><span className="hidden sm:inline">{lang === 'vi' ? 'Thêm nhanh' : 'Quick add'}</span></button>}</div>
              </div>;
            })}
          </div>
        )}
      </div>
      <Dialog open={Boolean(quickViewProduct)} onOpenChange={open => { if (!open) setQuickViewProduct(null); }}>
        <DialogContent className="max-w-2xl overflow-hidden border-slate-200 bg-white p-0 text-slate-900">
          {quickViewProduct && <div className="grid sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"><div className="aspect-square bg-slate-50 p-4">{isRenderableImageUrl(quickViewProduct.image) ? <img src={quickViewProduct.image} alt={catalogName(quickViewProduct, lang)} className="h-full w-full object-contain" /> : <div className="grid h-full place-items-center text-center text-xs font-black text-slate-400">{lang === 'vi' ? 'Ảnh đang cập nhật' : 'Image updating'}</div>}</div><div className="flex flex-col p-6"><DialogHeader><Badge className={`w-fit ${quickViewProduct.type === "physical" ? "bg-sky-100 text-sky-800" : "bg-violet-100 text-violet-800"}`}>{quickViewProduct.type === "physical" ? (lang === 'vi' ? 'Hàng vật lý' : 'Physical item') : (lang === 'vi' ? 'Tài nguyên số' : 'Digital asset')}</Badge><DialogTitle className="mt-3 text-left font-display text-3xl font-black uppercase leading-none text-slate-900">{catalogName(quickViewProduct, lang)}</DialogTitle><DialogDescription className="mt-3 text-left text-xs leading-relaxed text-slate-600">{catalogDescription(quickViewProduct, lang) || (lang === 'vi' ? 'Mở chi tiết để xem toàn bộ thông tin sản phẩm.' : 'Open details to view the full product information.')}</DialogDescription></DialogHeader><div className="mt-5 space-y-3"><p className="text-2xl font-black text-[#0759b8]">{quickViewProduct.type === "physical" && hasWholesalePreviewPrice(quickViewProduct) && <span className="mr-1 text-sm font-bold text-[#0759b8]"><Zap className="mr-0.5 inline-block h-3 w-3 animate-[pulse_1.8s_ease-in-out_infinite] align-[-1px] text-[#38bdf8]" aria-hidden="true" />{lang === "vi" ? "Giá sỉ từ" : "Wholesale from"}</span>}{formatCurrency(quickViewProduct.type === "physical" ? previewPrice(quickViewProduct) : quickViewProduct.price, quickViewProduct.type === "digital" ? quickViewProduct.priceUsd : undefined)}</p>{quickViewProduct.type === "physical" ? <div className={`rounded-xl border p-3 text-xs ${quickViewProduct.orderOnly ? "border-amber-200 bg-amber-50 text-amber-900" : Number(quickViewProduct.stock) > 0 ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-rose-200 bg-rose-50 text-rose-800"}`}><p className="font-black">{quickViewProduct.orderOnly ? (lang === 'vi' ? 'Chỉ nhận Order · không bán sẵn' : 'Order only · not stocked for immediate sale') : Number(quickViewProduct.stock) > 0 ? (lang === 'vi' ? `Tồn kho tóm tắt: ${quickViewProduct.stock}` : `Stock summary: ${quickViewProduct.stock}`) : (lang === 'vi' ? 'Sản phẩm đang hết hàng' : 'This product is out of stock')}</p><p className="mt-1 leading-relaxed">{lang === 'vi' ? 'Mở chi tiết để kiểm tra tồn, màu, size và giá theo từng SKU thực tế.' : 'Open details to check live stock, colour, size and price for each SKU.'}</p></div> : <div className="rounded-xl border border-violet-200 bg-violet-50 p-3 text-xs leading-relaxed text-violet-900"><p className="font-black">{lang === 'vi' ? 'Tài nguyên số' : 'Digital asset'}</p><p className="mt-1">{lang === 'vi' ? 'Liên kết tải được mở sau khi giao dịch được xác nhận.' : 'Your download link becomes available once payment is confirmed.'}</p></div>}</div><Link href={`/product/${quickViewProduct.slug}`} onClick={() => setQuickViewProduct(null)} className="mt-auto inline-flex justify-center rounded-xl bg-slate-900 px-4 py-3 text-sm font-black text-white transition hover:bg-sky-500 hover:text-slate-950">{lang === 'vi' ? 'Xem chi tiết & chọn SKU' : 'View details & choose SKU'}</Link></div></div>}
        </DialogContent>
      </Dialog>
    </StoreLayout>
  );
}
