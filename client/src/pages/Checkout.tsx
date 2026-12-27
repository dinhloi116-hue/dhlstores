import { DodoCheckout, DodoResult } from "@/components/DodoCheckout";
import { eligibleStudioCart } from "@shared/dodo";
import { GumroadCheckout, GumroadSwitch, useGumroadOffer } from "@/components/GumroadCheckout";
import { CatalogImage } from "@/components/CatalogImage";
import { PaymentLogos, paymentGuide, cardName, type FileMethod } from "@/components/PaymentLogos";
import { PaidFiles, paypalReady, usd } from "@/components/FilePaymentMethods";
import { DigitalPayPal, useDigitalPayment } from "@/components/DigitalPayPal";
import { digitalBase, centVnd } from "@shared/digital-payment";
import { Consent, DeliveryTerms } from "@/components/StorePolicies";
import { orderSavings, digitalOffer, digitalRate } from "../../../shared/store-promotions";
import CartBill from "@/components/CartBill";
import { ShopContacts } from "@/components/ShopContacts";
import { catalogName } from "@/lib/catalogLocale";
import React, { useEffect, useMemo, useState } from "react";
import StoreLayout from "@/components/StoreLayout";
import { CustomerHelpCard } from "@/components/CustomerHelpCard";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Link } from "wouter";
import { translations, getClientLanguage, Language } from "@/lib/i18n";
import { startLogin } from "@/const";
import { Button } from "@/components/ui/button";

import { ArrowLeft, CheckCircle2, Download, MapPin, Plus, QrCode, ShieldCheck, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { bankUnitVnd, orderUnitVnd, VND_PER_USD } from "../../../shared/fontPrice";
import { formatLocalizedPrice } from "@/lib/pricing";
import { getRememberedGmail, isValidGmail } from "@/lib/remembered-gmail";
import { getStorePromotion } from "../../../shared/store-promotions";

const PAYMENT_QR_TEST_TTL_MS = 10 * 60 * 1_000;

type PendingPayment = {
  orderId: number;
  orderCode: string;
  totalAmount: number;
  qrUrl: string | null;
  hasPhysicalItems?: boolean;
  hasPreorderItems?: boolean;
  preorderDiscountAmount?: number;
  preorderEstimatedDays?: string | null;
  shippingFee?: number;
  shippingWeightGrams?: number;
  paymentMethod?: string;
  paymentStatus?: "pending" | "paid";
  paymentFlow?: "sepay_vietinbank" | "manual_techcombank";
};

export default function Checkout() {
  const { user, isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  const [lang, setLang] = useState<Language>(getClientLanguage());
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [pendingPayment, setPendingPayment] = useState<PendingPayment | null>(null);
  const [paymentExpired, setPaymentExpired] = useState(false);
  const [shipping, setShipping] = useState({ email: user?.email || "", name: "", phone: "", address: "", note: "" });
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [discountCode, setDiscountCode] = useState("");

  useEffect(() => {
    const onStorage = () => setLang(getClientLanguage());
    window.addEventListener("storage", onStorage);
    window.addEventListener("dhlstores-language-detected",onStorage);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("dhlstores-language-detected",onStorage);
    };
  }, []);
  const t = translations[lang];
  const cartQuery = trpc.store.cart.useQuery();
  const removeCartItem = trpc.store.removeFromCart.useMutation({
    onSuccess: async () => { await cartQuery.refetch(); toast.success(lang === "vi" ? "Đã xóa sản phẩm khỏi giỏ hàng" : "Item removed from cart"); },
    onError: error => toast.error(error.message),
  });
  const clearCart = trpc.store.clearCart.useMutation({
    onSuccess: async () => { await cartQuery.refetch(); toast.success(lang === "vi" ? "Đã xóa toàn bộ giỏ hàng" : "Cart cleared"); },
    onError: error => toast.error(error.message),
  });
  const cartItems = cartQuery.data || [];
  const ppBase = digitalBase(cartItems);
  const [chosenMethod,setPayChoice]=useState<FileMethod|null>(null);
  const paypal = useDigitalPayment(ppBase>0,lang==="vi");
  const payChoice:FileMethod=ppBase>0 && !paypal.hidden ? (chosenMethod ?? (lang==="en" ? "paypal" : "qr")) : "qr";
  const update = trpc.store.updateCart.useMutation({onSuccess:async()=>{await cartQuery.refetch()},onError:e=>toast.error(e.message)});
  const hasDigitalItems = cartItems.some(item => item.product?.type === "digital");
  useEffect(() => {
    const email=user?.id ? user.email || "" : hasDigitalItems ? getRememberedGmail() : "";
    setShipping(value=>({...value,email}));
    setEmailError("");
  }, [user?.id,user?.email,hasDigitalItems]);
  const physicalProductIds = useMemo(() => Array.from(new Set(cartItems.filter(item => item.product?.type === "physical").map(item => item.productId))), [cartItems]);
  const wholesaleTiersQuery = trpc.store.productWholesaleTiersForProducts.useQuery({ productIds: physicalProductIds.length ? physicalProductIds : [1] }, { enabled: physicalProductIds.length > 0 });
  const wholesaleTiersByProduct = useMemo(() => new Map((wholesaleTiersQuery.data || []).map(entry => [entry.productId, entry.tiers])), [wholesaleTiersQuery.data]);
  const cartQuantityByProduct = useMemo(() => {
    const quantities = new Map<number, number>();
    cartItems.forEach(item => quantities.set(item.productId, (quantities.get(item.productId) || 0) + item.quantity));
    return quantities;
  }, [cartItems]);
  const getCartUnitPrice = (item: typeof cartItems[number]) => {
    const quantity = cartQuantityByProduct.get(item.productId) || item.quantity;
    const tier = (wholesaleTiersByProduct.get(item.productId) || []).filter(candidate => quantity >= candidate.minQuantity).sort((a, b) => b.minQuantity - a.minQuantity)[0];
    const basePrice = Number(tier?.unitPrice ?? item.product?.price ?? 0) + Number(item.variant?.priceAdjustment || 0);
    return bankUnitVnd(item.product, basePrice, lang === "en");
  };
  const getCartUnitUsdPrice = (item: typeof cartItems[number]) => {
    return orderUnitVnd(item.product, getCartUnitPrice(item), true) / VND_PER_USD;
  };
  const addressesQuery = trpc.store.shippingAddresses.useQuery(undefined, { enabled: isAuthenticated });
  const savedAddresses = addressesQuery.data || [];
  const paymentInput = useMemo(() => pendingPayment ? { orderId: pendingPayment.orderId } : undefined, [pendingPayment]);
  const paymentQuery = trpc.store.paymentStatus.useQuery(paymentInput!, {
    enabled: Boolean(paymentInput),
    refetchInterval: query => query.state.data?.paymentStatus === "paid" ? false : 3500,
  });
  const instantDownloadsQuery = trpc.store.instantDownloads.useQuery(paymentInput!, {
    enabled: !!paymentInput && (pendingPayment?.paymentStatus==="paid" || paymentQuery.data?.paymentStatus==="paid"),
    refetchOnWindowFocus:true,staleTime:0,
  });
  const cancelPendingOrder = trpc.store.cancelPendingOrder.useMutation({
    onSuccess: result => {
      if (result.cancelled) {
        setPaymentExpired(true);
        toast.warning("Mã QR đã hết hạn sau 10 phút. Vui lòng tạo đơn mới để thanh toán.");
      }
    },
  });

  useEffect(() => {
    if (!pendingPayment || paymentQuery.data?.paymentStatus === "paid" || paymentExpired) return;
    const timer = window.setTimeout(() => cancelPendingOrder.mutate({ orderId: pendingPayment.orderId }), PAYMENT_QR_TEST_TTL_MS);
    return () => window.clearTimeout(timer);
  }, [pendingPayment?.orderId, paymentQuery.data?.paymentStatus, paymentExpired]);

  const cartSubtotal = cartItems.reduce((sum, item) => {
    const price = item.product ? getCartUnitPrice(item) : 0;
    const adjustedPrice = price;
    return sum + adjustedPrice * item.quantity;
  }, 0);
  const hasPhysicalItems = cartItems.some(item => item.product?.type === "physical");
  const shippingWeightGrams = cartItems.reduce((sum, item) => sum + (item.product?.type === "physical" ? Math.max(0, item.variant?.weightGrams ?? item.product?.weightGrams ?? 0) * item.quantity : 0), 0);
  const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const promotion = getStorePromotion(totalQuantity);
  const savingsFor = (price: typeof getCartUnitPrice, decimals: number) => orderSavings(cartItems.map(item=>({
    digital: item.product?.type === "digital", sku:item.product?.sku, quantity:item.quantity, amount:item.product ? price(item)*item.quantity : 0
  })),decimals);
  const savings = savingsFor(getCartUnitPrice, 2);
  const automaticDiscount = savings.amount;
  const shippingFee = hasPhysicalItems ? promotion.shippingFee : 0;
  const couponBase = Math.max(0, cartSubtotal - automaticDiscount);
  const [appliedCode, setAppliedCode] = useState("");
  const coupon = trpc.store.discountPreview.useQuery({code: appliedCode, subtotal: couponBase}, {
    enabled: !!appliedCode && cartItems.length > 0, retry: false, staleTime: 0,
  });
  const couponDiscount = appliedCode && !coupon.isError ? coupon.data?.amount ?? 0 : 0;
  const couponPending = !!discountCode.trim() && (discountCode.trim() !== appliedCode || !coupon.data || coupon.isFetching || coupon.isError);
  const internationalDiscount = trpc.store.discountPreview.useQuery({code:appliedCode,subtotal:ppBase},{
    enabled:ppBase>0 && !!appliedCode, retry:false, staleTime:0,
  });
  const ppCents = Math.round(Math.max(0,ppBase-(appliedCode ? internationalDiscount.data?.amount??0 : 0))/centVnd);
  const ppWaiting = !!appliedCode && (!internationalDiscount.data || internationalDiscount.isFetching || internationalDiscount.isError);
  const canStudio=lang==="en" && ppBase>0 && !discountCode.trim() && !appliedCode &&
    eligibleStudioCart(cartItems,paypal.studio);
  const international=ppBase>0 && payChoice!=="qr";
  const canPayPal=!ppWaiting && paypalReady(paypal.mode,ppCents);
  useEffect(()=>setPayChoice(null),[lang]);
  useEffect(()=>{if (!ppBase) setPayChoice(null)},[ppBase]);
  const checkoutTotal = Math.max(0, couponBase - couponDiscount) + shippingFee;
  const reviewLines = JSON.stringify(cartItems.map(i=>[i.id,i.productId,i.variantId,i.attributes,i.quantity,i.fulfillmentMode,getCartUnitPrice(i)]));
  const busy = paypal.isPending || update.isPending || removeCartItem.isPending || clearCart.isPending || wholesaleTiersQuery.isLoading || couponPending || cartItems.some(item => !item.product);
  useEffect(()=>setAcceptedTerms(false),[lang,reviewLines,shipping,checkoutTotal,discountCode,appliedCode,couponDiscount,ppCents,paypal.mode,payChoice]);
  // A Gumroad permalink represents one listing. Never send a multi-item order,
  // a quantity deal or a shop coupon to the checkout of just one file.
  const single = cartItems.length === 1 ? cartItems[0] : undefined;
  const offer = useGumroadOffer(single?.product, single?.quantity ?? 0,
    lang==="en" && ppBase>0 && !single?.variantId && !discountCode.trim() && !appliedCode);
  const gumroad = chosenMethod===null ? offer : null;
  const studioSelected=canStudio && !gumroad && chosenMethod===null;
  const displayUsd = studioSelected || international || (lang==="en" && hasPhysicalItems && !hasDigitalItems);
  const lineUsd = (i:typeof cartItems[number]) => gumroad ? gumroad.cents/100 : (studioSelected || international) ? getCartUnitUsdPrice(i) : getCartUnitPrice(i)/VND_PER_USD;
  const billDiscount = studioSelected || international
    ? cartItems.reduce((sum,i)=>sum+lineUsd(i)*i.quantity,0)-ppCents/100
    : (automaticDiscount + couponDiscount)/(displayUsd ? VND_PER_USD : 1);

  const selectSavedAddress = (address: { id: number; recipientName: string; phone: string; address: string }) => {
    setSelectedAddressId(address.id);
    setShipping(current => ({ ...current, name: address.recipientName, phone: address.phone, address: address.address }));
  };

  useEffect(() => {
    if (!hasPhysicalItems || selectedAddressId !== null || savedAddresses.length === 0) return;
    selectSavedAddress(savedAddresses.find(address => address.isDefault) || savedAddresses[0]);
  }, [hasPhysicalItems, savedAddresses, selectedAddressId]);

  const checkoutMutation = trpc.store.checkout.useMutation({
    onSuccess: order => {
      setPendingPayment(order);
      setPaymentExpired(false);
      utils.store.cart.invalidate();
	      toast.info(lang === "vi" ? "Đơn hàng đã được tạo. Hãy quét mã QR để thanh toán." : "Order created. Scan the QR code to pay.");
    },
    onError: error => {
      setAcceptedTerms(false);
      if (appliedCode) void coupon.refetch();
      void cartQuery.refetch();
      toast.error(error.message || (lang === "vi" ? "Không thể tạo đơn hàng" : "Could not create order"));
    },
  });

  const formatCurrency = (value: number, usdOverride?: number) => formatLocalizedPrice(value, displayUsd ? "en" : "vi", usdOverride);


  const returnParams=new URLSearchParams(window.location.search);
  const studioId=returnParams.get("studio");
  if (studioId && /^[0-9a-f-]{36}$/.test(studioId))
    return <StoreLayout><DodoResult key={studioId} id={studioId} back={returnParams.get("back")==="1"}/></StoreLayout>;

  if (pendingPayment) {
    const isPaid = pendingPayment.paymentStatus === "paid" || paymentQuery.data?.paymentStatus === "paid";
    const isExpired = paymentExpired || paymentQuery.data?.status === "cancelled";
    const isPhysicalPayment = Boolean(pendingPayment.hasPhysicalItems);
    return (
      <StoreLayout>
        <main className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
          <section className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
            <div className="px-6 py-5 bg-slate-900 text-white">
	              <p className="text-[11px] tracking-[0.18em] font-bold uppercase text-sky-300">DHL Stores · "QR thanh toán"</p>
              <h1 className="text-xl font-black mt-1">{isPaid ? (lang === "vi" ? "Thanh toán đã xác nhận" : "Payment confirmed") : isExpired ? (lang === "vi" ? "Mã QR đã hết hạn" : "QR code expired") : (lang === "vi" ? "Quét QR để hoàn tất thanh toán" : "Scan QR to complete payment")}</h1>
            </div>

            {isPaid ? (
              <div className="p-8 text-center space-y-5">
                <CheckCircle2 className="w-16 h-16 mx-auto text-emerald-500" />
                <div>
                  <h2 className="font-black text-xl text-slate-900">{pendingPayment.hasPhysicalItems ? (pendingPayment.hasPreorderItems ? (lang === "vi" ? "Đơn Order đang được xử lý" : "Your pre-order is being processed") : (lang === "vi" ? "Đơn hàng đang được xử lý" : "Your order is being processed")) : (lang === "vi" ? "File của bạn đã được mở khóa" : "Your files have been unlocked")}</h2>
                  <p className="text-sm text-slate-500 mt-2">{pendingPayment.hasPhysicalItems ? (pendingPayment.hasPreorderItems ? (lang === "vi" ? `Cửa hàng sẽ xử lý Order trước. Thời gian dự kiến: ${pendingPayment.preorderEstimatedDays || "7–10 ngày"}.` : "The store will process your pre-order in 7–10 days.") : (lang === "vi" ? "Cửa hàng sẽ đóng gói và cập nhật trạng thái giao hàng cho đơn của bạn." : "The store will pack your order and update delivery status.")) : (lang === "vi" ? "Mã QR đã được đóng. Bấm Tải ngay bên dưới để nhận tài nguyên của bạn." : "The QR code is now closed. Use Download now below to receive your resources.")}</p>
                </div>
                {pendingPayment.hasPhysicalItems && <Link href="/account"><Button className="bg-emerald-600 text-white">{lang==="vi"?"Đi tới Tài khoản":"Go to account"}</Button></Link>}
                {(!pendingPayment.hasPhysicalItems||!!instantDownloadsQuery.data?.length)&&<PaidFiles vi={lang==="vi"} signedIn={isAuthenticated}
                  files={instantDownloadsQuery.data} loading={instantDownloadsQuery.isLoading} retry={()=>void instantDownloadsQuery.refetch()}/>}
              </div>
            ) : isExpired ? (
              <div className="space-y-5 p-8 text-center"><QrCode className="mx-auto h-16 w-16 text-rose-500" /><div><h2 className="text-xl font-black text-slate-900">Mã thanh toán đã hết hạn</h2><p className="mt-2 text-sm text-slate-500">Mã QR tự hủy sau 10 phút. Hãy quay lại giỏ để tạo mã QR mới.</p></div><Button onClick={() => { setPendingPayment(null); setPaymentExpired(false); }} className="bg-sky-500 font-black text-slate-950 hover:bg-sky-400">Tạo đơn mới</Button></div>
            ) : (
              <div className="p-6 sm:p-8 grid grid-cols-1 gap-7 sm:grid-cols-[minmax(0,1fr)_260px] items-center">
                <div className="space-y-5">
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{lang === "vi" ? "Mã đơn hàng" : "Order code"}</p>
                    <p className="text-xl font-black text-blue-700 mt-1">{pendingPayment.orderCode}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{lang === "vi" ? "Số tiền cần chuyển" : "Amount to transfer"}</p>
                    <p className="text-3xl font-black text-slate-900 mt-1">{Number(pendingPayment.totalAmount).toLocaleString("vi-VN") + " ₫"}</p>
                  </div>
	                  {isPhysicalPayment ? <><div className="rounded-xl border border-cyan-200 bg-cyan-50 p-4"><p className="text-xs font-black text-cyan-900">{lang === "vi" ? "Không cần nội dung chuyển khoản" : "No transfer memo required"}</p><p className="mt-2 text-[11px] leading-relaxed text-cyan-800">{lang === "vi" ? "Chỉ cần chuyển đúng số tiền. Cửa hàng sẽ kiểm tra giao dịch và xác nhận đơn trực tiếp." : "Transfer the displayed amount only. The store owner will verify the transaction and confirm the order."}</p></div><div className="flex items-center gap-2 text-xs text-slate-500"><span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />{lang === "vi" ? "Đang chờ cửa hàng xác nhận thanh toán… QR hết hạn sau 10 phút." : "Waiting for the store owner to confirm payment… QR expires in 10 minutes."}</div></> : <><div className="rounded-xl border border-blue-200 bg-blue-50 p-4"><p className="text-xs font-black text-blue-900">{lang === "vi" ? "Mã QR có sẵn nội dung đối soát" : "The QR includes a reconciliation memo"}</p><p className="mt-2 text-[11px] leading-relaxed text-blue-800">{lang === "vi" ? "Hãy chuyển đúng số tiền và giữ nguyên nội dung mặc định. Hệ thống sẽ tự xác nhận và mở nút Tải ngay." : "Transfer the exact amount and keep the default memo. The system confirms automatically and unlocks Download now."}</p></div><div className="flex items-center gap-2 text-xs text-slate-500"><span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />{lang === "vi" ? "Đang chờ hệ thống xác nhận… QR hết hạn sau 10 phút." : "Waiting for confirmation… QR expires in 10 minutes."}</div></>}
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-center">
	                  {pendingPayment.qrUrl ? <img src={pendingPayment.qrUrl} alt="Mã QR thanh toán DHL Stores" className="w-full rounded-xl bg-white" /> : <div className="aspect-square grid place-items-center rounded-xl border border-dashed border-slate-300 bg-white p-6"><div><QrCode className="w-12 h-12 mx-auto text-slate-400" /><p className="text-xs text-slate-500 mt-3">{lang === "vi" ? "QR sẽ hiển thị sau khi cấu hình thanh toán hoàn tất." : "The QR will appear after payment configuration is complete."}</p></div></div>}
                  <p className="text-[11px] text-slate-500 mt-3">{lang === "vi" ? "Mở app ngân hàng và quét mã QR" : "Open your banking app and scan the QR"}</p>
                </div>
              </div>
            )}
          </section>
        </main>
      </StoreLayout>
    );
  }

  if (cartQuery.isLoading) return <StoreLayout><p role="status" className="p-10 text-center">{lang==="vi"?"Đang tải giỏ hàng…":"Loading cart…"}</p></StoreLayout>;
  if (cartQuery.isError) return <StoreLayout><button className="m-8 rounded-xl border p-4" onClick={()=>cartQuery.refetch()}>{lang==="vi"?"Tải lại giỏ hàng":"Reload cart"}</button></StoreLayout>;
  if (cartItems.length === 0) {
    return <StoreLayout><div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4"><ShoppingBag className="w-14 h-14 mx-auto text-slate-300" /><h1 className="text-xl font-black text-slate-900">{t.emptyCart}</h1><Link href="/products"><Button className="bg-sky-500 hover:bg-sky-600 text-slate-950 font-black">{t.exploreShop}</Button></Link></div></StoreLayout>;
  }

  return (
    <StoreLayout>
      <main className="max-w-6xl mx-auto px-3 sm:px-6 py-5 sm:py-10">
        <Link href="/products" className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-sky-600 mb-6"><ArrowLeft className="w-4 h-4" />{lang === "vi" ? "Tiếp tục mua sắm" : "Continue shopping"}</Link>
        <div className="grid grid-cols-1 gap-4 sm:gap-7 lg:grid-cols-[minmax(0,1fr)_410px] items-start">
          <section className="min-w-0 bg-white p-3 sm:p-6 rounded-xl border border-slate-200 shadow-sm space-y-5">
	            <div className="flex items-center gap-3 border-b border-slate-100 pb-4"><div className={`w-10 h-10 rounded-xl grid place-items-center ${hasPhysicalItems ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"}`}><Download className="w-5 h-5" /></div><div><h1 className="text-xl font-black text-slate-900">{hasPhysicalItems ? (lang === "vi" ? "Thanh toán đơn hàng & giao nhận" : "Order and delivery checkout") : (lang === "vi" ? "Thanh toán tài nguyên số" : "Digital resource checkout")}</h1><p className="text-xs text-slate-500">{hasPhysicalItems ? "Điền địa chỉ nhận hàng và chọn hình thức giao." : (lang === "vi" ? "Tệp sẽ chỉ được mở khóa sau khi giao dịch được hệ thống xác nhận." : "Files unlock after the transaction is confirmed.")}</p></div></div>
            {!studioSelected && !gumroad && !isAuthenticated && <button type="button" onClick={() => startLogin()} className="text-sm font-semibold text-slate-700 underline underline-offset-4">
              {lang === "vi" ? "Đăng nhập để lưu đơn hàng" : "Sign in to save your order"}
            </button>}
            {cartItems.length > 0 && <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-100 bg-rose-50/60 px-3 py-2"><p className="text-xs font-bold text-rose-800">{cartItems.length} {lang==="vi"?"mẫu trong giỏ":"items in cart"}</p><button type="button" disabled={clearCart.isPending} onClick={() => { if (window.confirm(lang==="vi"?"Xóa toàn bộ sản phẩm khỏi giỏ hàng?":"Clear your cart?")) clearCart.mutate(); }} className="inline-flex items-center gap-1 text-xs font-black text-rose-700 hover:text-rose-900 disabled:opacity-50"><Trash2 className="h-3.5 w-3.5" />{clearCart.isPending ? "…" : lang==="vi"?"Xóa toàn bộ":"Clear cart"}</button></div>}
            <div className="space-y-3">{cartItems.map(item => { if (!item.product) return null; const quantity = cartQuantityByProduct.get(item.productId) || item.quantity; const tier = (wholesaleTiersByProduct.get(item.productId) || []).filter(candidate => quantity >= candidate.minQuantity).sort((a, b) => b.minQuantity - a.minQuantity)[0]; const unitPrice = getCartUnitPrice(item); const itemWeight = item.product.type === "physical" ? Math.max(0, item.variant?.weightGrams ?? item.product.weightGrams ?? 0) * item.quantity : 0; return <div key={item.id} className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-3 gap-y-1 items-start sm:flex sm:items-center"><CatalogImage size={160} src={item.variant?.image||item.product.image} alt={item.product.name} className="w-14 h-14 object-cover rounded-lg border border-slate-200" /><div className="flex-1 min-w-0"><p className="text-sm font-bold text-slate-900 break-words">{catalogName(item.product,lang)}</p><p className="text-xs text-slate-500">{item.variant ? `${[item.variant.size && `Size: ${item.variant.size}`, item.variant.color && `Màu: ${item.variant.color}`, ...(item.variant.attributes || "").split(/\n|;/).map(value => value.trim()).filter(Boolean)].filter(Boolean).join(" · ")} · ` : ""}× {item.quantity}{itemWeight > 0 ? ` · ${itemWeight.toLocaleString("vi-VN")} g` : ""}</p>{tier && <p className="mt-1 text-[10px] font-black text-emerald-700">Giá sỉ từ {tier.minQuantity} sản phẩm: {formatCurrency(unitPrice)}/cái</p>}{item.fulfillmentMode === 'preorder' && <p className="mt-1 inline-flex rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-black text-rose-700">Order trước · 7–10 ngày</p>}</div><div className="col-start-2 sm:text-right"><p className="text-sm font-black text-slate-900">{formatCurrency(unitPrice * item.quantity, lineUsd(item) * item.quantity)}</p><div className="my-1 flex items-center justify-end gap-2 text-sm">
              {[ -1,1 ].map(delta=><React.Fragment key={delta}>
                {delta===1 && <strong>{item.quantity}</strong>}
                <button type="button" aria-label={(delta===1?"+ ":"− ")+item.product?.name} disabled={update.isPending||checkoutMutation.isPending||item.quantity+delta<1||item.quantity+delta>99}
                  onClick={()=>update.mutate({cartItemId:item.id,quantity:item.quantity+delta})} className="size-9 rounded-lg bg-slate-100 text-lg disabled:opacity-30">{delta===1?"+":"−"}</button>
              </React.Fragment>)}
            </div><button type="button" disabled={removeCartItem.isPending} onClick={() => { if (window.confirm(lang==="vi"?"Xóa sản phẩm này khỏi giỏ hàng?":"Remove this item?")) removeCartItem.mutate({ cartItemId: item.id }); }} className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 hover:text-rose-800 disabled:opacity-50"><Trash2 className="h-3 w-3" />{lang==="vi"?"Xóa":"Remove"}</button></div></div>; })}</div>
            {!gumroad && savings.digitalCount>0 && <div className="text-sm font-bold text-emerald-800">{digitalOffer(lang==="vi")}</div>}
        {!studioSelected && !international && savings.pairSaving>0 && <p className="text-sm font-semibold text-emerald-800">{lang==="vi"?"Đã áp dụng combo Pháp EURO 2024 · 159.000 ₫/cặp":"France EURO 2024 pair applied · 159,000 VND per pair"}</p>}
        {!gumroad && !studioSelected && <CartBill vnd={!displayUsd} key={lang+payChoice+JSON.stringify(cartItems.map(i=>[i.id,i.quantity]))} vi={lang==="vi"} physical={hasPhysicalItems}
              discount={billDiscount} delivery={displayUsd?shippingFee/VND_PER_USD:shippingFee}
              lines={cartItems.flatMap(i=>i.product?[{name:catalogName(i.product,lang),option:[i.variant?.size,i.variant?.color,i.variant?.attributes,i.variant?.sku].filter(Boolean).join(" · "),price:displayUsd?lineUsd(i):getCartUnitPrice(i),qty:i.quantity,image:i.variant?.image||i.product.image||""}]:[])}/>}
          </section>
          {studioSelected ? <DodoCheckout key={reviewLines+ppCents}
            lines={cartItems.map(({id,productId,quantity})=>({id,productId,quantity}))} cents={ppCents}
            choose={setPayChoice} hiddenPayPal={paypal.hidden} disabled={busy||checkoutMutation.isPending||cartQuery.isFetching}/>
          : gumroad ? <section aria-label="Digital checkout" className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <h2 className="text-lg font-semibold">Checkout</h2>
            <GumroadCheckout hidePayPal={paypal.hidden} offer={gumroad} disabled={busy || checkoutMutation.isPending} choose={setPayChoice}/>
            <p className="text-xs leading-5 text-slate-600">Use VietQR{paypal.hidden?"":" or PayPal"} for DHL Stores coupons and order history.</p>
          </section> : <form onSubmit={event => { event.preventDefault(); if (international || busy || checkoutMutation.isPending) return; if (!acceptedTerms) return toast.error(lang === "vi" ? "Vui lòng đồng ý điều khoản trước khi đặt hàng." : "Please accept the terms before placing your order."); if (!isAuthenticated && hasPhysicalItems && !shipping.email.trim()) return toast.error(lang === "vi" ? "Vui lòng nhập email nhận xác nhận thanh toán." : "Please enter an email for payment confirmation."); if (!hasPhysicalItems && hasDigitalItems && shipping.email.trim() && shipping.email.trim()!==user?.email && !isValidGmail(shipping.email)) return toast.error(lang === "vi" ? "Nếu nhập email, vui lòng dùng Gmail hợp lệ để nhận bản sao link tải." : "If you enter an email, use a valid Gmail address to receive a copy of the download link."); if (hasPhysicalItems && (!shipping.name || !shipping.phone || !shipping.address)) return toast.error("Vui lòng điền đủ thông tin nhận hàng."); checkoutMutation.mutate({ acceptedTerms: true, reviewedTotal: checkoutTotal, totalAmount: checkoutTotal, email: shipping.email.trim() || undefined, discountCode: discountCode.trim() || undefined, paymentMethod: "sepay_vietqr", internationalPricing: hasPhysicalItems && lang === "en", items: cartItems.map(item => ({ productId: item.productId, quantity: item.quantity, price: Number(item.product?.price ?? 0), variantId: item.variantId || undefined, attributes: item.attributes || undefined, fulfillmentMode: item.fulfillmentMode })), shipping: Object.values({ name: shipping.name, phone: shipping.phone, address: shipping.address, note: shipping.note }).some(Boolean) ? { name: shipping.name, phone: shipping.phone, address: shipping.address, note: shipping.note } : undefined }); }} className="order-panel min-w-0 bg-white p-3 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
            <h2 className="text-base font-black text-blue-700 uppercase">{lang === "vi" ? "Đơn hàng của bạn" : "Your order"}</h2><div className={`rounded-xl border p-3 ${hasDigitalItems ? "border-blue-300 bg-blue-50/70" : "border-amber-200 bg-amber-50/70"}`}><label className="text-xs font-black uppercase tracking-wide text-blue-900">{!hasPhysicalItems && hasDigitalItems ? (lang === "vi" ? "Email nhận bản sao link tải (tùy chọn)" : "Email for a backup download link (optional)") : isAuthenticated ? (lang==="vi"?"Email xác nhận (tùy chọn)":"Confirmation email (optional)") : (lang === "vi" ? "Email nhận xác nhận thanh toán" : "Email for payment confirmation")}<input required={hasPhysicalItems && !isAuthenticated} type="email" autoComplete="email" value={shipping.email} aria-invalid={Boolean(emailError)} onChange={event => { const nextEmail = event.target.value; setEmailError(nextEmail && !hasPhysicalItems && hasDigitalItems && nextEmail.trim()!==user?.email && !isValidGmail(nextEmail) ? (lang === "vi" ? "Email tùy chọn phải là Gmail hợp lệ nếu bạn muốn nhận bản sao link tải." : "Optional email must be a valid Gmail address if you want a copy of the download link.") : ""); setShipping(value => ({ ...value, email: nextEmail })); }} className={`mt-2 flex h-11 w-full rounded-md bg-white px-3 text-sm font-normal outline-none transition-colors focus:ring-2 focus:ring-blue-300 ${emailError ? "border-2 border-rose-500" : "border border-blue-200"}`} placeholder={hasDigitalItems ? "tenban@gmail.com" : "you@example.com"} />{emailError && <span role="alert" className="mt-2 block rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold leading-relaxed text-rose-700">{emailError}</span>}<span className="mt-1 block text-[11px] font-normal text-blue-800">{!hasPhysicalItems && hasDigitalItems ? (lang === "vi" ? "Không cần nhập email: link tải sẽ hiện ngay sau khi thanh toán. Email Gmail chỉ dùng để nhận bản sao dự phòng." : "Email is optional: the download link appears after payment. Gmail is only used for a backup copy.") : (lang === "vi" ? "Chỉ gửi sau khi thanh toán thành công; không gửi khi đơn còn chờ." : "Sent only after payment succeeds; pending orders receive no email.")}</span></label></div>
            {hasPhysicalItems && <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3"><div className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" /><div><p className="text-xs font-black uppercase tracking-wide text-emerald-800">{lang==="vi"?"Giao hàng SPX":"Vietnam delivery · SPX"}</p><p className="mt-1 text-[11px] leading-relaxed text-emerald-700">{lang === "en" ? (shippingFee ? "Domestic shipping $1.00 · Free from 3 items" : "Free domestic shipping") : totalQuantity >= 3 ? "Đơn từ 3 sản phẩm được miễn phí vận chuyển." : totalQuantity >= 2 ? "Phí vận chuyển 25.000đ." : "Đơn 1 sản phẩm: phí ship 25.000đ."}</p></div></div>{addressesQuery.isLoading ? <p className="text-xs text-slate-500">Đang tải địa chỉ đã lưu...</p> : savedAddresses.length > 0 && <div className="space-y-2">{savedAddresses.map(address => <button key={address.id} type="button" onClick={() => selectSavedAddress(address)} className={`w-full rounded-lg border p-3 text-left text-xs transition-colors ${selectedAddressId === address.id ? "border-emerald-500 bg-white ring-2 ring-emerald-100" : "border-emerald-100 bg-white hover:border-emerald-300"}`}><div className="flex items-center justify-between gap-2"><span className="font-black text-slate-900">{address.recipientName} · {address.phone}</span>{address.isDefault && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-black text-emerald-800">Mặc định</span>}</div><span className="mt-1 block leading-relaxed text-slate-600">{address.address}</span></button>)}<button type="button" onClick={() => { setSelectedAddressId(null); setShipping(current => ({ ...current, name: "", phone: "", address: "" })); }} className={`inline-flex items-center gap-1 text-xs font-bold ${selectedAddressId === null ? "text-emerald-800" : "text-slate-600 hover:text-emerald-700"}`}><Plus className="h-3.5 w-3.5" />Dùng địa chỉ khác</button></div>}<input required className="flex h-10 w-full rounded-md border border-emerald-200 bg-white px-3 text-sm" autoComplete="name" value={shipping.name} onChange={event => { setSelectedAddressId(null); setShipping(value => ({ ...value, name: event.target.value })); }} placeholder="Họ và tên người nhận" /><input required className="flex h-10 w-full rounded-md border border-emerald-200 bg-white px-3 text-sm" autoComplete="tel" value={shipping.phone} onChange={event => { setSelectedAddressId(null); setShipping(value => ({ ...value, phone: event.target.value })); }} placeholder={lang==="vi"?"Số điện thoại":"Phone number"} inputMode="tel" /><textarea required className="flex min-h-20 w-full rounded-md border border-emerald-200 bg-white px-3 py-2 text-sm" autoComplete="street-address" value={shipping.address} onChange={event => { setSelectedAddressId(null); setShipping(value => ({ ...value, address: event.target.value })); }} placeholder="Địa chỉ nhận hàng" /><Link href="/account" className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-800">Quản lý địa chỉ đã lưu trong Tài khoản <ArrowLeft className="h-3 w-3 rotate-180" /></Link><textarea className="flex min-h-16 w-full rounded-md border border-emerald-200 bg-white px-3 py-2 text-sm" value={shipping.note} onChange={event => setShipping(value => ({ ...value, note: event.target.value }))} placeholder="Ghi chú giao hàng (tùy chọn)" /></div>}
            <section className="space-y-2">
              {offer && <GumroadSwitch onClick={()=>setPayChoice(null)} disabled={busy || checkoutMutation.isPending}/>}
              {canStudio && !offer && <button type="button" className="min-h-11 text-sm font-bold text-blue-800 underline"
                disabled={busy||checkoutMutation.isPending} onClick={()=>setPayChoice(null)}>Back to Dodo Payments (test)</button>}
              {ppBase>0 ? <PaymentLogos hidePayPal={paypal.hidden} vi={lang==="vi"} mode={paypal.mode} method={payChoice}
                choose={setPayChoice} disabled={paypal.isPending||checkoutMutation.isPending}
                hint={paymentGuide(payChoice,canPayPal?paypal.mode:undefined,lang==="vi")}/>
                : <div className="space-y-2 rounded-xl border border-blue-200 bg-blue-50/70 p-3">
                  <p className="text-xs font-black uppercase tracking-wide text-blue-900">{lang==="vi"?"Hình thức thanh toán":"Payment options"}</p>
                  <p className="text-xs text-blue-800">{lang==="vi"?"Chuyển khoản bằng mã QR qua ứng dụng ngân hàng Việt Nam.":"Scan the bank QR with a Vietnamese banking app."}</p>
                </div>}
              {lang==="en" && !hasPhysicalItems && <><p className="text-sm">Need help paying from abroad? Send your order details.</p><ShopContacts message={cartItems.map(i=>(i.product?.nameEn||i.product?.name)+" × "+i.quantity).join("\n")}/></>}
            </section>
            <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-3"><label className="text-xs font-black uppercase tracking-wide text-blue-800">{lang==="vi"?"Mã giảm giá":"Coupon code"}<input value={discountCode} maxLength={64} disabled={checkoutMutation.isPending} onChange={event => {setAppliedCode("");setDiscountCode(event.target.value.toUpperCase());}} className="mt-2 flex h-10 w-full rounded-md border border-blue-200 bg-white px-3 text-sm font-mono uppercase" placeholder="NHẬP MÃ ƯU ĐÃI" /></label>{discountCode.trim() && <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
              <button type="button" disabled={coupon.isFetching || checkoutMutation.isPending} onClick={()=>{if(appliedCode)void coupon.refetch();else setAppliedCode(discountCode.trim());}} className="rounded-lg bg-blue-800 px-4 py-2 text-white">{lang==="vi"?"Kiểm tra mã":"Check code"}</button>
              <button type="button" disabled={checkoutMutation.isPending} className="underline" onClick={()=>{setDiscountCode("");setAppliedCode("");}}>{lang==="vi"?"Bỏ mã":"Remove code"}</button>
              <p role="status">{!appliedCode ? (lang==="vi"?"Kiểm tra hoặc bỏ mã để tiếp tục.":"Check or remove the code to continue.") : coupon.isFetching?"…":coupon.error?.message || (lang==="vi"?"Đã áp dụng":"Applied")}</p>
            </div>}</div>
	            <div className="space-y-2 border-y border-slate-100 py-4 text-sm" aria-live="polite">
              <h3 className="font-bold">{lang==="vi"?"Rà soát trước khi đặt hàng":"Review your order"}</h3>
              {international ? <>
                <div className="flex justify-between">
                  <span>{lang==="vi"?"Giá quốc tế":"International price"}{digitalRate(totalQuantity)>0 && (lang==="vi"?" sau giảm ":" after discount ")+Math.round(digitalRate(totalQuantity)*100)+"%"}</span>
                  <span>{usd(Math.round(ppBase/centVnd))}</span>
                </div>
                {appliedCode && canPayPal && <div className="flex justify-between text-emerald-800">
                  <span className="break-all">{appliedCode}</span><span>−{usd(Math.round(ppBase/centVnd)-ppCents)}</span>
                </div>}
                {canPayPal && <p className="flex flex-wrap justify-between gap-2 text-base font-bold">
                  <span>{lang==="vi"?"Tổng thanh toán":"Total"}</span><span>{usd(ppCents)}</span>
                </p>}
              </> : <>
              <div className="flex justify-between"><span>{lang==="vi"?"Tạm tính":"Subtotal"}</span><strong>{formatCurrency(cartSubtotal,cartSubtotal/25000)}</strong></div>
              <div className="flex justify-between text-emerald-800"><span>{lang==="vi"?"Giảm tự động":"Automatic discount"}</span><span>{automaticDiscount?"−"+formatCurrency(automaticDiscount,automaticDiscount/25000):"0"}</span></div>
              {couponDiscount>0 && <div className="flex justify-between text-emerald-800"><span className="break-all">{appliedCode}</span><span>−{formatCurrency(couponDiscount,couponDiscount/25000)}</span></div>}
              <div className="flex justify-between"><span>{hasPhysicalItems?"SPX · "+shippingWeightGrams.toLocaleString("vi-VN")+" g":lang==="vi"?"Vận chuyển":"Delivery"}</span><span>{shippingFee?formatCurrency(shippingFee,shippingFee/25000):"0"}</span></div>
              <div className="flex justify-between"><span>{lang==="vi"?"Thuế và phí thu thêm":"Extra tax and fees"}</span><span>0 ₫</span></div>
              </>}
              <DeliveryTerms vi={lang==="vi"} physical={hasPhysicalItems} digital={hasDigitalItems}/>
              {!international && <>
                <div className="flex flex-wrap justify-between gap-2 text-base font-black"><span>{lang==="vi"?"Tổng chuyển khoản QR":"Bank QR total"}</span><span>{checkoutTotal.toLocaleString("vi-VN")} ₫</span></div>
                {displayUsd && <p className="text-right">≈ ${(checkoutTotal/VND_PER_USD).toFixed(2)} USD</p>}
              </>}
            </div>
            <Consent vi={lang==="vi"} checked={acceptedTerms} onChange={setAcceptedTerms} disabled={busy||checkoutMutation.isPending}/>
            {ppBase>0 && appliedCode && internationalDiscount.isError &&
              <p role="alert" className="text-sm text-red-700">{lang==="vi"?"Mã này chưa áp dụng được cho giá USD. Hãy kiểm tra hoặc bỏ mã để dùng PayPal.":"Check or remove your coupon to pay in USD."}</p>}
            {international && canPayPal && <DigitalPayPal card={cardName(payChoice)} vi={lang==="vi"} mode={paypal.mode} cents={ppCents}
              accepted={acceptedTerms} pending={paypal.isPending} disabled={busy||checkoutMutation.isPending||!!emailError}
              onPay={(channel,preferCard)=>paypal.mutate({
                acceptedTerms:true,source:{kind:"cart",lines:cartItems.map(({id,productId,quantity})=>({id,productId,quantity}))},
                channel,preferCard,reviewedCents:ppCents,email:shipping.email.trim()||undefined,discountCode:appliedCode||undefined,
              })}/>}
            {!international && <Button type="submit" disabled={!acceptedTerms || busy || checkoutMutation.isPending} className="w-full bg-slate-950 hover:bg-slate-700 text-white font-bold rounded-lg py-5">{checkoutMutation.isPending ? (lang === "vi" ? "ĐANG TẠO ĐƠN..." : "CREATING ORDER...") : (lang === "vi" ? "ĐẶT HÀNG & LẤY MÃ QR" : "PLACE ORDER & GET QR")}</Button>}
            <p className="text-[11px] leading-relaxed text-slate-500">{lang === "vi" ? "Thông tin đơn hàng được dùng để xử lý giao dịch và bảo vệ quyền tải tài nguyên của bạn." : "Order data is used to process the transaction and protect your download access."}</p>
          </form>}
        </div>
      </main>
    </StoreLayout>
  );
}
