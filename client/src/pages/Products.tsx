import { selectedCollection, collectionFor } from "@shared/digital-collections";
import { ShopCategories } from "@/components/ShopCategories";
import DigitalShelf from "@/components/DigitalShelf";
import { CatalogImage } from "@/components/CatalogImage";
import { ProductCard, productCardGallery, catalogPriceLabel } from "@/components/ProductCard";
import { ProductSku } from "@/components/ProductSku";
import { catalogSeo } from "../../../shared/catalog-seo";
import { digitalOffer } from "../../../shared/store-promotions";
import { useCatalogTabs, CatalogToolbar } from "@/components/CatalogTabs";
import { departments, jacketSlug, trainingSlug, volleyballSlug, amacFootballSlug, designCategories, designCategoryHref, isDesignCategory, isDesignApparel, kitCategories, isKit, isApparel } from "@/lib/departments";
import { useState, useEffect, useMemo } from "react";
import { toast } from "sonner";
import StoreLayout from "@/components/StoreLayout";
import { trpc } from "@/lib/trpc";
import { Link, useLocation, useSearch } from "wouter";
import { getClientLanguage, Language } from "@/lib/i18n";
import { catalogDescription, catalogName } from "@/lib/catalogLocale";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Download, Eye, ShoppingBag, Shirt } from "lucide-react";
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

  const addToCartMutation = trpc.store.addToCart.useMutation({
    onError: error => toast.error(error.message),
  });
  const [, navigate] = useLocation();
  const handleQuickAdd = (product: (typeof products)[number]) => {
    if (product.artCount || isApparel(product)) return navigate("/product/" + product.slug);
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
  const department = wholesaleOnly ? undefined : departments.find(d => (d.id || d.key === "football" || d.key === "training" || d.key === "jackets" || d.key === "volleyball" || d.key === "design") && d.key === searchParams.get("department"));
  const football = department?.key === "football";
  const amacFootball = football && searchParams.get("category") === amacFootballSlug;
  const design = department?.key === "design";
  const selectedDesign = design ? designCategories.find(c=>c.slug===searchParams.get("category")) : undefined;
  const apparelSlug = selectedDesign ? selectedDesign.slug : amacFootball ? amacFootballSlug
    : department?.key === "training" ? trainingSlug
    : department?.key === "jackets" ? jacketSlug
    : department?.key === "volleyball" ? volleyballSlug : undefined;
  const categoriesQuery = trpc.store.categories.useQuery();
  // Resolve the managed category by slug so its database ID can vary between stores.
  const departmentId = apparelSlug
    ? categoriesQuery.data?.find(c => c.slug === apparelSlug && c.type === "physical")?.id
    : department?.id;
  const initialCategory = apparelSlug ? undefined : departmentId ?? ( searchParams.get("categoryId") ? Number(searchParams.get("categoryId")) : undefined);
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
    setSelectedCategory(departmentId);
    setSearchQuery("");
    setDebouncedSearchQuery("");
    groups.reset();
    setMinPrice("");
    setMaxPrice("");
    setColorFilter("");
    setCatalogQuickFilter("all");
  };

  const categoryId = apparelSlug ? departmentId : departmentId ?? selectedCategory;
  const facetsQuery = trpc.store.productVariantFacets.useQuery(isPhysicalCatalog ? { categoryId } : undefined, { enabled: isPhysicalCatalog });
  const shelf=isDigitalCatalog && !isPhysicalCatalog;
  const productsQuery = trpc.store.products.useQuery({
    categoryId:shelf ? undefined : categoryId,
    search:shelf ? undefined : debouncedSearchQuery || undefined,
    type: isTypeScoped ? (isPhysicalCatalog ? "physical" : "digital") : undefined,
    minPrice: lang === "vi" && minPrice ? Number(minPrice) : undefined,
    maxPrice: lang === "vi" && maxPrice ? Number(maxPrice) : undefined,
    color: isPhysicalCatalog ? (colorFilter || undefined) : undefined,
  });

  const categories = (categoriesQuery.data || []).filter(category => {
    if (wholesaleOnly) return category.slug === "si";
    if (apparelSlug) return category.slug === apparelSlug;
    if (design) return isDesignCategory(category.slug);
    if (football) return kitCategories.has(category.slug) && !isDesignCategory(category.slug);
    if (category.slug === "si") return false;
    return !isTypeScoped || category.type==="all" || category.type === (isPhysicalCatalog ? "physical" : "digital");
  });
  let products = (productsQuery.data || []).filter(product => {
    if (wholesaleOnly) return product.categorySlug === "si";
    if (apparelSlug) return product.type === "physical" && product.categorySlug === apparelSlug;
    if (design) return isDesignApparel(product);
    if (football) return isKit(product) && !isDesignApparel(product);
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
  const [quickViewProduct, setQuickViewProduct] = useState<(typeof products)[number] | null>(null);
  const quickViewPlaceholder = getProductImagePlaceholder(quickViewProduct ? catalogName(quickViewProduct, lang) : undefined);
  const quickViewCover = quickViewProduct ? productCardGallery(quickViewProduct)[0] || quickViewPlaceholder : quickViewPlaceholder;
  const displayPrice = (p: (typeof products)[number]) => localizedPriceUsd(previewPrice(p), lang, p.type === "digital" ? p.priceUsd : undefined);
  if (lang === "en") products = products.filter(p=>(!minPrice || displayPrice(p)>=Number(minPrice)) && (!maxPrice || displayPrice(p)<=Number(maxPrice)));
  const collection=selectedCollection(searchParams);
  const exactDigital = shelf && !collection && !department && initialCategory ? initialCategory : undefined;
  const digitalCategory = exactDigital ? categoriesQuery.data?.find(c=>c.id===exactDigital) : undefined;
  const shelfItems=shelf?(productsQuery.data||[]).filter(p=>p.type==="digital" && p.categorySlug!=="si" &&
    p.categorySlug!=="do-thanh-ly" && (!exactDigital || p.categoryId===exactDigital) && (!collection || collectionFor(p)===collection)).sort(newestFirst):[];
  const groups = useCatalogTabs(products, routeSearch, lang==="vi");
  products = groups.items;
  if (sortBy === "price-asc") {
    products = [...products].sort((a, b) => displayPrice(a) - displayPrice(b));
  } else if (sortBy === "price-desc") {
    products = [...products].sort((a, b) => displayPrice(b) - displayPrice(a));
  } else if (sortBy === "name") {
    products = [...products].sort((a, b) => a.name.localeCompare(b.name));
  }

  const vi=lang==="vi";
  if (shelf) {
    const active=department?.key==="fonts"?"font":"all";
    return <StoreLayout catalogSearch={{value:searchQuery,change:setSearchQuery}}>
      <DigitalShelf categoryTitle={digitalCategory?catalogName(digitalCategory,lang):undefined}
        categories={!collection && !department && !exactDigital?categoriesQuery.data:undefined}
        key={routeSearch} vi={vi} first={collection?"all":active} collection={collection} items={shelfItems} loading={isCatalogLoading}
        error={productsQuery.isError} retry={()=>productsQuery.refetch()} search={searchQuery} change={setSearchQuery}/>
    </StoreLayout>
  }
  const title = selectedDesign ? (vi ? selectedDesign.vi : selectedDesign.en) : amacFootball ? (lang === "vi" ? "Áo bóng đá AMAC" : "AMAC Football Apparel") : department ? (lang === "vi" ? department.vi : department.en) : wholesaleOnly ? (lang === "vi" ? "Sản phẩm sỉ" : "Wholesale products") : isPrintShop ? (lang === "vi" ? "Áo in hình" : "Printed T-shirts") : isPhysicalCatalog ? (lang === "vi" ? "Áo bóng đá & phụ kiện" : "Football kits & accessories") : isDigitalCatalog ? (lang === "vi" ? "File thiết kế" : "Design files") : (lang === "vi" ? "Tất cả sản phẩm" : "All products");
  const category = !apparelSlug && !departmentId && categories.find(c=>c.id===selectedCategory);
  const selected = [...groups.selected, category && catalogName(category,lang),
    catalogQuickFilter!=="all" && (catalogQuickFilter==="digital"?(vi?"File số":"Digital"):(vi?"Hàng vật lý":"Physical")),
    colorFilter, minPrice && (vi?"Từ "+Number(minPrice).toLocaleString("vi-VN")+" ₫":"From $"+minPrice),
    maxPrice && (vi?"Đến "+Number(maxPrice).toLocaleString("vi-VN")+" ₫":"To $"+maxPrice)
  ].filter((label):label is string=>!!label);
  return (
    <StoreLayout catalogSearch={{value:searchQuery,change:setSearchQuery}}>
      <div className="catalog-page">
        {!wholesaleOnly && !department && !initialCategory && !searchQuery.trim() && <div className="catalog-directory">
          <ShopCategories categories={categoriesQuery.data} vi={vi} section="physical" skipTiles heading/>
          {!isTypeScoped && <ShopCategories categories={categoriesQuery.data} vi={vi} section="digital" heading/>}
        </div>}
        {football && !amacFootball && <ShopCategories categories={categories} vi={vi} section="physical" selected={selectedCategory}/>}
        {(design || amacFootball || department?.key==="volleyball") && <nav aria-label={vi?"Danh mục quần áo thiết kế":"Custom teamwear categories"} className="mb-3 flex flex-wrap gap-2">
          <Link href={designCategoryHref()} aria-current={design&&!selectedDesign?"page":undefined} className={`rounded-md border px-3 py-2 text-sm font-semibold ${design&&!selectedDesign?"border-sky-700 bg-sky-50 text-sky-800":"border-slate-200 text-slate-700"}`}>{vi?"Tất cả quần áo thiết kế":"All custom teamwear"}</Link>
          {designCategories.filter(c=>!categoriesQuery.data || categoriesQuery.data.some(row=>row.slug===c.slug)).map(c=><Link key={c.slug} href={designCategoryHref(c.slug)} aria-current={apparelSlug===c.slug?"page":undefined} className={`rounded-md border px-3 py-2 text-sm font-semibold ${apparelSlug===c.slug?"border-sky-700 bg-sky-50 text-sky-800":"border-slate-200 text-slate-700"}`}>{vi?c.vi:c.en}</Link>)}
        </nav>}
        <CatalogToolbar vi={vi} busy={isCatalogLoading} count={products.length} title={title}
          sort={{value:sortBy,change:setSortBy}} reset={clearCatalogFilters} quickTeams={groups.quickTeams} selected={selected}>
          {!isTypeScoped && <fieldset><legend>{vi?"Loại sản phẩm":"Product type"}</legend>
            <div className="facet-choices">{(["all","physical","digital"] as const).map((key,i)=>
              <button type="button" className="facet-choice" key={key} onClick={()=>{setCatalogQuickFilter(key);setSelectedCategory(undefined);groups.reset()}}
                aria-pressed={catalogQuickFilter===key}>{(vi?["Tất cả","Hàng vật lý","File số"]:["All","Physical","Digital"])[i]}</button>)}</div>
          </fieldset>}
          {!apparelSlug && !departmentId && <label>{vi?"Danh mục":"Category"}
            <select value={selectedCategory??""} onChange={event=>{setSelectedCategory(event.target.value?Number(event.target.value):undefined);groups.reset()}}>
              <option value="">{vi?"Tất cả danh mục":"All categories"}</option>
              {categories.filter(c=>catalogQuickFilter==="all" || c.type==="all" || c.type===catalogQuickFilter).map(c=>
                <option key={c.id} value={c.id}>{catalogName(c,lang)}</option>)}
            </select>
          </label>}
          <fieldset><legend>{vi?"Khoảng giá (₫)":"Price range ($)"}</legend>
            <div className="price-pair">{[minPrice,maxPrice].map((price,i)=>{
              const label=vi?(i?"Giá đến":"Giá từ"):(i?"Max price":"Min price");
              return <input key={i} type="number" inputMode="decimal" min="0" aria-label={label} placeholder={label}
                value={price} onChange={event=>(i?setMaxPrice:setMinPrice)(event.target.value)}/>;
            })}</div>
          </fieldset>
          {isPhysicalCatalog && !!facetsQuery.data?.colors?.length && <label>{vi?"Màu sắc":"Color"}
            <select value={colorFilter} onChange={event=>setColorFilter(event.target.value)}>
              <option value="">{vi?"Mọi màu sắc":"All colors"}</option>
              {facetsQuery.data.colors.map(color=><option key={color} value={color}>{color}</option>)}
            </select>
          </label>}
          {groups.tabs}
        </CatalogToolbar>
        {isDigitalCatalog && <p className="catalog-offer">{digitalOffer(vi)}</p>}

        {/* Product Grid */}
        {productsQuery.isError ? <button className="my-5 underline" onClick={()=>void productsQuery.refetch()}>{vi?"Chưa tải được sản phẩm. Thử lại":"Could not load products. Retry"}</button>
        : isCatalogLoading ? (
          <div className="merch-grid" aria-busy="true">
            {Array.from({ length: 8 }).map((_, index) => <div key={index} className="overflow-hidden border border-slate-200 bg-white"><div className="aspect-square animate-pulse bg-slate-200" /><div className="space-y-3 p-4"><div className="h-3 w-4/5 animate-pulse bg-slate-200" /><div className="h-3 w-full animate-pulse bg-slate-100" /><div className="h-4 w-1/3 animate-pulse bg-slate-200" /></div></div>)}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-200">
            <Download className="w-16 h-16 mx-auto mb-3 text-slate-300" />
            <h3 className="text-base font-bold text-slate-800">
              {lang === 'vi' ? 'Không tìm thấy sản phẩm phù hợp' : 'No products found'}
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
          <div className="merch-grid">
            {products.map((p, index) => <ProductCard
              key={p.id} product={p} lang={lang} price={previewPrice(p)}
              priceUsd={p.type === "digital" ? p.priceUsd : null} share={!wholesaleOnly} eager={index < 4}
              actions={<>
                <button type="button" onClick={()=>setQuickViewProduct(p)} aria-label={(vi?"Xem nhanh ":"Quick view ")+catalogName(p,lang)}>
                  <Eye size={16}/><span>{vi?"Xem nhanh":"Quick view"}</span>
                </button>
                <button type="button" disabled={addToCartMutation.isPending} onClick={()=>handleQuickAdd(p)}
                  aria-label={(p.artCount?(vi?"Chọn hình ":"Select designs "):isApparel(p)?(vi?"Chọn size ":"Select size "):(vi?"Thêm vào giỏ ":"Add to cart "))+catalogName(p,lang)}>
                  {isApparel(p)?<Shirt size={17}/>:<ShoppingBag size={17}/>}
                  <span>{p.artCount?(vi?"Chọn hình":"Select designs"):isApparel(p)?(vi?"Chọn size":"Select size"):(vi?"Thêm giỏ":"Add to cart")}</span>
                </button>
              </>} />)}
          </div>
        )}
      </div>
      <Dialog open={Boolean(quickViewProduct)} onOpenChange={open => { if (!open) setQuickViewProduct(null); }}>
        <DialogContent className="max-w-2xl max-h-[90dvh] overflow-y-auto border-slate-200 bg-white p-0 text-slate-900">
          {quickViewProduct && <div className="grid sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"><div className="aspect-square max-h-[36dvh] bg-slate-50 p-3 sm:max-h-none"><CatalogImage size={960} loading="eager" src={quickViewCover} alt={catalogName(quickViewProduct, lang)} className="h-full w-full object-contain" onError={event => { const fallback = getStoragePreviewFallback(quickViewCover); const image = event.currentTarget; if (fallback && image.getAttribute("src") !== fallback) image.src = fallback; else if (image.getAttribute("src") !== quickViewPlaceholder) image.src = quickViewPlaceholder; }} /></div><div className="flex flex-col p-6"><DialogHeader><Badge className={`w-fit ${quickViewProduct.type === "physical" ? "bg-sky-100 text-sky-800" : "bg-violet-100 text-violet-800"}`}>{quickViewProduct.type === "physical" ? (lang === 'vi' ? 'Hàng vật lý' : 'Physical item') : (lang === 'vi' ? 'Tài nguyên số' : 'Digital asset')}</Badge><DialogTitle className="mt-3 text-left font-display text-3xl font-black leading-tight text-slate-900">{catalogName(quickViewProduct, lang)}</DialogTitle><DialogDescription className="mt-3 line-clamp-4 text-left text-sm leading-relaxed text-slate-600">{catalogDescription(quickViewProduct, lang) || (lang === 'vi' ? 'Mở chi tiết để xem toàn bộ thông tin sản phẩm.' : 'Open details to view the full product information.')}</DialogDescription></DialogHeader><ProductSku product={quickViewProduct} lang={lang} /><div className="mt-5 space-y-3"><p className="text-2xl font-black text-[#0759b8]">{catalogPriceLabel(quickViewProduct, lang, previewPrice(quickViewProduct))}</p>{quickViewProduct.type === "physical" ? <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900"><p className="font-black">{lang === 'vi' ? 'Phân loại sản phẩm' : 'Product options'}</p><p className="mt-1 leading-relaxed">{isApparel(quickViewProduct) ? (lang === 'vi' ? 'Mở chi tiết để chọn mẫu áo, kiểu in và size.' : 'Choose your design, printing and size in the product details.') : lang === 'vi' ? 'Mở chi tiết để chọn màu, size và số lượng theo từng SKU.' : 'Open details to choose colour, size and quantity by SKU.'}</p></div> : <div className="rounded-xl border border-violet-200 bg-violet-50 p-3 text-xs leading-relaxed text-violet-900"><p className="font-black">{lang === 'vi' ? 'Tài nguyên số' : 'Digital asset'}</p><p className="mt-1">{lang === 'vi' ? 'Liên kết tải được mở sau khi giao dịch được xác nhận.' : 'Your download link becomes available once payment is confirmed.'}</p></div>}</div><Link href={`/product/${quickViewProduct.slug}`} onClick={() => setQuickViewProduct(null)} className="mt-4 inline-flex justify-center rounded-xl bg-slate-900 px-4 py-3 text-sm font-black text-white transition hover:bg-sky-500 hover:text-slate-950">{lang === 'vi' ? 'Xem chi tiết & chọn SKU' : 'View details & choose SKU'}</Link></div></div>}
        </DialogContent>
      </Dialog>
    </StoreLayout>
  );
}