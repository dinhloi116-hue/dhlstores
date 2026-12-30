import { CatalogImage } from "@/components/CatalogImage";
import { stripRetailOrderCopy } from "@shared/retail-copy";
import { StorePolicies } from "./StorePolicies";
import { designOffer } from "@shared/art-pricing";
import { digitalOffer, orderSavings } from "../../../shared/store-promotions";
import { shopStorage } from "@/lib/shopStorage";
import { ShopContacts } from "@/components/ShopContacts";
import { publicDepartments } from "@shared/shop-categories";
import { ShopCategories } from "./ShopCategories";
import { amacFootballSlug } from "@/lib/departments";
import ShopRail from "./ShopRail";
import { ShopSign, wholesaleUrl } from "./FootballShop";
import React, { useState, useEffect } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import { translations, getClientLanguage, Language, setSelectedLanguage } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ChevronRight, Globe2, ShoppingBag, User as UserIcon, ShieldCheck, Download, Package, Menu, X, LogOut, House, Wrench, BookOpen, MapPin, History, Bell, LoaderCircle, Scale, Camera, Upload, Search, Heart } from "lucide-react";
import { toast } from "sonner";
import CustomerContactHub from "@/components/CustomerContactHub";
import { getComparedProductIds } from "@/lib/customer-tools";
import { dhlSportsLogo } from "@/lib/dhlSportsLogo";
import { formatLocalizedPrice, localizedPriceUsd } from "@/lib/pricing";
import { FIRST_CART_ADD_EVENT } from "@/lib/cart-events";

export default function StoreLayout({ children, hideCart = false, catalogSearch }: {
  children: React.ReactNode;
  hideCart?: boolean;
  catalogSearch?: { value:string; change:(term:string)=>void };
}) {
  const [location] = useLocation();
  const params = new URLSearchParams(useSearch());
  const routeDepartment=params.get("department");
  const active = location === "/products" ? (routeDepartment==="volleyball" || routeDepartment==="football"&&params.get("category")===amacFootballSlug ? "design" : routeDepartment) || params.get("type") || "all" : location === "/product/thanh-ly" ? "sale" : null;
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const publicCategories=trpc.store.categories.useQuery(undefined,{
    enabled:mobileMenuOpen || location==="/" || location.startsWith("/product"),
    staleTime:60_000,
  }).data;
  const [finding, setFinding] = useState(false);
  const searchInput = React.useRef<HTMLInputElement>(null);
  useEffect(()=>{ if (finding) searchInput.current?.focus(); },[finding]);
  const detail = /^\/products?\//.test(location) && !location.endsWith("/thanh-ly");
  const [cartOpen, setCartOpen] = useState(false);
  const [accountNavPending, setAccountNavPending] = useState(false);
  const [comparedCount, setComparedCount] = useState(() => getComparedProductIds().length);
  const [imageSearchOpen, setImageSearchOpen] = useState(false);
  const [imageSearchPreview, setImageSearchPreview] = useState<string | null>(null);
  const [imageSearchResults, setImageSearchResults] = useState<Array<{ productId: number; confidence: number; reason: string; product?: { id: number; name: string; slug: string; image?: string | null; price: string | number; type: string } }>>([]);
  const imageSearchMutation = trpc.store.imageSearch.useMutation({ onSuccess: result => { setImageSearchResults(result.matches as typeof imageSearchResults); if (!result.matches.length) toast.info(result.message); }, onError: error => toast.error(error.message) });
  const recordVisit = trpc.analytics.recordVisit.useMutation();
  const visitors = trpc.analytics.todayVisitors.useQuery(undefined, {
    enabled: recordVisit.isSuccess || recordVisit.isError,
    refetchInterval: 60000,
    staleTime: 15000,
    retry: 1,
  });
  const siteSettingsQuery = trpc.store.siteSettings.useQuery();
  const notificationOrdersQuery = trpc.store.myOrders.useQuery(undefined, { enabled: isAuthenticated, staleTime: 20_000, refetchInterval: isAuthenticated ? 30_000 : false });
  const attentionOrderCount = (notificationOrdersQuery.data || []).filter(order => order.paymentStatus === "pending" || order.status === "processing" || order.status === "shipping").length;

	  const [lang, setLang] = useState<Language>(getClientLanguage());

	  useEffect(() => {
	    const syncLanguage = () => setLang(getClientLanguage());
	    window.addEventListener('dhlstores-language-detected', syncLanguage);
	    return () => window.removeEventListener('dhlstores-language-detected', syncLanguage);
	  }, []);
	  useEffect(() => {
    document.documentElement.lang = lang;
    if (location.startsWith("/product") || location.startsWith("/products/")) return;
    const isEnglish = lang === "en";
    const title = isEnglish ? "DHL Stores | Football kits, accessories and design resources" : "DHL Stores | Cửa hàng bóng đá, áo đấu và phụ kiện";
    const description = isEnglish ? "Shop football jerseys, namesets, sleeve patches and digital sports design resources at DHL Stores." : "Mua áo bóng đá, nameset, patch tay và tài nguyên thiết kế thể thao tại DHL Stores.";
    document.title = title;
    const setMeta = (name: string, content: string, property = false) => {
      const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`;
      let element = document.head.querySelector<HTMLMetaElement>(selector);
      if (!element) { element = document.createElement("meta"); element.setAttribute(property ? "property" : "name", name); document.head.appendChild(element); }
      element.content = content;
    };
    setMeta("description", description);
    setMeta("og:title", title, true);
    setMeta("og:description", description, true);
    setMeta("og:locale", isEnglish ? "en_US" : "vi_VN", true);
    setMeta("og:locale:alternate", isEnglish ? "vi_VN" : "en_US", true);
  }, [lang, location]);
  useEffect(() => {
    setAccountNavPending(false);
    setMobileMenuOpen(false);
    setFinding(false);
  }, [location]);

  useEffect(() => {
    const openImageSearch = () => setImageSearchOpen(true);
    const handleOpenCustomerAuth = () => startLogin();
    window.addEventListener("dhlstores-open-image-search", openImageSearch);
    window.addEventListener("dhlstores-open-customer-auth", handleOpenCustomerAuth);
    return () => {
      window.removeEventListener("dhlstores-open-image-search", openImageSearch);
      window.removeEventListener("dhlstores-open-customer-auth", handleOpenCustomerAuth);
    };
  }, []);

  useEffect(() => {
    const refreshCompared = () => setComparedCount(getComparedProductIds().length);
    window.addEventListener("dhlstores-customer-tools", refreshCompared);
    return () => window.removeEventListener("dhlstores-customer-tools", refreshCompared);
  }, []);

  useEffect(() => {
    const key = 'dhl_visitor_id';
    let visitorId = shopStorage.getItem(key);
    if (!visitorId) {
      visitorId = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      shopStorage.setItem(key, visitorId);
    }
    recordVisit.mutate({ visitorId, path: location });
  }, [location]);

  const t = translations[lang];
  const navHome = siteSettingsQuery.data?.navHome || t.home;
  const handleImageSearchFile = (file: File | undefined) => {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { toast.error(lang === "vi" ? "Vui lòng chọn ảnh JPG, PNG hoặc WebP" : "Choose a JPG, PNG or WebP image"); return; }
    if (file.size > 6 * 1024 * 1024) { toast.error(lang === "vi" ? "Ảnh tìm kiếm tối đa 6 MB" : "Image search supports up to 6 MB"); return; }
    const reader = new FileReader();
    reader.onload = () => { const dataUrl = String(reader.result || ""); setImageSearchPreview(dataUrl); setImageSearchResults([]); imageSearchMutation.mutate({ mimeType: file.type as "image/jpeg" | "image/png" | "image/webp", base64: dataUrl }); };
    reader.readAsDataURL(file);
  };

  const toggleLanguage = () => {
    const nextLang = lang === 'vi' ? 'en' : 'vi';
    setSelectedLanguage(nextLang);
    setLang(nextLang);
    toast.success(nextLang === 'vi' ? 'Đã chuyển sang tiếng Việt' : 'Switched to English');
  };

  const utils = trpc.useUtils();
  const cartQuery = trpc.store.cart.useQuery();
  const updateCartMutation = trpc.store.updateCart.useMutation({
    onSuccess: () => {
      toast.success(lang === 'vi' ? 'Đã cập nhật số lượng trong giỏ hàng' : 'Cart quantity updated');
      utils.store.cart.invalidate();
    },
    onError: error => {
      toast.error(error.message || (lang === 'vi' ? "Không thể cập nhật số lượng" : "Unable to update quantity"));
      utils.store.cart.invalidate();
    }
  });
  const removeCartMutation = trpc.store.removeFromCart.useMutation({
    onSuccess: () => {
      toast.success(lang === 'vi' ? "Đã xóa sản phẩm khỏi giỏ hàng" : "Item removed from cart");
      utils.store.cart.invalidate();
    }
  });
  const clearCartMutation = trpc.store.clearCart.useMutation({
    onSuccess: () => {
      toast.success(lang === 'vi' ? "Đã xóa toàn bộ giỏ hàng" : "Cart cleared");
      utils.store.cart.invalidate();
    },
    onError: error => toast.error(error.message),
  });

  const cartItems = cartQuery.data || [];
  const cartItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const handleFirstCartAdd = () => {
      if (isAuthenticated || cartItems.length > 0) return;
      try {
        if (sessionStorage.getItem("dhlstores-first-cart-prompt") === "shown") return;
        sessionStorage.setItem("dhlstores-first-cart-prompt", "shown");
      } catch {
        // Private browsing can reject sessionStorage; the prompt is still optional.
      }
      setCartOpen(true);
    };
    window.addEventListener(FIRST_CART_ADD_EVENT, handleFirstCartAdd);
    return () => window.removeEventListener(FIRST_CART_ADD_EVENT, handleFirstCartAdd);
  }, [cartItems.length, isAuthenticated]);

  const cartSubtotal = cartItems.reduce((sum, item) => {
    const price = item.product ? parseFloat(item.product.price) + Number(item.variant?.priceAdjustment || 0) : 0;
    return sum + price * item.quantity;
  }, 0);

  const cartUsd = cartItems.reduce((sum, {product, variant, quantity}) => {
    if (!product) return sum;
    const price = Number(product.price) + Number(variant?.priceAdjustment || 0);
    return sum + quantity * localizedPriceUsd(price, "en", product.type === "digital" ? product.priceUsd : undefined);
  }, 0);
  const cartSavings = orderSavings(cartItems.map(({product, variant, quantity})=>{
    const base=Number(product?.price || 0)+Number(variant?.priceAdjustment || 0);
    const digital=product?.type==="digital";
    return {digital,quantity,productId:product?.id,variantId:variant?.id,artCount:product?.artCount,sku:lang==="vi"||product?.artCount?product?.sku:undefined,amount:quantity*(lang==="vi"?base:localizedPriceUsd(base,"en",digital?product?.priceUsd:undefined))};
  }));
  const formatCurrency = (val: number) => {
    return formatLocalizedPrice(val, lang);
  };

  const displayUserName = user?.name?.trim() || user?.username || user?.email?.split("@")[0] || (lang === "vi" ? "Khách hàng" : "Customer");
  const displayUserEmail = user?.email || "";
  const userInitial = displayUserName.slice(0, 1).toUpperCase();

  const logoPath = dhlSportsLogo;
  return (
    <div data-front={location === "/"} data-item={detail} data-finding={finding} data-catalog={!!catalogSearch} className="shop-v3 min-h-screen flex flex-col bg-white pb-16 text-slate-900 font-sans selection:bg-sky-400 selection:text-slate-950 md:pb-0">
      <aside data-digital-deal aria-label={lang === "vi" ? "Ưu đãi file số" : "Digital deals"} className="club-info">
        <div>
          <a href="https://zalo.me/0963898871" target="_blank" rel="noopener noreferrer">Zalo 0963 898 871</a>
          <Link href="/products?type=digital">{designOffer(lang === "vi")}</Link>
          <nav>
            <a href={wholesaleUrl} target="_blank" rel="noopener noreferrer">{lang === "vi" ? "Mua sỉ ↗" : "Wholesale ↗"}</a>
            <Link href="/orders">{lang === "vi" ? "Tra đơn hàng" : "Track order"}</Link>
            <Link href="/tools">{lang === "vi" ? "Công cụ" : "Tools"}</Link>
          </nav>
        </div>
      </aside>
      <header className="club-header sticky top-0 z-40 bg-white text-slate-950">
        <div className="club-bar">
          <button type="button" className="club-menu" aria-expanded={mobileMenuOpen}
            aria-label={lang === "vi" ? "Menu cửa hàng" : "Store menu"} onClick={() => setMobileMenuOpen(v => !v)}>
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
          <ShopSign logo={logoPath} home={navHome} />
          <form role="search" className="club-search" action="/products" onSubmit={e=>{
            if (catalogSearch) { e.preventDefault(); searchInput.current?.blur(); }
          }}>
            <button type="submit" aria-label={lang==="vi" ? "Tìm" : "Search"}><Search size={19}/></button>
            <input type="search" name="search" autoComplete="off" ref={searchInput}
              {...(catalogSearch ? {value:catalogSearch.value, onChange:(e:React.ChangeEvent<HTMLInputElement>)=>catalogSearch.change(e.target.value)} : {})} aria-label={lang==="vi"?"Tìm sản phẩm":"Search products"}
              placeholder={catalogSearch ? (lang==="vi"?"Tìm trong danh mục này…":"Search this category…") :
                (lang==="vi"?"Tìm tên áo, đội bóng, mã SKU…":"Search shirts, teams, SKUs…")} />
            <button type="button" onClick={() => setImageSearchOpen(true)}
              title={lang==="vi"?"Tìm bằng ảnh":"Search by image"}
              aria-label={lang==="vi"?"Tìm kiếm bằng hình ảnh":"Search by image"}><Camera size={20}/></button>
          </form>
          <div className="club-actions">
            {location!=="/" && !catalogSearch && <button className="club-find" type="button" aria-expanded={finding}
              aria-label={lang==="vi"?"Tìm sản phẩm":"Search products"} onClick={()=>setFinding(v=>!v)}>
              {finding?<X size={20}/>:<Search size={20}/>}
            </button>}
            <button type="button" className="club-language" onClick={toggleLanguage}
              aria-label={lang === 'vi' ? 'Chuyển sang tiếng Anh' : 'Switch to Vietnamese'}>
              <Globe2 size={16}/>{lang === 'vi' ? 'VI' : 'EN'}
            </button>
            {/* Cart Trigger */}
            {!hideCart && <div className="group/cart relative">
            <Sheet open={cartOpen} onOpenChange={setCartOpen}>
              <SheetTrigger asChild>
                <Button id="header-cart-trigger" data-authenticated={isAuthenticated ? "true" : "false"} aria-label={`${lang === 'vi' ? 'Mở giỏ hàng, ' : 'Open cart, '}${cartItemCount} ${lang === 'vi' ? 'sản phẩm' : 'items'}${isAuthenticated ? (lang === 'vi' ? ', đã đăng nhập' : ', signed in') : ''}`} variant="outline" size="sm" className="relative h-10 shrink-0 border-0 text-slate-950 shadow-none gap-1.5">
                  <ShoppingBag className="size-5" />
                  <span className="hidden lg:inline">{t.cart}</span>
                  {cartItemCount > 0 && (
                    <Badge className="absolute -top-2 -right-2 bg-slate-900 text-sky-400 font-bold px-1.5 py-0.5 text-xs rounded-full">
                      {cartItemCount}
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent className="flex w-[min(100vw,26rem)] flex-col border-slate-200 bg-white text-slate-900 max-lg:inset-x-0 max-lg:bottom-0 max-lg:top-auto mobile-cart max-lg:h-[min(90dvh,42rem)] max-lg:w-full max-lg:max-w-none max-lg:rounded-t-3xl max-lg:rounded-b-none sm:max-w-md">
                <SheetHeader className="border-b border-slate-100 pb-4">
                  <SheetTitle className="text-slate-900 flex items-center justify-between gap-2 pr-7 font-bold">
                    <span>{t.cartTitle}</span>
                    <Badge variant="outline" className="border-sky-500 text-sky-600">
                      {cartItemCount} {lang === "vi" ? "món" : "items"}
                    </Badge>
                  </SheetTitle>
                </SheetHeader>

                <div className="cart-items px-2 min-h-0 flex-1 overflow-y-auto py-4 space-y-4">
                  {cartItems.length === 0 ? (
                    <div className="text-center py-16 text-slate-500">
                      <ShoppingBag className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                      <p className="font-semibold">{t.emptyCart}</p>
                      <p className="text-xs text-slate-400 mt-1">{t.emptyCartDesc}</p>
                    </div>
                  ) : (
                    cartItems.map(item => {
                      const p = item.product;
                      if (!p) return null;
                      return (
                        <div key={item.id} className="flex gap-3 items-center bg-slate-50 p-3 rounded-xl border border-slate-200">
                          <CatalogImage size={160} src={item.variant?.image || p.image} alt={p.name} className="w-14 h-14 object-cover rounded-lg border border-slate-200" />
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-semibold line-clamp-2 break-words text-slate-900">{p.name}</h4>
                            {(item.attributes || item.variant) && <p className="text-xs text-sky-600 font-semibold">{(() => {const details=item.attributes || [p.artCount && item.variant?.sku,item.variant?.size && `Size: ${item.variant.size}`, item.variant?.color && `Màu: ${item.variant.color}`, ...(item.variant?.attributes || "").split(/\n|;/).map(value => value.trim()).filter(Boolean)].filter(Boolean).join(" · "); return p.type==="physical" && p.categorySlug!=="si" ? stripRetailOrderCopy(details) : details;})()}</p>}
                            <p className="text-xs text-slate-500 mt-1">{formatLocalizedPrice(parseFloat(p.price) + Number(item.variant?.priceAdjustment || 0), lang, p.type === "digital" ? p.priceUsd : undefined)} x {item.quantity}</p>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <button
                              type="button"
                              aria-label={`${lang === 'vi' ? 'Xóa' : 'Remove'} ${p.name}`}
                              onClick={() => removeCartMutation.mutate({ cartItemId: item.id })}
                              className="text-xs text-rose-600 hover:text-rose-700 font-semibold"
                            >
                              {lang === 'vi' ? 'Xóa' : 'Remove'}
                            </button>
                            {!p.artCount && <div aria-busy={updateCartMutation.isPending} className={`flex items-center gap-1 rounded border border-slate-200 bg-white px-1.5 py-0.5 shadow-xs transition-opacity ${updateCartMutation.isPending ? 'animate-pulse opacity-70' : 'opacity-100'}`}>
                              <button
                                type="button"
                                aria-label={`Giảm số lượng ${p.name}`}
                                disabled={updateCartMutation.isPending || item.quantity <= 1}
                                onClick={() => {
                                  if (updateCartMutation.isPending || item.quantity <= 1) return;
                                  updateCartMutation.mutate({ cartItemId: item.id, quantity: item.quantity - 1 });
                                }}
                                className="text-slate-600 hover:text-black px-1 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-40"
                              >-</button>
                              <span className="text-xs font-bold px-1">{item.quantity}</span>
                              <button
                                type="button"
                                aria-label={`Tăng số lượng ${p.name}`}
                                disabled={updateCartMutation.isPending}
                                onClick={() => {
                                  if (updateCartMutation.isPending) return;
                                  updateCartMutation.mutate({ cartItemId: item.id, quantity: item.quantity + 1 });
                                }}
                                className="text-slate-600 hover:text-black px-1 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-40"
                              >+</button>
                            </div>}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {cartItems.length > 0 && (
                  <div className="border-t border-slate-100 pt-4 space-y-4">
                    <div className="flex items-center justify-between gap-3 text-sm font-semibold">
                      <span className="text-slate-500">{t.subtotal}:</span>
                      <span className="text-lg font-black text-sky-600">{formatLocalizedPrice(cartSubtotal, lang, cartUsd)}</span>
                    </div>
                    {(cartSavings.digitalCount>0 || cartSavings.designGroups.length>0) && <div className="space-y-1 text-xs font-semibold text-emerald-800">
                      {cartSavings.digitalCount>0 && <div>{digitalOffer(lang==="vi")}</div>}
                      {cartSavings.designGroups.map(g=><div key={g.productId}>{g.selected}/{g.count} {lang==="vi"?"hình":"designs"} {g.percent?" · −"+g.percent+"%":""}</div>)}
                      {cartSavings.pairSaving>0 && <div>Đã áp dụng combo Pháp EURO 2024 · 159.000 ₫/cặp</div>}
                      {cartSavings.amount>0 && <>
                        <div className="flex justify-between"><span>{lang==="vi"?"Giảm tự động":"Automatic discount"}</span><span>−{formatLocalizedPrice(cartSavings.amount,lang,cartSavings.amount)}</span></div>
                        <div className="flex justify-between text-base font-black"><span>{lang==="vi"?"Sau giảm":"After discount"}</span><span>{formatLocalizedPrice(cartSubtotal-cartSavings.amount,lang,cartUsd-cartSavings.amount)}</span></div>
                      </>}
                    </div>}
                    <button type="button" disabled={clearCartMutation.isPending} onClick={() => { if (window.confirm(lang === 'vi' ? 'Xóa toàn bộ sản phẩm khỏi giỏ hàng?' : 'Remove all items from cart?')) clearCartMutation.mutate(); }} className="w-full rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-black text-rose-700 transition hover:bg-rose-50 disabled:opacity-50">{clearCartMutation.isPending ? (lang === 'vi' ? 'Đang xóa…' : 'Clearing…') : (lang === 'vi' ? 'Xóa toàn bộ giỏ hàng' : 'Clear cart')}</button>
                    <Button
                      onClick={() => {
                        setCartOpen(false);
                        window.location.href = "/checkout";
                      }}
                      className="w-full rounded-lg bg-slate-950 py-3 text-base font-bold text-white hover:bg-slate-700"
                    >
                      {t.checkoutBtn}
                    </Button>
                  </div>
                )}
              </SheetContent>
            </Sheet>
            </div>}

            {isAuthenticated && user && <Link href="/account#orders" aria-label={lang === 'vi' ? 'Thông báo đơn hàng' : 'Order notifications'} className="relative hidden lg:inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"><Bell className="h-4 w-4" />{attentionOrderCount > 0 && <Badge className="absolute -right-2 -top-2 min-w-5 rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-black text-white">{attentionOrderCount > 99 ? '99+' : attentionOrderCount}</Badge>}</Link>}

            {/* Auth / Account */}
            {isAuthenticated && user ? (
              <div className="group relative hidden lg:block" onKeyDown={event => { if (event.key === "Escape") (event.currentTarget.querySelector("button") as HTMLButtonElement | null)?.focus(); }}>
                <Button variant="outline" size="sm" aria-haspopup="menu" aria-label={`${lang === 'vi' ? 'Tài khoản của ' : 'Account for '}${displayUserName}`} className="bg-slate-100 border-slate-200 hover:bg-slate-200 text-slate-800 font-bold gap-1.5">
                  {user.avatarUrl ? <img src={user.avatarUrl} alt={`${displayUserName} avatar`} className="h-6 w-6 rounded-full object-cover" /> : <span aria-hidden="true" className="grid h-6 w-6 place-items-center rounded-full bg-sky-100 text-[11px] font-black text-sky-700">{userInitial}</span>}
		                  <span className="hidden max-w-[9rem] truncate sm:inline">{displayUserName}</span>
                  <span className="sr-only">{displayUserEmail}</span>
                </Button>
                <div className="pointer-events-none invisible absolute right-0 top-full z-50 w-72 pt-2 opacity-0 translate-y-1 transition-all duration-150 group-hover:pointer-events-auto group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:pointer-events-auto group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-y-0">
                  <div role="menu" className="overflow-hidden rounded-2xl border border-slate-200 bg-white py-2 shadow-2xl ring-1 ring-slate-950/5">
                    {accountNavPending && <div className="flex items-center gap-2 border-b border-sky-100 bg-sky-50 px-4 py-2 text-[11px] font-bold text-sky-800"><LoaderCircle className="h-3.5 w-3.5 animate-spin" />{lang === 'vi' ? 'Đang mở mục…' : 'Opening section…'}</div>}
                    <div className="border-b border-slate-100 px-4 pb-3 pt-2"><p className="text-[10px] uppercase font-black tracking-wide text-slate-400">{lang === 'vi' ? 'Đang đăng nhập' : 'Signed in as'}</p><p className="mt-1 truncate text-xs font-black text-slate-800">{user.username || user.name || user.email}</p></div>
                    <div className="grid grid-cols-2 gap-1 p-2">
	                      <Link onClick={() => setAccountNavPending(true)} role="menuitem" href="/orders" className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-blue-50 hover:text-blue-700"><History className="h-4 w-4 text-blue-600" />{lang === 'vi' ? 'Đơn hàng' : 'Orders'}</Link>
	                      <Link onClick={() => setAccountNavPending(true)} role="menuitem" href="/saved" className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-rose-50 hover:text-rose-700"><Heart className="h-4 w-4 text-rose-500" />{lang === 'vi' ? 'Lưu mua sau' : 'Saved items'}</Link>
                      <Link onClick={() => setAccountNavPending(location!=="/account")} role="menuitem" href="/account#addresses" className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-cyan-50 hover:text-cyan-700"><MapPin className="h-4 w-4 text-cyan-600" />{lang === 'vi' ? 'Địa chỉ' : 'Addresses'}</Link>
                      <Link onClick={() => setAccountNavPending(location!=="/account")} role="menuitem" href="/account#downloads" className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-blue-50 hover:text-blue-700"><Download className="h-4 w-4 text-blue-600" />{lang === 'vi' ? 'File đã mua' : 'Downloads'}</Link>
                      <Link onClick={() => setAccountNavPending(location!=="/account")} role="menuitem" href="/account#account" className="col-span-2 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-slate-950"><Package className="h-4 w-4 text-slate-600" />{lang === 'vi' ? 'Cài đặt tài khoản' : 'Account settings'}</Link>
                    </div>
                    {user.role === 'owner' && <Link onClick={() => setAccountNavPending(true)} role="menuitem" href="/admin" className="mx-2 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-sky-50 hover:text-sky-700"><ShieldCheck className="h-4 w-4 text-sky-600" />{t.admin}</Link>}
                    <button onClick={() => logout()} className="mt-1 w-full border-t border-slate-100 px-4 pt-3 text-left flex items-center gap-2 text-xs font-bold text-rose-600 hover:text-rose-800"><LogOut className="w-4 h-4" />{t.logout}</button>
                  </div>
                </div>
              </div>
            ) : (
              <Button
                onClick={()=>startLogin()}
                className="club-login hidden lg:inline-flex shadow-none"
              >
                <UserIcon size={18}/>{lang==="vi"?"Đăng nhập / Đăng ký":"Sign in / Register"}
              </Button>
            )}

          </div>
        </div>

        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetContent side="left" className="store-menu w-[min(90vw,360px)] gap-0 overflow-y-auto bg-white text-slate-950">
            <SheetTitle className="px-5 py-4">{lang==="vi"?"Danh mục cửa hàng":"Shop menu"}</SheetTitle>
            <nav className="store-menu-links" onClick={()=>setMobileMenuOpen(false)}>
              <Link href="/"><House size={18}/>{navHome}</Link>
              <Link href="/products">{lang==="vi"?"Tất cả sản phẩm":"Shop all"} <ChevronRight size={16}/></Link>
              {publicDepartments(publicCategories).map(d=><Link key={d.key} href={d.href} data-department={d.key}>
                {lang==="vi"?d.vi:d.en}<ChevronRight size={16}/></Link>)}
              <ShopCategories section="physical" categories={publicCategories} vi={lang==="vi"} skipTiles/>
              <ShopCategories section="digital" categories={publicCategories} vi={lang==="vi"}/>
              <a href={wholesaleUrl} target="_blank" rel="noopener noreferrer">{lang==="vi"?"Shop sỉ":"Wholesale"} ↗</a>
              <Link href="/orders">{lang==="vi"?"Tra đơn hàng":"Track order"}</Link>
              <Link href="/tools">{lang==="vi"?"Công cụ":"Tools"}</Link>
              <button type="button" onClick={()=>setImageSearchOpen(true)}>{lang==="vi"?"Tìm bằng ảnh":"Search by image"}<Camera size={18}/></button>
              <button type="button" onClick={toggleLanguage}>{lang==="vi"?"English":"Tiếng Việt"}<Globe2 size={18}/></button>
              {user?.role==="owner" && <Link href="/admin">{t.admin}</Link>}
              {isAuthenticated?<Link href="/account#account">{t.account}</Link>:
                <button type="button" onClick={()=>startLogin()}>{lang==="vi"?"Đăng nhập / Đăng ký":"Sign in / Register"}</button>}
              <a href="https://zalo.me/0963898871" target="_blank" rel="noopener noreferrer">Zalo 0963 898 871</a>
            </nav>
          </SheetContent>
        </Sheet>
      </header>

      <Dialog open={imageSearchOpen} onOpenChange={open => { setImageSearchOpen(open); if (!open) { setImageSearchPreview(null); setImageSearchResults([]); imageSearchMutation.reset(); } }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto border-slate-200 bg-white sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-slate-900"><Camera className="h-5 w-5 text-cyan-600" />{lang === "vi" ? "Tìm sản phẩm bằng hình ảnh" : "Search products by image"}</DialogTitle>
            <DialogDescription>{lang === "vi" ? "Tải ảnh áo, patch, nameset hoặc tài nguyên tham khảo. Ảnh chỉ được dùng trong lần tìm kiếm này và không lưu vào tài khoản." : "Upload a jersey, patch, nameset or design reference. The query image is used for this search only and is not saved to your account."}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-cyan-200 bg-cyan-50/60 px-5 py-8 text-center transition hover:border-cyan-500 hover:bg-cyan-50">
              <input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="sr-only" onChange={event => handleImageSearchFile(event.target.files?.[0])} />
              {imageSearchPreview ? <img src={imageSearchPreview} alt="Ảnh truy vấn" className="max-h-48 rounded-xl object-contain shadow-sm" /> : <><Upload className="h-8 w-8 text-cyan-600" /><span className="mt-2 text-sm font-black text-slate-900">{lang === "vi" ? "Chọn ảnh hoặc chụp ảnh" : "Choose or capture an image"}</span><span className="mt-1 text-xs text-slate-500">JPG, PNG, WebP · tối đa 6 MB</span></>}
            </label>
            {imageSearchMutation.isPending && <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700"><Search className="h-4 w-4 animate-pulse text-cyan-600" />{lang === "vi" ? "Đang đối chiếu với catalog…" : "Comparing with the catalog…"}</div>}
            {!imageSearchMutation.isPending && imageSearchPreview && !imageSearchResults.length && !imageSearchMutation.error && <p className="rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-600">{lang === "vi" ? "Chưa có kết quả phù hợp. Hãy thử ảnh rõ hơn hoặc chụp gần sản phẩm." : "No close matches yet. Try a clearer or closer image."}</p>}
            {imageSearchResults.length > 0 && <div className="grid gap-3 sm:grid-cols-2">{imageSearchResults.map(match => match.product ? <Link key={match.productId} href={`/product/${match.product.slug}`} onClick={() => setImageSearchOpen(false)} className="flex gap-3 rounded-xl border border-slate-200 bg-white p-3 transition hover:border-cyan-400 hover:bg-cyan-50/40"><div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">{match.product.image ? <CatalogImage size={160} src={match.product.image} alt={match.product.name} className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-[10px] font-bold text-slate-400">DHL</div>}</div><div className="min-w-0"><p className="line-clamp-2 text-sm font-black text-slate-900">{match.product.name}</p><p className="mt-1 text-[11px] font-semibold text-cyan-700">{Math.round(match.confidence * 100)}% · {match.reason}</p></div></Link> : null)}</div>}
          </div>
        </DialogContent>
      </Dialog>

      {/* Main Content */}
      {(location === "/" || location.startsWith("/product")) &&
        <ShopRail active={active} vi={lang==="vi"} categories={publicCategories} />}
      <main key={location} className="dhl-page-enter flex-1">
        {children}
      </main>
      <nav aria-label={lang === 'vi' ? 'Điều hướng nhanh trên điện thoại' : 'Mobile quick navigation'} className="club-dock fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-8px_24px_rgba(15,23,42,0.1)] backdrop-blur md:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-4 gap-1">
          {[{ href: '/', label: lang === 'vi' ? 'Trang chủ' : 'Home', icon: House, active: location === '/' }, { href: '/products', label: lang === 'vi' ? 'Danh mục' : 'Catalog', icon: ShoppingBag, active: location.startsWith('/products') || location.startsWith('/product') }, { href: '/tools', label: lang === 'vi' ? 'Công cụ' : 'Tools', icon: Wrench, active: location.startsWith('/tools') }, { href: '/account', label: lang === 'vi' ? 'Tài khoản' : 'Account', icon: UserIcon, active: location.startsWith('/account') || location.startsWith('/orders') }].map(item => { const Icon = item.icon; return <Link key={item.href} href={item.href} aria-current={item.active ? 'page' : undefined} className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] font-black transition-colors active:scale-95 ${item.active ? 'text-slate-950 underline underline-offset-4' : 'text-slate-500 hover:text-slate-900'}`}><Icon className="h-4 w-4" /><span>{item.label}</span></Link>; })}
        </div>
      </nav>
      {comparedCount > 0 && <Link href="/compare" className="fixed bottom-20 left-4 z-40 md:bottom-5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-950 px-4 py-3 text-xs font-black text-white shadow-xl transition hover:-translate-y-0.5 hover:bg-indigo-700 sm:left-6"><Scale className="h-4 w-4 text-indigo-200" />So sánh <span className="grid h-5 min-w-5 place-items-center rounded-full bg-sky-400 px-1 text-[10px] text-slate-950">{comparedCount}</span></Link>}

      <footer className="border-t border-stone-200 bg-white text-slate-700">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-4 px-4 py-6 text-sm sm:px-8">
          <div>
            <Link href="/" className="font-black text-slate-950">DHL STORES</Link>
            {visitors.data != null && <p className="mt-1 text-xs text-slate-600">
              {lang === "vi" ? "Khách truy cập hôm nay" : "Visitors today"} <strong>{visitors.data.toLocaleString(lang === "vi" ? "vi-VN" : "en-US")}</strong>
            </p>}
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/orders" className="hover:underline">{lang === 'vi' ? 'Theo dõi đơn' : 'Track order'}</Link>
            <Link href="/account#downloads" className="hover:underline">{lang === 'vi' ? 'File đã mua' : 'Downloads'}</Link>
            <ShopContacts showNumber />
            <CustomerContactHub />
          </div>
        </div>
        <StorePolicies />
      </footer>
    </div>
  );
}
