import ArtPicker from "@/components/ArtPicker";
import { PhotoChoiceGrid, showProductPhoto } from "@/components/PhotoChoiceGrid";
import { CatalogImage } from "@/components/CatalogImage";
import { useGumroadOffer } from "@/components/GumroadCheckout";
import { isInternational, cardName, type FileMethod } from "@/components/PaymentLogos";
import { FilePaymentMethods, FileReview, FileTransfer, paypalReady, PaidFiles, vnd } from "@/components/FilePaymentMethods";
import { DigitalPayPal, useDigitalPayment } from "@/components/DigitalPayPal";
import { digitalBase, centVnd } from "@shared/digital-payment";
import { isTrainingWear } from "@shared/size-charts";
import { isApparel, soldPrinted, jacketSlug, trainingSlug } from "@/lib/departments";
import { apparelRows, resolveApparel, type ApparelChoice } from "@/lib/retail-variant-selection";
import { ApparelPicker, printLabel, RetailVariantPicker, RetailQuantity } from "@/components/RetailVariantPicker";
import { catalogPriceRange } from "../../../shared/catalog-sku";
import { ProductCard, catalogPriceLabel } from "@/components/ProductCard";
import { ProductSku, publicProductSku } from "@/components/ProductSku";
import { Consent, DeliveryTerms } from "@/components/StorePolicies";
import { euroPair, getStorePromotion, orderSavings } from "@shared/store-promotions";
import { bankUnitVnd, VND_PER_USD } from "@shared/fontPrice";
import { ProductShare } from "@/components/ProductShare";
import { sharePreview, shareSize, retroSlug } from "../../../shared/product-share";
import { RetroLS } from "@/components/RetroLS";

import { ShopContacts } from "@/components/ShopContacts";
import NamesetOrder from "@/components/NamesetOrder";
import { mu0708Listing, mu0708Slug } from "@shared/mu-0708-ucl-home-listing";
import { manCityCupListing, manCityCupSlug } from "@shared/man-city-2627-cup-listing";
import { romaListing, romaSlug } from "@shared/roma-2627-home-listing";
import { chivasListing, chivasSlug } from "@shared/chivas-2627-ddm-listing";
import { epl1723Listing, epl1723Slug } from "@shared/epl-1723-full5-listing";
import { franceListing, franceSlug } from "@shared/france-wc26-listing";
import { germanyLegendsListing, germanyLegendsPlayers, germanyLegendsSlug, germanyLegendsUrl } from "@shared/germany-legends-listing";
import { useEffect, useLayoutEffect, useMemo, useState, useRef } from "react";
import vietnamAdminData from "@/data/vietnam-admin-2025.json";
import StoreLayout from "@/components/StoreLayout";
import AssetVisual from "@/components/AssetVisual";
import { CustomerHelpCard } from "@/components/CustomerHelpCard";
import { ProductDetailSkeleton } from "@/components/StorefrontSkeletons";
import { trpc } from "@/lib/trpc";
import { addRecentProduct, getComparedProductIds, toggleComparedProduct } from "@/lib/customer-tools";
import { useLocation, useRoute, Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { translations, getClientLanguage, Language } from "@/lib/i18n";
import { catalogDescription, catalogName, englishPrices } from "@/lib/catalogLocale";
import { parseYouTubeUrl } from "@/lib/youtube";
import { formatLocalizedPrice, localizedPriceUsd } from "@/lib/pricing";
import { getRememberedGmail, isValidGmail } from "@/lib/remembered-gmail";
import { getPublicImageUrl, getStoragePreviewFallback } from "@/lib/image";
import { dispatchFirstCartAdd } from "@/lib/cart-events";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ShoppingBag, Download, ShieldCheck, ArrowLeft, Home, Clock3, Sparkles, Tag, Zap, CheckCircle2, QrCode, MapPin, Star, Ruler, ZoomIn, Heart, Scale, BellRing, Loader2, MessageCircle, Truck, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";

const LEGACY_PRODUCT_SLUG_REDIRECTS: Record<string, string> = {
  "fifa-asean-cup-2026-patch-tay": "patch-ui-nhiet-aff-cup-2026-asean-hyundai-cup-logo-tay-ao-bong-da-vai-det-co-keo-san",
};

function formatVariantOptions(variant: { size?: string; color?: string; attributes?: string }) {
  return [variant.size && `Size: ${variant.size}`, variant.color && `Màu: ${variant.color}`, ...(variant.attributes || "").split(/\n|;/).map(item => item.trim()).filter(item => item && !(variant.size && /^(size|kích cỡ|kích thước)\s*:/i.test(item) && item.split(":")[1]?.trim() === variant.size))].filter(Boolean).join(" · ") || "Phiên bản chuẩn";
}

async function compressReviewImage(file: File) {
  const maxDimension = 1280;
  const quality = 0.82;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Không thể xử lý ảnh trên thiết bị này");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const dataUrl = canvas.toDataURL("image/jpeg", quality);
  const base64 = dataUrl.split(",")[1] || "";
  if (!base64) throw new Error("Không thể đọc ảnh sau khi nén");
  return { fileName: file.name.replace(/\.[^.]+$/, "") + ".jpg", mimeType: "image/jpeg" as const, base64 };
}

function playCartSuccessSound() {
  if (typeof window === "undefined") return;
  try {
    const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(740, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(1180, context.currentTime + 0.09);
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.045, context.currentTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.13);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.14);
    window.setTimeout(() => void context.close(), 220);
  } catch {
    // Audio is optional feedback; never block adding an item to the cart.
  }
}

function getVariantOptions(variant: { size?: string; color?: string; attributes?: string }) {
  const options: Array<{ name: string; value: string }> = [];
  if (variant.color) options.push({ name: "Màu sắc", value: variant.color });
  if (variant.size) options.push({ name: "Kích thước", value: variant.size });
  for (const item of (variant.attributes || "").split(/\n|;/).map(value => value.trim()).filter(Boolean)) {
    const [name, ...rest] = item.split(":");
    const value = rest.join(":").trim();
    options.push({ name: value ? name.trim() || "Lựa chọn" : "Lựa chọn", value: value || name.trim() });
  }
  return options;
}

type AdminProvince = { tentinhmoi: string; phuongxa: Array<{ maphuongxa: number; tenphuongxa: string }> };
const adminProvinces = vietnamAdminData as AdminProvince[];

type InlinePayment = {
  orderId: number;
  orderCode: string;
  totalAmount: number;
  qrUrl?: string | null;
  hasPhysicalItems: boolean;
  hasPreorderItems?: boolean;
  preorderEstimatedDays?: string | null;
  paymentFlow?: "manual_techcombank" | "sepay_vietinbank" | "paypal";
  paypalOrderId?: string;
  approvalUrl?: string;
  paymentStatus?: "paid" | "pending";
};

export default function ProductDetail() {
  const [, singularParams] = useRoute("/product/:slug");
  const [, pluralParams] = useRoute("/products/:slug");
  const slug = singularParams?.slug || pluralParams?.slug || "";
  const [, setLocation] = useLocation();
  const legacySlug = LEGACY_PRODUCT_SLUG_REDIRECTS[slug];
  const lookupSlug = legacySlug || slug;

  useEffect(() => {
    if (!legacySlug) return;
    setLocation(`/product/${legacySlug}${window.location.search}`);
  }, [legacySlug, setLocation]);

  const { user, isAuthenticated } = useAuth();
  const utils = trpc.useUtils();

  const [lang, setLang] = useState<Language>(getClientLanguage());

  useEffect(() => {
    const sync=()=>setLang(getClientLanguage());
    window.addEventListener("dhlstores-language-detected",sync);
    window.addEventListener("storage",sync);
    return ()=>{
      window.removeEventListener("dhlstores-language-detected",sync);
      window.removeEventListener("storage",sync);
    };
  }, []);

  const [supportNow, setSupportNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setSupportNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  const supportIsOpen = supportNow.getHours() >= 8 && supportNow.getHours() < 22;

  const t = translations[lang];

  const productQuery = trpc.store.productBySlug.useQuery({ slug: lookupSlug }, { enabled: !!lookupSlug, retry: false });
  const product = productQuery.data;
  const productName = product ? catalogName(product, lang) : "";
  const chivasPage = product?.slug === chivasSlug ? chivasListing[lang] : undefined;
  const fontPage = product?.slug === epl1723Slug ? epl1723Listing[lang]
    : product?.slug === franceSlug ? franceListing[lang] : product?.slug === romaSlug ? romaListing[lang] : product?.slug === manCityCupSlug ? manCityCupListing[lang] : product?.slug === mu0708Slug ? mu0708Listing[lang] : chivasPage;
  const germanyListing = product?.slug === germanyLegendsSlug ? germanyLegendsListing[lang] : undefined;
  const productDescription = product?.artCount && product.artCount>1 ? (lang==="vi"
    ? "Bộ sưu tập có "+product.artCount+" hình bán lẻ. Chọn hình theo số hoặc mua trọn bộ. "+(product.sku?.includes("PATCH")?"Mỗi hình có liên kết tải SVG, PDF và EPS riêng.":"Chỉ nhận file của các hình đã chọn.")+" Sản phẩm số, không giao hàng vật lý."
    : "Choose from "+product.artCount+" individual designs or buy the full set. "+(product.sku?.includes("PATCH")?"Each design includes individual SVG, PDF and EPS downloads.":"Only selected files are included.")+" Digital download only.") : product ? catalogDescription(product, lang).replace("qua Zalo.", "qua Zalo hoặc WhatsApp.").replace("via Zalo.", "via Zalo or WhatsApp.") : "";
  const productSpecs = product?.artCount && product.sku?.includes("PATCH") ?
    (lang==="vi"?"SVG · PDF · EPS mỗi hình. Không bán lại hoặc chia sẻ file gốc.":"SVG · PDF · EPS per design. Do not redistribute or resell the original files.") : product ? (lang === "en" ? englishPrices(product.specsEn || product.specs || "") : product.specs) : "";
  const youtubeVideo = parseYouTubeUrl(product?.videoUrl);
  const sizeGuideRows = Array.from((productSpecs || "").matchAll(/\b(S|M|L|XL|XXL)\s+(\d+cm)\/([^/]+)\/([^.;]+kg)/gi)).map(match => ({ size: match[1].toUpperCase(), length: match[2], height: match[3], weight: match[4] }));
  useEffect(() => {
    if (!product) return;
    const canonicalUrl = germanyListing ? germanyLegendsUrl : `${window.location.origin}/product/${product.slug}`;
    const share = sharePreview(product.slug, product.image, product.gallery);
    const imageUrl = share.original ? share.image : "";
    const description = fontPage?.meta ?? germanyListing?.meta ?? (productDescription.slice(0, 160).trim() || `${productName} — DHL Stores`);
    document.title = fontPage?.title ?? germanyListing?.title ?? `${productName} | DHL Stores`;
    const setMeta = (name: string, content: string, property = false) => {
      const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`;
      let element = document.head.querySelector<HTMLMetaElement>(selector);
      if (!element) { element = document.createElement("meta"); element.setAttribute(property ? "property" : "name", name); document.head.appendChild(element); }
      element.content = content;
    };
    setMeta("description", description);
    setMeta("og:type", "product", true);
    setMeta("og:title", fontPage?.title ?? germanyListing?.title ?? productName, true);
    setMeta("og:description", description, true);
    setMeta("og:url", new URLSearchParams(window.location.search).get("share")===share.rev ? share.url : canonicalUrl, true);
    setMeta("og:image", imageUrl, true);
    setMeta("og:image:alt", productName, true);
    setMeta("twitter:image:alt", productName);
    setMeta("og:image:secure_url", imageUrl, true);
    setMeta("og:image:type", "image/jpeg", true);
    setMeta("og:image:width", String(shareSize), true);
    setMeta("og:image:height", String(shareSize), true);
    let imageLink = document.head.querySelector<HTMLLinkElement>('link[rel="image_src"]');
    if (!imageLink) { imageLink=document.createElement("link"); imageLink.rel="image_src"; document.head.appendChild(imageLink); }
    imageLink.href=imageUrl;
    setMeta("twitter:card", "summary_large_image");
    setMeta("twitter:title", fontPage?.title ?? germanyListing?.title ?? productName);
    setMeta("twitter:description", description);
    setMeta("twitter:image", imageUrl);
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement("link"); canonical.rel = "canonical"; document.head.appendChild(canonical); }
    canonical.href = canonicalUrl;
    const jsonLd = { "@context": "https://schema.org", "@type": "Product", name: productName, sku: publicProductSku(product) || undefined, alternateName: lang === "vi" ? product.nameEn : product.name, inLanguage: lang === "en" ? "en" : "vi", description, disambiguatingDescription: lang === "vi" ? product.descriptionEn : product.description, image: [imageUrl,...(product.gallery||[])].filter(Boolean), url: canonicalUrl, brand: { "@type": "Brand", name: "DHL Stores" }, additionalProperty: sizeGuideRows.map(row => ({ "@type": "PropertyValue", name: `Size ${row.size}`, value: `${row.length} / ${row.height} / ${row.weight}` })), offers: { "@type": "Offer", url: canonicalUrl, priceCurrency: lang === "en" ? "USD" : "VND", price: lang === "en" ? localizedPriceUsd(Number(product.price), lang, product.priceUsd) : product.price, availability: product.orderOnly ? "https://schema.org/PreOrder" : "https://schema.org/InStock" } };
    let schema = document.getElementById("dhl-product-jsonld") as HTMLScriptElement | null;
    if (!schema) { schema = document.createElement("script"); schema.id = "dhl-product-jsonld"; schema.type = "application/ld+json"; document.head.appendChild(schema); }
    schema.textContent = JSON.stringify(youtubeVideo ? { ...jsonLd, subjectOf: { "@type": "VideoObject", name: `${productName} — ${lang === "en" ? "product video" : "video giới thiệu"}`, description, thumbnailUrl: youtubeVideo.thumbnailUrl, embedUrl: youtubeVideo.embedUrl, contentUrl: youtubeVideo.watchUrl, uploadDate: new Date(product.createdAt).toISOString() } } : jsonLd);
    return () => { schema?.remove(); };
  }, [product, productName, productDescription, fontPage, germanyListing, lang, youtubeVideo?.id]);
  const productsQuery = trpc.store.products.useQuery({}, { staleTime: 60_000 });
  const variantsQuery = trpc.store.productVariants.useQuery({ productId: product?.id || 1 }, { enabled: Boolean(product?.id) });
  const wholesaleTiersQuery = trpc.store.productWholesaleTiers.useQuery({ productId: product?.id || 1 }, { enabled: Boolean(product?.id) });
  const reviewsQuery = trpc.store.productReviews.useQuery({ productId: product?.id || 1 }, { enabled: Boolean(product?.id) });
  const favoritesQuery = trpc.store.favorites.useQuery(undefined, { enabled: isAuthenticated });
  const variants = variantsQuery.data || [];
  const clearancePending = product?.categorySlug === "do-thanh-ly" && productsQuery.isLoading;
  const variantLookupPending = product?.type === "physical" && (variantsQuery.isLoading || variantsQuery.isError || clearancePending);
  const wholesaleTiers = wholesaleTiersQuery.data || [];
  const reviewItems = reviewsQuery.data || [];
  const reviewAverage = reviewItems.length ? reviewItems.reduce((sum, review) => sum + Number(review.rating || 0), 0) / reviewItems.length : 0;
  const variantIdsForSync = useMemo(() => variants.map(variant => variant.id), [variants]);
  const latestSapoSyncQuery = trpc.operations.sapoLatestSync.useQuery({ variantIds: variantIdsForSync }, { enabled: product?.type === "physical" && variantIdsForSync.length > 0, staleTime: 60_000 });
  const latestSapoSyncAt = useMemo(() => { const values = latestSapoSyncQuery.data ? Array.from(latestSapoSyncQuery.data.values()).map(value => new Date(value).getTime()).filter(Number.isFinite) : []; return values.length ? new Date(Math.max(...values)) : null; }, [latestSapoSyncQuery.data]);

  const [quantity, setQuantity] = useState<number>(1);
  const [bulkSelection, setBulkSelection] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(null);
  const [variantQuantities, setVariantQuantities] = useState<Record<number, number>>({});
  const [quantityUpdatingVariantId, setQuantityUpdatingVariantId] = useState<number | null>(null);
  const [quantityUpdatedVariantId, setQuantityUpdatedVariantId] = useState<number | null>(null);
  const [quantityWarnings, setQuantityWarnings] = useState<Record<number, string>>({});
  const [quantityShakeVariantId, setQuantityShakeVariantId] = useState<number | null>(null);
  const [skuSearch, setSkuSearch] = useState("");
  const [adding, setAdding] = useState<boolean>(false);
  const [buyNowLoading, setBuyNowLoading] = useState(false);
  const [addingRecommended, setAddingRecommended] = useState<number | null>(null);
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  const isPreorder = product?.type === "physical" && Boolean(product.orderOnly);
  const fulfillmentMode = isPreorder ? "preorder" as const : "in_stock" as const;
  const availabilityLabel = isPreorder
    ? (lang === "vi" ? "Đặt trước" : "Pre-order")
    : (lang === "vi" ? "Có sẵn" : "Available");
  const buyLabel = isPreorder ? availabilityLabel : (lang === "vi" ? "Mua ngay" : "Buy now");
  const [skuSort, setSkuSort] = useState<"default" | "price_asc" | "price_desc">("default");
  const [hoveredPreview, setHoveredPreview] = useState<{ variantId: number; x: number; y: number } | null>(null);
  const [retailPreview, setRetailPreview] = useState<string>();
  const [previewVariantId, setPreviewVariantId] = useState<number | null>(null);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const photoStart = useRef<{x:number;y:number}|null>(null);
  const thumbnails = useRef<HTMLDivElement>(null);
  const [galleryPicked,setGalleryPicked] = useState(false);
  useEffect(()=>{
    const row = thumbnails.current;
    const selected = row?.querySelector<HTMLElement>('button[aria-pressed="true"]');
    if (!row || !selected) return;
    if (row.scrollHeight > row.clientHeight && (selected.offsetTop < row.scrollTop ||
        selected.offsetTop + selected.offsetHeight > row.scrollTop + row.clientHeight))
      row.scrollTop = selected.offsetTop - (row.clientHeight - selected.offsetHeight) / 2;
    const pos = selected.offsetLeft;
    if (pos < row.scrollLeft || pos + selected.offsetWidth > row.scrollLeft + row.clientWidth)
      row.scrollLeft = pos - (row.clientWidth - selected.offsetWidth) / 2;
  },[galleryIndex,product?.slug]);
  const [acceptedOrder, setAcceptedOrder] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [inlinePayment, setInlinePayment] = useState<InlinePayment | null>(null);
  const [inlinePaymentExpired, setInlinePaymentExpired] = useState(false);
  const [chosenMethod,setFileMethod]=useState<FileMethod|null>(null);
  const fileMethod:FileMethod=chosenMethod ?? (lang==="en" ? "paypal" : "qr");
  useEffect(()=>setFileMethod(null),[lang]);
  const [paypalCaptureStarted, setPaypalCaptureStarted] = useState(false);
  const [inlineShipping, setInlineShipping] = useState({ email: "", name: "", phone: "", address: "", note: "" });
  useEffect(() => {
    if (!product?.id) return;
    const email=user?.id ? user.email || "" : product.type==="digital" ? getRememberedGmail() : "";
    setInlineShipping(value=>({...value,email}));
    setEmailError("");
  }, [user?.id,user?.email,product?.id,product?.type]);
  const [inlineProvince, setInlineProvince] = useState("");
  const [inlineWard, setInlineWard] = useState("");
  const [inlineDetailAddress, setInlineDetailAddress] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewFilter, setReviewFilter] = useState<0 | 1 | 2 | 3 | 4 | 5>(0);
  const [reviewBody, setReviewBody] = useState("");
  const [reviewImage, setReviewImage] = useState<{ fileName: string; mimeType: "image/jpeg" | "image/png" | "image/webp" | "image/gif"; base64: string } | null>(null);
  const filteredReviewItems = reviewFilter === 0 ? reviewItems : reviewItems.filter(review => Number(review.rating) === reviewFilter);
  const [cartFly, setCartFly] = useState<{ id: number; image: string; startX: number; startY: number; endX: number; endY: number; active: boolean } | null>(null);
  const [primaryImageFailed, setPrimaryImageFailed] = useState(false);
  const [zoomPoint, setZoomPoint] = useState<{ x: number; y: number } | null>(null);
  const [mobileZoomOpen, setMobileZoomOpen] = useState(false);
  const [compareIds, setCompareIds] = useState<number[]>(getComparedProductIds);
  const submitReviewMutation = trpc.store.submitProductReview.useMutation({ onSuccess: () => { setReviewBody(""); setReviewRating(5); setReviewImage(null); toast.success("Đã gửi đánh giá thành công."); void utils.store.productReviews.invalidate(); }, onError: error => toast.error(error.message) });
  const toggleFavoriteMutation = trpc.store.toggleFavorite.useMutation({ onSuccess: result => { void utils.store.favorites.invalidate(); toast.success(result.isFavorite ? "Đã lưu vào Yêu thích" : "Đã bỏ khỏi Yêu thích"); }, onError: error => toast.error(error.message) });
  const [choice, setChoice] = useState<ApparelChoice>({});
  const clothing = !!product && isApparel(product);
  const allowPrint = !product || !isTrainingWear(product);
  const printed = allowPrint && !!product && soldPrinted(product);
  const clearance = product?.categorySlug === "do-thanh-ly";
  const clearanceSizes = clearance ? productsQuery.data?.find(item => item.id === product?.id)?.clearanceSizes : undefined;
  const shirts = useMemo(() => {
    if (!clothing || product?.slug === retroSlug) return [];
    const rows = apparelRows(variants, printed);
    return clearance ? rows.filter(row => (clearanceSizes?.[row.size.toUpperCase()] ?? 0) > 0) : rows;
  }, [clothing, product?.slug, variants, printed, clearance, clearanceSizes]);
  const chartSizes = product?.sizeChart?.rows.map(row=>row[0]);
  const apparel = clothing ? resolveApparel(shirts, choice, chartSizes, allowPrint) : undefined;
  const remaining = clearanceSizes?.[choice.size?.toUpperCase() || ""];
  const selectedVariant = apparel ? apparel.variant : variants.find(variant => variant.id === selectedVariantId);
  const isFavorite = Boolean(product && (favoritesQuery.data || []).some(item => item.productId === product.id));
  const sortedVariants = [...variants].sort((a, b) => {
    if (skuSort === "price_asc" || skuSort === "price_desc") {
      const priceA = Number(product?.price || 0) + Number(a.priceAdjustment || 0);
      const priceB = Number(product?.price || 0) + Number(b.priceAdjustment || 0);
      return skuSort === "price_asc" ? priceA - priceB : priceB - priceA;
    }
    return 0;
  });
  const availableSizes = Array.from(new Set(sortedVariants.map(variant => variant.size).filter((size): size is string => Boolean(size))));
  const normalizedSkuSearch = skuSearch.trim().toLocaleLowerCase("vi-VN");
  const visibleVariants = sortedVariants.filter(variant => !normalizedSkuSearch || `${formatVariantOptions(variant)} ${variant.sku || ""}`.toLocaleLowerCase("vi-VN").includes(normalizedSkuSearch));
  const selectedSkuItems = sortedVariants.map(variant => ({ variant, quantity: variantQuantities[variant.id] ?? 0 })).filter(item => item.quantity > 0);
  const selectedSkuTotal = selectedSkuItems.reduce((total, item) => total + item.quantity, 0);
  const directPurchaseQuantity = product?.type === "physical" && variants.length > 0 ? (selectedVariantId ? variantQuantities[selectedVariantId] ?? 0 : 0) : quantity;
  const wholesaleQuantity = product?.type === "physical" && product.purchaseLayout === "marketplace" ? selectedSkuTotal : directPurchaseQuantity;
  const applicableWholesaleTier = [...wholesaleTiers].filter(tier => wholesaleQuantity >= tier.minQuantity).sort((a, b) => b.minQuantity - a.minQuantity)[0];
  const unitPrice = Number(applicableWholesaleTier?.unitPrice ?? product?.price ?? 0) + Number(selectedVariant?.priceAdjustment || 0);
  const gumroad = useGumroadOffer(product, directPurchaseQuantity, lang==="en");
  const directCents = Math.round(digitalBase([{product,quantity:directPurchaseQuantity}])/centVnd);
  const previewVariant = variants.find(variant => variant.id === previewVariantId);
  const hoveredVariant = variants.find(variant => variant.id === hoveredPreview?.variantId);
  const previewImage = retailPreview || selectedVariant?.image || apparel?.preview;
  const galleryImages = useMemo(() => {
    const images = [product?.image, ...(product?.gallery || []), selectedVariant?.image];
    if (previewImage) images.push(previewImage);
    return Array.from(new Set(images.filter((value): value is string => Boolean(value)).map(getPublicImageUrl)));
  }, [product?.gallery, product?.image, selectedVariant?.image, previewImage]);
  const samplePreviewDownloadUrl = product?.type === "digital" ? product?.gallery?.[0] || "" : "";
  const primaryImageUrl = galleryImages[galleryIndex] || galleryImages[0] || "";
  const recommendedProducts = useMemo(() => {
    if (!product) return [];
    const all = productsQuery.data || [];
    return all.filter(candidate => candidate.id !== product.id && candidate.type === product.type && Number(candidate.price) > 0)
      .sort((a,b) => Number(b.categoryId === product.categoryId) - Number(a.categoryId === product.categoryId))
      .slice(0,4);
  }, [product, productsQuery.data]);
  const featuredProducts = useMemo(() => (productsQuery.data || []).filter(candidate => candidate.id !== product?.id && candidate.featured).slice(0, 4), [product?.id, productsQuery.data]);
  const normalizeOptionName = (name: string) => /kích\s*(cỡ|thước)|size/i.test(name) ? "Kích cỡ" : name.trim();
  const optionGroups = clothing ? [] : Array.from(new Set(sortedVariants.flatMap(variant => getVariantOptions(variant)).map(option => normalizeOptionName(option.name)))).map(name => ({ name, values: Array.from(new Set(sortedVariants.flatMap(variant => getVariantOptions(variant)).filter(option => normalizeOptionName(option.name) === name).map(option => option.value))) }));
  const selectedOptionValues = new Map(getVariantOptions(selectedVariant || {}).map(option => [normalizeOptionName(option.name), option.value]));
  const selectedProductOptions = selectedVariant ? formatVariantOptions(selectedVariant) : (lang === "vi" ? "Chưa chọn kích thước/màu sắc" : "Size/color not selected");
  const isOrderOnly = product?.type==="physical" && (product.slug === "nameset-bvb-dortmund-2026-2027-san-khach-vang" || product.slug === "nameset-psg-2026-2027-c1-san-khach-2-vang-vien-do-xanh");
  const orderMessage = lang === "vi" ? `Xin chào shop, tôi quan tâm đến ${productName}` : `Hi, I am interested in ${productName}`;
  const shirtOptions = apparel && [
    choice.model && (lang === "vi" ? "Mẫu " : "Design ") + choice.model,
    allowPrint && choice.print && printLabel(choice.print, lang === "vi"),
    choice.finish || (apparel.finishes.length === 1 && apparel.finishes[0] !== "Không in" && apparel.finishes[0] !== "Có in" && apparel.finishes[0]),
    choice.size && "Size " + choice.size, choice.offer,
    (lang === "vi" ? "Số lượng " : "Quantity ") + quantity,
    apparel.candidate?.sku && (apparel.inquiry ? (lang === "vi" ? "SKU tham khảo " : "Reference SKU ") : "SKU ") + apparel.candidate.sku,
    apparel.inquiry && (lang === "vi" ? "Nhờ shop xác nhận giá và tình trạng áo." : "Please confirm price and availability."),
  ].filter(Boolean).join(" · ");
  const contactText = [orderMessage, shirtOptions || (selectedVariant && !isOrderOnly ? selectedProductOptions : ""), product ? sharePreview(product.slug, product.image, product.gallery).url : ""].filter(Boolean).join("\n");
  const isHdFootballProduct = !clothing && product?.type === "physical" && optionGroups.some(group => /kiểu|style/i.test(group.name)) && optionGroups.some(group => /kích\s*cỡ|kích\s*thước|size/i.test(group.name));
  const isFanRetroProduct = product?.type === "physical" && /\bretro\b/i.test(`${product?.slug || ""} ${product?.name || ""} ${product?.nameEn || ""}`);
  const isWholesale = product?.categorySlug === "si";
  const minimumOrderQuantity = isWholesale ? Math.max(1, product?.minimumOrderQuantity ?? 1) : 1;
  // The retail buyer chooses one real variant by options, while wholesale and
  // explicitly selected bulk mode keep the existing multi-SKU workflow.
  const canUseRetailPicker = product?.type === "physical" && !isWholesale && !isOrderOnly;
  const useRetailPicker = canUseRetailPicker && !bulkSelection;
  useEffect(() => { setFileMethod(null); setGalleryPicked(false); setChoice({}); setRetailPreview(undefined); setBulkSelection(false); setSelectedVariantId(null); setVariantQuantities({}); setQuantity(1); }, [lookupSlug]);
  useEffect(() => {
    if (!isWholesale) return;
    setQuantity(current => current > 0 && current < minimumOrderQuantity ? minimumOrderQuantity : current);
  }, [isWholesale, minimumOrderQuantity]);
  useEffect(() => {
    if (clothing || isOrderOnly || product?.type !== "physical" || isWholesale || variants.length === 0 || Object.keys(variantQuantities).length > 0 || (useRetailPicker && variants.length > 1)) return;
    const firstAvailableVariant = sortedVariants[0];
    if (!firstAvailableVariant) return;
    setSelectedVariantId(firstAvailableVariant.id);
    setVariantQuantities(current => ({ ...current, [firstAvailableVariant.id]: 1 }));
  }, [product?.id, product?.type, isWholesale, isOrderOnly, variants.length, sortedVariants, variantQuantities, useRetailPicker, clothing]);
  useEffect(() => {
    if (isHdFootballProduct && !useRetailPicker && selectedVariantId === null && sortedVariants.length > 0) setSelectedVariantId(sortedVariants[0].id);
  }, [isHdFootballProduct, selectedVariantId, sortedVariants[0]?.id, useRetailPicker]);
  const retailPriceRange = product?.type === "physical" ? catalogPriceRange(product.price, apparel?.prices || sortedVariants) : undefined;
  const hdPriceMin = retailPriceRange?.min ?? Number(product?.price || 0);
  const hdPriceMax = retailPriceRange?.max ?? hdPriceMin;
  const hasSellablePrice = Number(product?.price ?? 0) > 0 && Number.isFinite(Number(product?.price));
  const requiresVariant = product?.type === "physical" && variants.length > 0;
  const isMarketplaceLayout = product?.type === "physical" && product.purchaseLayout === "marketplace";
  const shippingWeightGrams = product?.type === "physical" ? Math.max(0, Number(selectedVariant?.weightGrams ?? product.weightGrams ?? 0)) * directPurchaseQuantity : 0;
  const estimatedSpxFee = product?.type === "physical" ? getStorePromotion(directPurchaseQuantity).shippingFee : 0;
  const directBase = Number((product?.type==="physical"?applicableWholesaleTier?.unitPrice:undefined) ?? product?.price ?? 0) + Number(selectedVariant?.priceAdjustment || 0);
  const directSubtotal = bankUnitVnd(product, directBase, lang==="en") * directPurchaseQuantity;
  const directDiscount = orderSavings([{digital: product?.type==="digital",quantity:directPurchaseQuantity,amount:directSubtotal}]).amount;
  const directTotal = Math.max(0,directSubtotal-directDiscount)+estimatedSpxFee;
  useEffect(()=>setAcceptedOrder(false),[fileMethod,paymentDialogOpen,product?.id,selectedVariantId,inlineShipping,directPurchaseQuantity,directTotal,directCents,lang]);
  const selectedSkuWeightGrams = product?.type === "physical" ? selectedSkuItems.reduce((total, item) => total + Math.max(0, Number(item.variant.weightGrams ?? product.weightGrams ?? 0)) * item.quantity, 0) : 0;
  const selectedSkuShippingFee = selectedSkuTotal > 0 ? 10_000 + Math.max(1, Math.ceil(selectedSkuWeightGrams / 1000)) * 10_000 : 0;
  const selectedSkuBaseTotal = selectedSkuItems.reduce((total, item) => total + (Number(product?.price ?? 0) + Number(item.variant.priceAdjustment || 0)) * item.quantity, 0);
  const selectedSkuWholesaleTotal = selectedSkuItems.reduce((total, item) => total + (Number(applicableWholesaleTier?.unitPrice ?? product?.price ?? 0) + Number(item.variant.priceAdjustment || 0)) * item.quantity, 0);
  const selectedSkuWholesaleSavings = Math.max(0, selectedSkuBaseTotal - selectedSkuWholesaleTotal);
  const selectedSkuMerchandiseTotal = selectedSkuWholesaleTotal;
  const selectedSkuEstimatedTotal = selectedSkuMerchandiseTotal + selectedSkuShippingFee;
  const savedAddressesQuery = trpc.store.shippingAddresses.useQuery(undefined, { enabled: isAuthenticated && product?.type === "physical" });
  const savedAddresses = savedAddressesQuery.data || [];
  const selectedAdminProvince = adminProvinces.find(item => item.tentinhmoi === inlineProvince);
  const adminWards = selectedAdminProvince?.phuongxa || [];
  const updateInlineAddress = (province: string, ward: string, detail: string) => {
    const parts = [detail.trim(), ward, province].filter(Boolean);
    setInlineShipping(current => ({ ...current, address: parts.join(", ") }));
  };
  const inlinePaymentInput = useMemo(() => inlinePayment ? { orderId: inlinePayment.orderId } : undefined, [inlinePayment]);
  const inlinePaymentStatus = trpc.store.paymentStatus.useQuery(inlinePaymentInput!, { enabled: Boolean(inlinePaymentInput), refetchInterval: query => query.state.data?.paymentStatus === "paid" ? false : 3500 });
  const filePaid=!!inlinePayment && !inlinePayment.hasPhysicalItems &&
    (inlinePayment.paymentStatus==="paid" || inlinePaymentStatus.data?.paymentStatus==="paid");
  const inlineDownloads = trpc.store.instantDownloads.useQuery(inlinePaymentInput!,{
    enabled:filePaid,refetchOnWindowFocus:true,staleTime:0,
  });
  useEffect(()=>{
    if (filePaid && isAuthenticated) {
      void utils.store.downloads.invalidate();
      void utils.store.myOrders.invalidate();
    }
  },[filePaid,inlinePayment?.orderId,isAuthenticated]);

  // Resolve the gallery position before the browser paints the selected option.
  useLayoutEffect(() => {
    setPrimaryImageFailed(false);
    setZoomPoint(null);
    setMobileZoomOpen(false);
    const variantImage = previewImage ? getPublicImageUrl(previewImage) : "";
    const imageIndex = variantImage ? galleryImages.indexOf(variantImage) : -1;
    setGalleryIndex(imageIndex >= 0 ? imageIndex : 0);
  }, [product?.slug, selectedVariant?.id, previewImage]);

  useEffect(() => {
    if (!product?.id) return;
    addRecentProduct(product.id);
    const refreshCompare = () => setCompareIds(getComparedProductIds());
    window.addEventListener("dhlstores-customer-tools", refreshCompare);
    return () => window.removeEventListener("dhlstores-customer-tools", refreshCompare);
  }, [product?.id]);

  useEffect(() => {
    if (product?.type !== "physical" || inlineShipping.name || savedAddresses.length === 0) return;
    const address = savedAddresses.find(item => item.isDefault) || savedAddresses[0];
    if (address) {
      setInlineShipping(current => ({ ...current, name: address.recipientName, phone: address.phone, address: address.address }));
      setInlineDetailAddress(address.address);
    }
  }, [product?.type, savedAddresses, inlineShipping.name]);

  useEffect(() => {
    const panel = document.getElementById("sku-inventory-panel");
    if (!panel) return;
    const skuRows = Array.from(panel.querySelectorAll<HTMLButtonElement>("[data-sku-preview-variant]"));
    const showPreview = (event: PointerEvent) => {
      if (window.innerWidth < 768) return;
      const row = event.currentTarget as HTMLButtonElement;
      const variantId = Number(row.dataset.skuPreviewVariant);
      const variant = variants.find(item => item.id === variantId && Boolean(item.image));
      if (variant) updateHoveredPreview(variant.id, event.clientX, event.clientY);
    };
    const clearPreview = () => setHoveredPreview(null);
    skuRows.forEach(row => {
      row.addEventListener("pointerenter", showPreview);
      row.addEventListener("pointermove", showPreview);
      row.addEventListener("pointerleave", clearPreview);
    });
    return () => skuRows.forEach(row => {
      row.removeEventListener("pointerenter", showPreview);
      row.removeEventListener("pointermove", showPreview);
      row.removeEventListener("pointerleave", clearPreview);
    });
  }, [variants]);

  const animateProductToCart = () => {
    if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const source = document.querySelector<HTMLElement>("[data-product-primary-image]");
    const target = document.getElementById("header-cart-trigger");
    if (!source || !target || !product?.image) return;
    const start = source.getBoundingClientRect();
    const end = target.getBoundingClientRect();
    const id = Date.now();
    setCartFly({ id, image: selectedVariant?.image || product.image, startX: start.left + start.width / 2, startY: start.top + start.height / 2, endX: end.left + end.width / 2, endY: end.top + end.height / 2, active: false });
    window.requestAnimationFrame(() => setCartFly(current => current?.id === id ? { ...current, active: true } : current));
    window.setTimeout(() => {
      setCartFly(current => current?.id === id ? null : current);
      window.dispatchEvent(new CustomEvent("dhlstores-cart-animation-complete"));
    }, 720);
  };

  const addToCartMutation = trpc.store.addToCart.useMutation({
    onSuccess: () => {
      playCartSuccessSound();
      animateProductToCart();
      dispatchFirstCartAdd({ productName, itemCount: quantity });
      const recommendedToast = addingRecommended !== null;
      toast.success(recommendedToast ? (lang === "vi" ? "Sản phẩm vừa được thêm vào giỏ hàng" : "Product just added to your cart") : (lang === 'vi' ? "Sản phẩm vừa được thêm vào giỏ hàng" : "Product just added to your cart"), { duration: 3000, position: "bottom-right", action: { label: lang === "vi" ? "Đi đến giỏ hàng" : "Go to cart", onClick: () => { window.location.href = "/cart"; } } });
      setAddingRecommended(null);
      utils.store.cart.invalidate();
      setAdding(false);
    },
    onError: (err) => {
      setAddingRecommended(null);
      toast.error(err.message || "Không thể thêm vào giỏ hàng");
      setAdding(false);
    }
  });
  const addManyToCartMutation = trpc.store.addManyToCart.useMutation({
    onSuccess: result => {
      playCartSuccessSound();
      animateProductToCart();
      dispatchFirstCartAdd({ productName, itemCount: result.addedCount });
      toast.success(lang === "vi" ? `Sản phẩm vừa được thêm vào giỏ hàng · ${result.addedCount} SKU` : `${result.addedCount} products just added to your cart`, { duration: 3000, position: "bottom-right", action: { label: lang === "vi" ? "Đi đến giỏ hàng" : "Go to cart", onClick: () => { window.location.href = "/cart"; } } });
      utils.store.cart.invalidate();
      setAdding(false);
    },
    onError: err => {
      toast.error(err.message || "Không thể thêm các SKU vào giỏ hàng");
      setAdding(false);
    },
  });

  const cancelInlineOrder = trpc.store.cancelPendingOrder.useMutation();
  const quickCheckoutMutation = trpc.store.quickCheckout.useMutation({
    onSuccess: order => {
      setInlinePayment(order);
      setInlinePaymentExpired(false);
      toast.success(lang==="vi"?"Mã QR thanh toán đã sẵn sàng.":"Your payment QR is ready.");
    },
    onError: error => { setAcceptedOrder(false); toast.error(error.message || "Không thể tạo đơn thanh toán"); },
  });
  const paypalCreateOrderMutation = useDigitalPayment(directCents>0,lang==="vi");
  useEffect(()=>setAcceptedOrder(false),[paypalCreateOrderMutation.mode]);
  const paypalCaptureOrderMutation = trpc.store.paypalCaptureOrder.useMutation({
    onSuccess: result => {
      setPaymentDialogOpen(true);
      setInlinePayment({ orderId: result.orderId, orderCode: "PayPal", totalAmount: 0, qrUrl: null, hasPhysicalItems: false, paymentFlow: "paypal", paymentStatus: result.paymentStatus });
      try {sessionStorage.removeItem("dhlstores-paypal-order")}catch{}
      const url = new URL(window.location.href);
      for (const key of ["token", "PayerID", "paypal_order_id", "paypal_local_order_id"]) url.searchParams.delete(key);
      window.history.replaceState(window.history.state, "", url);
      toast.success(lang === "vi" ? "Thanh toán PayPal thành công. Link tải chất lượng cao đã được mở." : "PayPal payment completed. Your high-quality download is unlocked.");
    },
    onError: () => toast.error(lang==="vi"?"Chưa xác nhận được PayPal. Kiểm tra giao dịch trước khi thanh toán lại.":"PayPal confirmation pending. Check your transaction before paying again."),
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if(params.get("payment")==="paypal" && product?.type==="digital" && !params.has("token")) {
      setFileMethod("paypal");
      setPaymentDialogOpen(true);
      window.history.replaceState(window.history.state,"",window.location.pathname);
      return;
    }
    if (params.get("paypal_cancelled")==="1") {
      try {sessionStorage.removeItem("dhlstores-paypal-order")}catch{}
      window.history.replaceState(window.history.state,"",window.location.pathname);
      toast.info(lang==="vi"?"Bạn đã hủy thanh toán PayPal.":"PayPal checkout cancelled.");
      return;
    }
    const paypalOrderId = params.get("token") || params.get("paypal_order_id");
    if(!paypalOrderId) return;
    const localOrderId = Number(params.get("paypal_local_order_id"));
    if (!paypalOrderId || !localOrderId || paypalCaptureStarted || paypalCaptureOrderMutation.isPending) return;
    setPaypalCaptureStarted(true);
    paypalCaptureOrderMutation.mutate({ orderId: localOrderId, paypalOrderId });
  }, [paypalCaptureStarted, paypalCaptureOrderMutation,product?.id]);

  useEffect(() => {
    if (!inlinePayment || inlinePayment.paymentStatus==="paid" || inlinePaymentStatus.data?.paymentStatus === "paid" || inlinePaymentExpired) return;
    const timer = window.setTimeout(() => {
      cancelInlineOrder.mutate({ orderId: inlinePayment.orderId }, { onSuccess: result => { if (result.cancelled) setInlinePaymentExpired(true); } });
    }, 10 * 60 * 1_000);
    return () => window.clearTimeout(timer);
  }, [inlinePayment?.orderId, inlinePaymentStatus.data?.paymentStatus, inlinePaymentExpired]);

  if (productQuery.isLoading) {
    return <StoreLayout><ProductDetailSkeleton /></StoreLayout>;
  }

  if (productQuery.isError || !product) {
    return (
      <StoreLayout>
        <main className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
          <section className="relative overflow-hidden rounded-2xl border border-slate-800 bg-[#0b1220] p-7 text-center text-white shadow-xl sm:p-10">
            <div className="pointer-events-none absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.08)_1px,transparent_1px)] [background-size:24px_24px]" />
            <div className="relative"><p className="text-[10px] font-black uppercase tracking-[0.22em] text-sky-300">DHL Stores · Resource Library</p><div className="mx-auto mt-4 grid h-16 w-16 place-items-center rounded-2xl bg-white/10 text-3xl font-black text-sky-300">404</div><h1 className="mt-5 text-2xl font-black uppercase tracking-tight sm:text-3xl">{lang === 'vi' ? 'Không tìm thấy sản phẩm' : 'Product not found'}</h1><p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300">{lang === 'vi' ? 'Liên kết có thể đã thay đổi hoặc sản phẩm đã được gỡ khỏi kho. Bạn có thể quay lại danh mục hoặc chọn một sản phẩm nổi bật bên dưới.' : 'This link may have changed or the product may have been removed. Return to the library or choose a featured product below.'}</p><Link href="/products"><Button className="mt-6 bg-sky-500 px-5 font-black text-slate-950 hover:bg-sky-400"><Home className="mr-2 h-4 w-4" />{lang === 'vi' ? 'Về danh mục' : 'Back to catalog'}</Button></Link></div>
          </section>
          {featuredProducts.length > 0 && <section className="mt-8" aria-label={lang === 'vi' ? 'Sản phẩm nổi bật gợi ý' : 'Featured product suggestions'}><div className="mb-3 flex items-end justify-between gap-3"><div><p className="text-[10px] font-black uppercase tracking-[0.18em] text-sky-700">DHL Stores</p><h2 className="mt-1 text-xl font-black text-slate-900">{lang === 'vi' ? 'Có thể bạn sẽ thích' : 'You may also like'}</h2></div><Link href="/products" className="text-xs font-black text-sky-700 hover:text-sky-900">{lang === 'vi' ? 'Xem tất cả' : 'View all'} →</Link></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{featuredProducts.map(suggestion => <Link key={suggestion.id} href={`/product/${suggestion.slug}`} className="group min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md"><div className="aspect-square overflow-hidden bg-slate-50">{suggestion.image ? <CatalogImage size={480} src={suggestion.image} alt={catalogName(suggestion, lang)} loading="lazy" decoding="async" className="h-full w-full object-contain transition duration-200 group-hover:scale-105" /> : <div className="grid h-full place-items-center text-xs font-black text-sky-500">DHL</div>}</div><div className="p-3"><p className="line-clamp-2 text-xs font-black leading-snug text-slate-900 group-hover:text-sky-700">{catalogName(suggestion, lang)}</p><p className="mt-1 text-xs font-black text-sky-700">{formatLocalizedPrice(Number(suggestion.price), lang, suggestion.priceUsd)}</p></div></Link>)}</div></section>}
        </main>
      </StoreLayout>
    );
  }

  const formatCurrency = (val: string | number, usdOverride?: string | number) => {
    const num = Number(val);
    return formatLocalizedPrice(num, lang, usdOverride);
  };
  const incompleteShirt = () => {
    if (!apparel || (quantity <= (remaining ?? 99) && apparel.variant && apparel.variant.id === selectedVariantId && selectedSkuItems.length === 1 &&
      selectedSkuItems[0].variant.id === apparel.variant.id)) return false;
    document.getElementById("retail-variant-options")?.scrollIntoView({behavior: "smooth", block: "center"});
    toast.info(lang === "vi" ? "Chọn đủ phân loại áo và size." : "Choose all shirt options and size.");
    return true;
  };
  const handleAddToCart = () => {
    if (incompleteShirt()) return;
    if (variantLookupPending) return toast.error(lang === "vi" ? "Chưa tải xong phân loại sản phẩm" : "Product variants are not ready");
    if (!hasSellablePrice) {
      toast.error(lang === 'vi' ? "Sản phẩm đang được cập nhật giá. Bạn vẫn có thể xem chi tiết hoặc nhắn cửa hàng." : "The price is being updated. You can still view details or contact the store.");
      return;
    }

    if (product.type === "physical" && variants.length > 0) {
      if (selectedSkuItems.length === 0) {
        if (useRetailPicker) document.getElementById("retail-variant-options")?.scrollIntoView({behavior:"smooth",block:"center"});
        return toast.error(lang === "vi" ? "Chọn phân loại và số lượng trước khi thêm vào giỏ" : "Choose a variant and quantity first");
      }
      setAdding(true);
      addManyToCartMutation.mutate({
        productId: product.id,
        fulfillmentMode,
        items: selectedSkuItems.map(item => ({ variantId: item.variant.id, quantity: item.quantity })),
      });
      return;
    }
    setAdding(true);
    addToCartMutation.mutate({
      productId: product.id,
      quantity,
      variantId: selectedVariantId || undefined,
      fulfillmentMode: product.type === "physical" ? fulfillmentMode : undefined,
    });
  };

  const handleBuyNow = () => {
    if (incompleteShirt()) return;
    if (variantLookupPending) return toast.error(lang === "vi" ? "Chưa tải xong phân loại sản phẩm" : "Product variants are not ready");
    if (!hasSellablePrice) {
      toast.error(lang === 'vi' ? "Sản phẩm đang được cập nhật giá. Bạn vẫn có thể xem chi tiết hoặc nhắn cửa hàng." : "The price is being updated. You can still view details or contact the store.");
      return;
    }
    if (product.type==="physical" && (selectedSkuItems.length>1 || (selectedSkuItems.length===1 && directPurchaseQuantity===0))) {
      setAdding(true);
      addManyToCartMutation.mutate({productId:product.id,fulfillmentMode,items:selectedSkuItems.map(({variant,quantity})=>({variantId:variant.id,quantity}))},
        {onSuccess:async()=>{await utils.store.cart.invalidate();setLocation("/checkout")}});
      return;
    }
    if (product.type === "physical" && variants.length > 0 && (!selectedVariantId || directPurchaseQuantity < minimumOrderQuantity)) {
      if (useRetailPicker) document.getElementById("retail-variant-options")?.scrollIntoView({behavior:"smooth",block:"center"});
      return toast.error(lang === "vi" ? "Chọn phân loại và số lượng trước khi mua" : "Choose a variant and quantity first");
    }
    setInlinePayment(null);
    setInlinePaymentExpired(false);
    setBuyNowLoading(true);
    setPaymentDialogOpen(true);
    window.setTimeout(() => setBuyNowLoading(false), 450);
  };

  const selectedCard=cardName(fileMethod);
  const payWithPayPal=product.type==="digital" && isInternational(fileMethod);
  const internationalReady=paypalReady(paypalCreateOrderMutation.mode,directCents);
  const createInlinePayment = () => {
    if (payWithPayPal) return;
    if (!acceptedOrder || quickCheckoutMutation.isPending || paypalCreateOrderMutation.isPending) return;
    if (product.type === "digital" && inlineShipping.email.trim() && inlineShipping.email.trim()!==user?.email && !isValidGmail(inlineShipping.email)) return toast.error(lang === "vi" ? "Nếu nhập email, vui lòng dùng Gmail hợp lệ để nhận bản sao link tải." : "If you enter an email, use a valid Gmail address for a backup download link."); if (product.type === "physical" && (!inlineShipping.name || !inlineShipping.phone || !inlineShipping.address)) return toast.error("Vui lòng điền đủ thông tin nhận hàng trước khi thanh toán.");
    quickCheckoutMutation.mutate({
      acceptedTerms: true, reviewedTotal: directTotal,
      item: { productId: product.id, quantity: directPurchaseQuantity, variantId: selectedVariantId || undefined, fulfillmentMode: product.type === "physical" ? fulfillmentMode : undefined },
      email: inlineShipping.email.trim() || undefined,
      shipping: product.type === "physical" ? { name: inlineShipping.name, phone: inlineShipping.phone, address: inlineShipping.address, note: inlineShipping.note } : undefined,
      paymentMethod: "sepay_vietqr",
      internationalPricing: product.type === "physical" && lang === "en",
    });
  };

  const updateHoveredPreview = (variantId: number, clientX: number, clientY: number) => {
    if (typeof window === "undefined" || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const previewWidth = 176;
    const previewHeight = 230;
    setHoveredPreview({
      variantId,
      x: Math.max(12, Math.min(window.innerWidth - previewWidth - 12, clientX + 18)),
      y: Math.max(12, Math.min(window.innerHeight - previewHeight - 12, clientY - previewHeight - 16)),
    });
  };

  const clearAllVariantQuantities = () => {
    if (selectedSkuTotal > 0 && typeof window !== "undefined" && !window.confirm("Bạn có chắc muốn đưa toàn bộ số lượng SKU về 0 không?")) return;
    setVariantQuantities({});
    toast.success("Đã xóa toàn bộ số lượng SKU về 0.");
  };

  const setAllVisibleVariantQuantities = (quantity: number) => {
    const selectable = visibleVariants;
    if (quantity === 0 && selectedSkuTotal > 0 && typeof window !== "undefined" && !window.confirm("Đưa số lượng các SKU đang lọc về 0 và bỏ khỏi giỏ dự kiến?")) return;
    setVariantQuantities(current => {
      const next = { ...current };
      selectable.forEach(variant => { next[variant.id] = quantity === 0 ? 0 : quantity; });
      return next;
    });
    toast.success(quantity === 0 ? "Đã bỏ chọn các SKU đang lọc." : `Đã chọn ${selectable.length} SKU đang hiển thị.`);
  };

  const updateVariantQuantity = (variantId: number, requestedQuantity: number) => {
    const variant = variants.find(item => item.id === variantId);
    if (!variant || !Number.isFinite(requestedQuantity)) return;
    const rawQuantity = Math.max(0, Math.floor(requestedQuantity));
    const nextQuantity = rawQuantity === 0 ? 0 : Math.max(isWholesale ? minimumOrderQuantity : 1, rawQuantity);
    setQuantityWarnings(current => { const next = { ...current }; delete next[variantId]; return next; });
    const currentQuantity = variantQuantities[variantId] ?? 0;
    if (currentQuantity > 0 && nextQuantity === 0 && typeof window !== "undefined" && !window.confirm(`Đưa số lượng “${formatVariantOptions(variant)}” về 0 và bỏ SKU này khỏi giỏ dự kiến?`)) return;
    setVariantQuantities(current => ({ ...current, [variantId]: nextQuantity }));
    if (nextQuantity > 0) { setRetailPreview(undefined); setSelectedVariantId(variantId); }
    setQuantityUpdatingVariantId(variantId);
    setQuantityUpdatedVariantId(null);
    window.setTimeout(() => {
      setQuantityUpdatingVariantId(current => current === variantId ? null : current);
      setQuantityUpdatedVariantId(variantId);
      window.setTimeout(() => setQuantityUpdatedVariantId(current => current === variantId ? null : current), 1400);
    }, 260);
  };

  const quantityStatus = (variantId: number) => quantityUpdatingVariantId === variantId ? <span className="ml-1 inline-flex items-center text-[9px] font-bold text-sky-700" aria-live="polite"><Loader2 className="mr-0.5 h-3 w-3 animate-spin" />Đang cập nhật</span> : quantityUpdatedVariantId === variantId ? <span className="ml-1 text-[9px] font-bold text-emerald-700" aria-live="polite">Đã cập nhật</span> : null;

  const skuBatchSelector = product.type === "physical" && variants.length > 1 && !isHdFootballProduct ? (
    <section className="rounded-2xl border border-sky-200 bg-white p-4 shadow-sm sm:p-6 lg:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-sky-100 pb-3">
        <div><p className="text-xs font-black uppercase tracking-wide text-slate-900">Chọn nhiều SKU, thêm giỏ một lần</p><p className="mt-1 text-[11px] leading-relaxed text-slate-600">Để số lượng <strong>0</strong> cho SKU không lấy. Mỗi dòng có giá và số lượng riêng; bấm Thêm vào giỏ sẽ thêm toàn bộ SKU đang có số lượng.</p></div>
        <div className="flex items-center gap-2"><div className="rounded-lg bg-sky-50 px-3 py-2 text-right"><p className="text-[10px] font-black uppercase tracking-wide text-sky-700">Đang chọn</p><p className="text-sm font-black text-slate-900">{selectedSkuTotal} sản phẩm · {selectedSkuItems.length} SKU</p><p className="mt-1 text-[10px] font-bold text-emerald-700">{availabilityLabel}</p>{latestSapoSyncAt && <p className="mt-1 text-[10px] font-semibold text-slate-500">Sapo cập nhật gần nhất: {latestSapoSyncAt.toLocaleString("vi-VN")}</p>}{applicableWholesaleTier && <p className="mt-1 text-[10px] font-black text-emerald-700">Giá sỉ mốc {applicableWholesaleTier.minQuantity} cái</p>}</div><button type="button" onClick={clearAllVariantQuantities} disabled={selectedSkuTotal === 0} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-black text-slate-600 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-40">Xóa tất cả</button></div>
      </div>
      <div className="mt-4 grid gap-2 lg:grid-cols-[minmax(0,1fr)_auto]"><div className="flex min-w-0 items-center gap-2"><label className="sr-only" htmlFor="sku-search">Tìm SKU</label><input id="sku-search" value={skuSearch} onChange={event => setSkuSearch(event.target.value)} placeholder="Tìm tên, thuộc tính hoặc mã SKU…" className="h-10 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold outline-none transition focus:border-sky-400 focus:bg-white focus:ring-2 focus:ring-sky-100" />{skuSearch && <button type="button" onClick={() => setSkuSearch("")} className="rounded-lg px-2 py-2 text-xs font-black text-slate-500 hover:bg-slate-100 hover:text-slate-800">Xóa</button>}<span className="shrink-0 text-[10px] font-black text-slate-500">{visibleVariants.length}/{sortedVariants.length} SKU</span></div><div className="flex flex-wrap items-center gap-1.5"><label className="sr-only" htmlFor="sku-sort">Sắp xếp SKU</label><select id="sku-sort" value={skuSort} onChange={event => setSkuSort(event.target.value as typeof skuSort)} className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-[10px] font-black text-slate-700 outline-none focus:border-sky-400"><option value="default">Theo thứ tự SKU</option><option value="price_asc">Giá thấp → cao</option><option value="price_desc">Giá cao → thấp</option></select><button type="button" onClick={() => setAllVisibleVariantQuantities(1)}  className="rounded-lg bg-[#0875e1] px-2.5 py-2 text-[10px] font-black text-white shadow-sm disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500">Chọn tất cả</button><button type="button" onClick={() => setAllVisibleVariantQuantities(0)} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[10px] font-black text-slate-600 hover:border-rose-300 hover:text-rose-700">Bỏ chọn</button></div></div>
      <div className="mt-3 min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/60">
        <div className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-3 bg-slate-100 px-4 py-3 text-[10px] font-black uppercase tracking-wide text-slate-600 lg:grid-cols-[4.5rem_minmax(0,1fr)_8rem_11rem]"><span>Ảnh</span><span className="min-w-0 whitespace-normal">Thông tin phiên bản / SKU</span><span className="hidden text-right lg:block">Đơn giá</span><span className="col-span-2 hidden text-right lg:block">Khả dụng & thao tác</span></div>
        <div className="space-y-2 p-2 sm:p-3">
          {visibleVariants.map(variant => {
            const rowQuantity = variantQuantities[variant.id] ?? 0;

            const rowUnitPrice = Number(applicableWholesaleTier?.unitPrice ?? product.price) + Number(variant.priceAdjustment || 0);
            return <div key={variant.id} data-sku-preview-variant={variant.image ? variant.id : undefined} onPointerEnter={event => { if (variant.image) updateHoveredPreview(variant.id, event.clientX, event.clientY); }} onPointerMove={event => { if (variant.image) updateHoveredPreview(variant.id, event.clientX, event.clientY); }} onPointerLeave={() => setHoveredPreview(null)} onClick={() => {setRetailPreview(undefined);setSelectedVariantId(variant.id)}} className={`grid min-w-0 cursor-pointer grid-cols-[3.5rem_minmax(0,1fr)] items-center gap-3 rounded-xl border px-3 py-3 transition-all duration-200 lg:grid-cols-[4.5rem_minmax(0,1fr)_8rem_11rem] lg:rounded-none lg:border-0 lg:px-4 lg:py-4 ${quantityUpdatedVariantId === variant.id ? "animate-[pulse_0.45s_ease-out]" : ""} ${rowQuantity > 0 ? "border-sky-200 bg-sky-50 ring-1 ring-inset ring-sky-200" : selectedVariantId === variant.id ? "border-sky-100 bg-sky-50/70" : "border-slate-200 bg-white hover:border-sky-200 hover:bg-sky-50/30"}`}>
              <button type="button" aria-label={variant.image ? `Mở ảnh ${formatVariantOptions(variant)}` : "SKU không có ảnh"} onClick={event => { event.stopPropagation(); if (variant.image) setPreviewVariantId(variant.id); }} className={`h-11 w-11 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 ${variant.image ? "cursor-zoom-in" : "cursor-default"}`}>{variant.image ? <CatalogImage size={160} src={variant.image} alt={formatVariantOptions(variant)} className="h-full w-full object-contain" /> : <span className="grid h-full place-items-center text-[9px] font-black text-slate-400">SKU</span>}</button>
              <div className="min-w-[8.5rem] overflow-hidden"><button type="button" disabled={!variant.image} onClick={event => { event.stopPropagation(); if (variant.image) setPreviewVariantId(variant.id); }} className="line-clamp-2 w-full whitespace-normal text-left text-xs font-black leading-relaxed text-slate-900 transition hover:text-[#0875e1] disabled:cursor-default disabled:hover:text-slate-900">{formatVariantOptions(variant)}{variant.image && <span className="ml-1 text-[9px] font-bold text-slate-400">Xem ảnh</span>}</button><p className="mt-1 break-all text-[10px] font-mono text-slate-500">{lang === "vi" ? "SKU biến thể" : "Variant SKU"}: {variant.sku || "—"}</p><p className="mt-1 text-[11px] font-black text-[#0875e1] sm:hidden">{false ? <><span className="mr-1 text-[10px] font-bold text-slate-400 line-through">{formatCurrency(rowUnitPrice)}</span>{formatCurrency(rowUnitPrice * 0.9)}</> : formatCurrency(rowUnitPrice)} · {availabilityLabel}</p></div>
              <p className="hidden text-right text-xs font-black text-[#0875e1] lg:block">{formatCurrency(rowUnitPrice)}</p>

              <div className="col-span-2 min-w-0 max-w-full flex flex-wrap items-center justify-between gap-2 lg:col-span-1 lg:flex lg:flex-wrap lg:items-center lg:justify-end lg:gap-2 lg:justify-self-end"><div className="flex min-w-0 max-w-full flex-wrap items-center gap-2"><span className="shrink-0 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-black text-emerald-800"><span className="text-emerald-800">{availabilityLabel}</span></span><div className="flex items-center overflow-hidden rounded-lg border border-slate-200 bg-white"><button type="button" onClick={event => { event.stopPropagation(); updateVariantQuantity(variant.id, rowQuantity - 1); }} disabled={rowQuantity <= 0} className="grid h-11 w-11 place-items-center text-xl font-black text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-300 sm:h-9 sm:w-9 sm:text-base">−</button><input aria-label={`Số lượng ${formatVariantOptions(variant)}`} inputMode="numeric" value={rowQuantity} onClick={event => event.stopPropagation()} onChange={event => { const digits = event.target.value.replace(/\D/g, ""); updateVariantQuantity(variant.id, digits ? Number(digits) : 0); }} className={`h-11 w-12 border-x border-slate-200 text-center text-sm font-black text-slate-900 outline-none focus:bg-sky-50 sm:h-9 sm:w-10 sm:text-xs ${quantityShakeVariantId === variant.id ? "animate-[dhl-shake_0.35s_ease-in-out]" : ""}`} /><button type="button" onClick={event => { event.stopPropagation(); updateVariantQuantity(variant.id, rowQuantity + 1); }}  className="grid h-11 w-11 place-items-center text-xl font-black text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-300 sm:h-9 sm:w-9 sm:text-base">+</button></div></div>{quantityStatus(variant.id)}{quantityWarnings[variant.id] && <p className="mt-1 max-w-[8rem] text-right text-[9px] font-black leading-tight text-rose-700">{quantityWarnings[variant.id]}</p>}<button type="button" aria-label={isFavorite ? "Bỏ lưu sản phẩm" : "Lưu sản phẩm để mua sau"} onClick={event => { event.stopPropagation(); if (!isAuthenticated) { startLogin("signin",product.id); return; } toggleFavoriteMutation.mutate({ productId: product.id }); }} className={`mt-1 inline-flex items-center gap-1 text-[9px] font-black ${isFavorite ? "text-rose-700" : "text-slate-500 hover:text-rose-700"}`}><Heart className={`h-3 w-3 ${isFavorite ? "fill-current" : ""}`} />{isFavorite ? "Đã lưu" : "Lưu mua sau"}</button></div>
            </div>;
          })}
          {visibleVariants.length === 0 && <div className="px-4 py-10 text-center text-xs font-semibold text-slate-500">Không tìm thấy SKU phù hợp. Hãy thử tên màu, size hoặc mã SKU khác.</div>}
        </div>
      </div>
      <div className="mt-3 grid min-w-0 gap-2 rounded-lg bg-sky-50 px-3 py-2 text-[11px] text-sky-900 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"><div className="min-w-0"><p className="truncate"><strong>Ước tính đơn trong giỏ:</strong> {selectedSkuTotal > 0 ? `${selectedSkuWeightGrams.toLocaleString("vi-VN")} g · phí SPX ${formatCurrency(selectedSkuShippingFee)}` : "chọn SKU để xem phí SPX"}</p>{selectedSkuTotal > 0 && <p className="mt-1 font-black text-slate-900">Tạm tính: {formatCurrency(selectedSkuEstimatedTotal)}</p>}</div><span className="font-black sm:text-right">{applicableWholesaleTier ? `Giá sỉ mốc ${applicableWholesaleTier.minQuantity} cái` : "Hàng sẵn · giao 2–5 ngày"}</span></div>
    </section>
  ) : null;

  const pickRetailVariant = (variant: (typeof variants)[number] | undefined, preview?: string) => {
    setRetailPreview(preview);
    if (preview) restorePhoto(preview);
    setSelectedVariantId(variant?.id ?? null);
    setVariantQuantities(variant ? { [variant.id]: Math.max(1, Math.min(99, quantity)) } : {});
  };
  const selectShirt = (next: ApparelChoice) => {
    const cap = clearanceSizes?.[next.size?.toUpperCase() || ""] ?? 99;
    const amount = Math.min(quantity, cap);
    const selected = resolveApparel(shirts, next, chartSizes, allowPrint).variant;
    setChoice(next);
    setQuantity(amount);
    setSelectedVariantId(selected?.id ?? null);
    setVariantQuantities(selected ? { [selected.id]: amount } : {});
  };
  const restorePhoto = (image?:string|null) => {
    if (!image) return;
    const index = galleryImages.indexOf(getPublicImageUrl(image));
    if (index >= 0) { setGalleryIndex(index); setPrimaryImageFailed(false); }
  };
  const selectModel = (model:string) => {
    if (model === choice.model) { restorePhoto(previewImage); return; }
    const next: ApparelChoice = {model};
    // Printing choices and fees can differ between designs. Ask for them again.
    if (!allowPrint && choice.size && shirts.some(row => row.model === model && row.size === choice.size && row.print === "plain"))
      next.size = choice.size;
    selectShirt(next);
  };
  const browsePhoto = (image?:string) => { setRetailPreview(image); restorePhoto(image); };
  const bulkPhotos = new Map<string, {value:string; image:string; label:string; keywords:string; caption:string}>();
  if (!useRetailPicker && !isOrderOnly && product?.type === "physical") {
    for (const v of sortedVariants) {
      if (!v.image) continue;
      const entry = bulkPhotos.get(v.image);
      if (entry) { entry.keywords += " " + (v.sku || ""); continue; }
      const name = getVariantOptions(v).find(o=>/^(mẫu|model|design|màu sắc|color)$/i.test(o.name))?.value;
      bulkPhotos.set(v.image, {value:v.image, image:v.image, keywords:v.sku || "",
        label:name || v.sku || (lang==="vi"?"Ảnh ":"Photo ")+(bulkPhotos.size+1),
        caption:String(bulkPhotos.size+1).padStart(2,"0")});
    }
  }
  const contactOnly = isFanRetroProduct || (!variantLookupPending && !!apparel?.inquiry);
  const setRetailQuantity = (next: number) => {
    const safe = Math.min(remaining ?? 99, 99, Math.max(1, next));
    setQuantity(safe);
    if (selectedVariantId && useRetailPicker) setVariantQuantities({ [selectedVariantId]: safe });
  };
  const toggleBulkSelection = () => {
    setRetailPreview(undefined);
    if (bulkSelection) { setSelectedVariantId(null); setVariantQuantities({}); setQuantity(1); }
    setBulkSelection(current => !current);
  };
  const classicQuantitySelector = (!isMarketplaceLayout || isHdFootballProduct) && product.type === "physical" && variants.length > 1 ? <div className="rounded-xl border border-slate-200 bg-white p-3"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[10px] font-black uppercase tracking-wide text-slate-500">Số lượng</p><p className="mt-1 text-xs font-semibold text-slate-800">{selectedVariant ? formatVariantOptions(selectedVariant) : "Chọn màu và size trước"}</p></div><div className="flex flex-wrap items-center justify-end gap-2"><span className="shrink-0 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-black text-emerald-800">{selectedVariant ? <span className="text-emerald-800">{availabilityLabel}</span> : "Chưa chọn SKU"}</span><div className="flex items-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50"><button type="button" disabled={!selectedVariantId || directPurchaseQuantity <= 0} onClick={() => selectedVariantId && updateVariantQuantity(selectedVariantId, directPurchaseQuantity - 1)} className="grid h-11 w-11 place-items-center text-xl font-black text-slate-700 disabled:text-slate-300 sm:h-9 sm:w-9 sm:text-lg">−</button><input aria-label="Số lượng sản phẩm" value={directPurchaseQuantity} onChange={event => selectedVariantId && updateVariantQuantity(selectedVariantId, Number(event.target.value.replace(/\\D/g, "")) || 0)} className={`h-11 w-14 border-x border-slate-200 bg-white text-center text-sm font-black outline-none sm:h-9 ${quantityShakeVariantId === selectedVariantId ? "animate-[dhl-shake_0.35s_ease-in-out]" : ""}`} /><button type="button"  onClick={() => selectedVariantId && updateVariantQuantity(selectedVariantId, directPurchaseQuantity + 1)} className="grid h-11 w-11 place-items-center text-xl font-black text-slate-700 disabled:text-slate-300 sm:h-9 sm:w-9 sm:text-lg">+</button></div></div></div></div> : null;
  const singleVariant = variants.length === 1 ? variants[0] : null;
  const singleVariantQuantity = singleVariant ? variantQuantities[singleVariant.id] ?? 0 : 0;
  const singleVariantInlineSelector = product.type === "physical" && singleVariant ? <div className="rounded-xl border border-sky-200 bg-white p-3 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-3"><div className="min-w-0"><p className="text-[10px] font-black uppercase tracking-wide text-emerald-800">SKU duy nhất · chọn số lượng</p><p className="mt-1 truncate text-sm font-black text-slate-900">{formatVariantOptions(singleVariant)}</p><p className="mt-1 break-all text-[10px] font-mono text-slate-500">{lang === "vi" ? "SKU biến thể" : "Variant SKU"}: {singleVariant.sku || "—"} · {availabilityLabel}</p></div><div className="flex flex-wrap items-center justify-end gap-2"><span className="shrink-0 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-black text-emerald-800">{<span className="text-emerald-800">{availabilityLabel}</span>}</span><div className="flex items-center overflow-hidden rounded-lg border border-emerald-200 bg-emerald-50"><button type="button" aria-label="Giảm số lượng" disabled={singleVariantQuantity <= 0} onClick={() => updateVariantQuantity(singleVariant.id, singleVariantQuantity - 1)} className="grid h-11 w-11 place-items-center text-xl font-black text-slate-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:text-slate-300 sm:h-10 sm:w-10 sm:text-lg">−</button><input aria-label={`Số lượng ${formatVariantOptions(singleVariant)}`} inputMode="numeric" value={singleVariantQuantity} onChange={event => updateVariantQuantity(singleVariant.id, Number(event.target.value.replace(/\\D/g, "")) || 0)} className={`h-11 w-14 border-x border-emerald-200 bg-white text-center text-sm font-black text-slate-900 outline-none focus:bg-sky-50 sm:h-10 ${quantityShakeVariantId === singleVariant.id ? "animate-[dhl-shake_0.35s_ease-in-out]" : ""}`} /><button type="button" aria-label="Tăng số lượng"  onClick={() => updateVariantQuantity(singleVariant.id, singleVariantQuantity + 1)} className="grid h-11 w-11 place-items-center text-xl font-black text-slate-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:text-slate-300 sm:h-10 sm:w-10 sm:text-lg">+</button></div></div>{quantityStatus(singleVariant.id)}</div></div> : null;

  const skuInventoryPanel = product.type === "physical" && variants.length > 0 ? (
    <aside id="sku-inventory-panel" className="min-w-0 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
      <div className="flex items-start justify-between gap-4"><div><h2 className="text-xs font-black uppercase tracking-wide text-slate-800">Sản phẩm theo SKU</h2><p className="mt-1 text-[10px] font-semibold text-slate-500">{latestSapoSyncAt ? `Đồng bộ Sapo gần nhất: ${latestSapoSyncAt.toLocaleString("vi-VN")}` : "Chưa có lịch sử đồng bộ Sapo"}</p><p className="mt-1 text-[11px] leading-relaxed text-slate-500">Rê chuột vào bất kỳ vùng nào của SKU có ảnh để xem ảnh lớn. Tất cả SKU đều sẵn sàng để đặt hàng.</p></div><span className="shrink-0 rounded-full bg-slate-200 px-2 py-1 text-[10px] font-black text-slate-700">{variants.length} SKU</span></div>
      <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white"><div>
        <div className="sticky top-0 z-10 grid grid-cols-[3.5rem_minmax(0,1fr)] gap-3 bg-slate-100 px-3 py-3 text-[10px] font-black uppercase tracking-wide text-slate-600 lg:grid-cols-[4.5rem_minmax(0,1fr)_8rem_11rem]"><span>Ảnh</span><span>Thông tin phiên bản / SKU</span><span className="hidden text-right lg:block">Đơn giá</span><span className="col-span-2 text-right lg:col-span-1">Khả dụng & thao tác</span></div>
        {sortedVariants.map(variant => {
          const isSelected = variant.id === selectedVariantId;
                    const rowQuantity = variantQuantities[variant.id] ?? 0;
          const rowUnitPrice = Number(applicableWholesaleTier?.unitPrice ?? product.price) + Number(variant.priceAdjustment || 0);
          return <div key={variant.id} role="button" tabIndex={0} data-sku-preview-variant={variant.image ? variant.id : undefined} onClick={() => {setRetailPreview(undefined);setSelectedVariantId(variant.id)}} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") setSelectedVariantId(variant.id); }} className={`grid w-full grid-cols-[3.5rem_minmax(0,1fr)] items-start gap-3 border-t border-slate-100 px-3 py-3 text-left text-xs transition-colors lg:grid-cols-[4.5rem_minmax(0,1fr)_8rem_11rem] ${quantityUpdatedVariantId === variant.id ? "animate-[pulse_0.45s_ease-out]" : ""} ${isSelected ? "bg-emerald-50" : "hover:bg-slate-50"} `}>
            <span className="relative flex h-11 w-11 shrink-0 items-center justify-center" aria-label={variant.image ? `Xem ảnh lớn ${formatVariantOptions(variant)}` : undefined} onClick={event => { if (variant.image) { event.stopPropagation(); setPreviewVariantId(variant.id); } }}><span className={`block h-11 w-11 overflow-hidden rounded-md border border-slate-200 bg-slate-50 ${variant.image ? "cursor-zoom-in" : ""}`}>{variant.image ? <CatalogImage size={160} src={variant.image} alt={formatVariantOptions(variant)} className="h-full w-full object-contain" /> : <span className="flex h-full items-center justify-center text-[9px] font-bold text-slate-400">SKU</span>}</span></span>
            <span className="min-w-0"><span className="block truncate font-bold text-slate-800">{formatVariantOptions(variant)}</span><span className="mt-0.5 block truncate text-[10px] font-mono text-slate-500" title={variant.sku || "—"}>{lang === "vi" ? "SKU biến thể" : "Variant SKU"}: {variant.sku || "—"}</span>{isSelected && <span className="mt-1 block text-[10px] font-black text-emerald-700">Đang chọn</span>}<span className="mt-1 block text-[11px] font-black text-[#0875e1] lg:hidden">{formatCurrency(rowUnitPrice)}</span></span>
            <span className="hidden text-right text-xs font-black text-[#0875e1] lg:block">{formatCurrency(rowUnitPrice)}</span><span className="col-span-2 min-w-0 flex w-full flex-col items-stretch justify-end gap-1 lg:col-span-1 lg:items-end" onClick={event => event.stopPropagation()}><span className="mb-1 inline-flex flex-col items-end rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[9px] font-black shadow-sm sm:mb-1"><span className="text-emerald-800">{availabilityLabel}</span></span><span className="flex items-center overflow-hidden rounded-xl border-2 border-sky-300 bg-gradient-to-b from-sky-50 to-sky-100 shadow-[0_4px_12px_rgba(234,88,12,0.18)] ring-1 ring-sky-200/70 transition-all hover:border-sky-400 hover:shadow-[0_6px_16px_rgba(234,88,12,0.28)]"><button type="button" aria-label={`Giảm số lượng ${formatVariantOptions(variant)}`} disabled={rowQuantity <= 0} onClick={() => updateVariantQuantity(variant.id, rowQuantity - 1)} className="grid h-12 w-11 place-items-center bg-sky-100/80 text-2xl font-black text-sky-800 transition hover:bg-sky-200 active:scale-95 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-300 sm:h-9 sm:w-8 sm:text-lg">−</button><input aria-label={`Số lượng ${formatVariantOptions(variant)}`} inputMode="numeric" value={rowQuantity} onChange={event => updateVariantQuantity(variant.id, Number(event.target.value.replace(/\D/g, "")) || 0)} className={`h-12 w-14 border-x-2 border-sky-200 bg-white text-center text-base font-black text-slate-950 outline-none focus:bg-sky-50 sm:h-9 sm:w-10 sm:text-sm ${quantityShakeVariantId === variant.id ? "animate-[dhl-shake_0.35s_ease-in-out]" : ""}`} /><button type="button" aria-label={`Tăng số lượng ${formatVariantOptions(variant)}`}  onClick={() => updateVariantQuantity(variant.id, rowQuantity + 1)} className="grid h-12 w-11 place-items-center bg-sky-100/80 text-2xl font-black text-sky-800 transition hover:bg-sky-200 active:scale-95 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-300 sm:h-9 sm:w-8 sm:text-lg">+</button></span>{quantityStatus(variant.id)}{quantityWarnings[variant.id] && <p className="mt-1 max-w-[7rem] text-right text-[9px] font-black leading-tight text-rose-700">{quantityWarnings[variant.id]}</p>}<button type="button"  onClick={() => { setSelectedVariantId(variant.id); updateVariantQuantity(variant.id, Math.max(1, rowQuantity)); window.setTimeout(() => handleBuyNow(), 0); }} className="mt-1 inline-flex min-h-7 w-full items-center justify-center gap-1 rounded-md bg-[#0875e1] px-2 text-[9px] font-black text-white shadow-sm transition hover:bg-[#0759b8] active:scale-95 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500">{buyLabel}</button><button type="button" aria-label={isFavorite ? "Bỏ lưu sản phẩm" : "Lưu sản phẩm để mua sau"} onClick={event => { event.stopPropagation(); if (!isAuthenticated) { startLogin("signin",product.id); return; } toggleFavoriteMutation.mutate({ productId: product.id }); }} className={`mt-1 inline-flex items-center gap-1 text-[9px] font-black ${isFavorite ? "text-rose-700" : "text-slate-500 hover:text-rose-700"}`}><Heart className={`h-3 w-3 ${isFavorite ? "fill-current" : ""}`} />{isFavorite ? "Đã lưu" : "Lưu mua sau"}</button></span>
          </div>;
        })}
      </div></div>
    </aside>
  ) : null;

  if(product.slug===retroSlug) return <StoreLayout hideCart><RetroLS product={product} variants={variants} totalPrice={n=>formatLocalizedPrice(Number(product.price)*n,lang,product.priceUsd?Number(product.priceUsd)*n:null)} vi={lang==="vi"} price={formatLocalizedPrice(Number(product.price),lang,product.priceUsd)}/></StoreLayout>;
  return (
    <StoreLayout hideCart={isFanRetroProduct}>
      <div className="product-page" data-kind={product.type}>
        <div className="product-path">
        <Link href={product.categorySlug==='font-chu-the-thao'?'/products?department=fonts':product.categorySlug==='nameset-chong-nhiem'?'/products?department=nameset':product.categorySlug==='patch-tay'?'/products?department=patch':product.categorySlug==='do-thanh-ly'?'/product/thanh-ly':product.categorySlug==='shop-ao-in'?'/products?department=print':product.categorySlug===jacketSlug?'/products?department=jackets':product.categorySlug===trainingSlug?'/products?department=training':product.type==='physical'?'/products?department=football':'/products?type=digital'} className="inline-flex min-h-10 items-center gap-1.5 text-xs font-bold text-slate-500 transition-colors hover:text-sky-600">
          <ArrowLeft className="w-4 h-4" /> {lang === 'vi' ? 'Về danh mục' : 'Back to catalog'}
        </Link>
        <div className="photo-tools">
          {product.type === "digital" && samplePreviewDownloadUrl && <Tooltip><TooltipTrigger asChild><a href={samplePreviewDownloadUrl} download={`${product.slug}-preview.png`} className="inline-flex shrink-0 items-center gap-1 rounded-md border border-sky-200 bg-sky-50 px-2 py-1 text-[10px] font-black text-sky-700 transition hover:border-sky-300 hover:bg-sky-100" aria-label={lang === "vi" ? "Tải ảnh mẫu có watermark" : "Download watermarked sample image"}><Download className="h-3 w-3" />{lang === "vi" ? "Tải ảnh mẫu" : "Download sample"}</a></TooltipTrigger><TooltipContent side="top" className="max-w-[250px] text-center">{lang === "vi" ? "Ảnh tải xuống là preview có watermark. File chất lượng cao sẽ được mở sau khi thanh toán." : "This download is a watermarked preview. High-quality files unlock after payment."}</TooltipContent></Tooltip>}
          <ProductShare slug={product.slug} image={product.image} gallery={product.gallery} name={productName} vi={lang === "vi"}/>
        </div>
        </div>

        <div className="product-layout" data-photo-page>
          <div className="product-media">
            <div>
              <div data-design-stage className="photo-stage group"
                onTouchStart={event=>{
                  const touch=event.touches[0];
                  photoStart.current=event.touches.length===1 && galleryImages.length>1 ? {x:touch.clientX,y:touch.clientY}:null;
                }}
                onTouchCancel={()=>{photoStart.current=null}}
                onTouchEnd={event=>{
                  const start=photoStart.current;
                  photoStart.current=null;
                  if(!start || event.touches.length || !event.changedTouches.length) return;
                  const dx=event.changedTouches[0].clientX-start.x;
                  if(Math.abs(dx)<44 || Math.abs(dx)<1.5*Math.abs(event.changedTouches[0].clientY-start.y)) return;
                  setGalleryIndex(index=>(index+galleryImages.length+(dx<0?1:-1))%galleryImages.length);
                  setPrimaryImageFailed(false);
                  setZoomPoint(null);
                }}
                title={primaryImageUrl && !primaryImageFailed ? 'Rê chuột để xem vùng phóng to' : undefined}
                onPointerMove={event => {
                  if (event.pointerType !== "mouse" || !primaryImageUrl || primaryImageFailed || mobileZoomOpen) return;
                  const img = event.currentTarget.querySelector<HTMLImageElement>("[data-product-primary-image]");
                  if (!img?.naturalWidth || !img.naturalHeight) return;
                  const rect = img.getBoundingClientRect();
                  const fit = Math.min(rect.width / img.naturalWidth, rect.height / img.naturalHeight);
                  const w = img.naturalWidth * fit, h = img.naturalHeight * fit;
                  const dx = event.clientX - rect.left - rect.width / 2;
                  const dy = event.clientY - rect.top - rect.height / 2;
                  if (Math.abs(dx) > w / 2 || Math.abs(dy) > h / 2) {
                    setZoomPoint(null);
                    return;
                  }
                  setZoomPoint({ x: 50 + dx / rect.width * 100, y: 50 + dy / rect.height * 100 });
                }}
                onPointerLeave={() => setZoomPoint(null)}
                onPointerCancel={() => setZoomPoint(null)}
                onClick={() => { if (primaryImageUrl && !primaryImageFailed) { setZoomPoint(null); setMobileZoomOpen(true); } }}
              >
                {primaryImageUrl && !primaryImageFailed ? <CatalogImage size={960} instantPreview={galleryPicked || (!!previewImage && primaryImageUrl === getPublicImageUrl(previewImage))} keepWhileLoading={product.type === "digital"} fetchPriority="high" data-product-primary-image src={primaryImageUrl} alt={fontPage?.alts[galleryIndex] ?? (selectedVariant ? `${productName} · ${formatVariantOptions(selectedVariant)}` : productName)} loading="eager" decoding="async" onError={event => { const fallback = getStoragePreviewFallback(primaryImageUrl); if (fallback && event.currentTarget.src !== fallback) event.currentTarget.src = fallback; else { setPrimaryImageFailed(true); setZoomPoint(null); } }} className="h-full w-full object-contain" /> : <AssetVisual categoryId={product.categoryId} title={productName} fileSize={product.fileSize} />}
                {zoomPoint && <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden bg-white">
                  <img alt="" src={getPublicImageUrl(primaryImageUrl)} className="h-full w-full object-contain"
                    style={{ transform: "scale(4)", transformOrigin: zoomPoint.x + "% " + zoomPoint.y + "%" }}
                    onError={e=>{const fallback=getStoragePreviewFallback(primaryImageUrl); if(fallback && e.currentTarget.src!==fallback)e.currentTarget.src=fallback;else setZoomPoint(null);}} />
                </span>}
                {galleryImages.length > 1 && <span className="absolute bottom-3 left-3 rounded-full bg-slate-950/75 px-3 py-1 text-xs font-semibold text-white" aria-live="polite">{galleryIndex + 1}/{galleryImages.length}</span>}
                {galleryImages.length > 1 && <><button type="button" aria-label={lang === "vi" ? "Ảnh trước" : "Previous photo"} onClick={event => { event.stopPropagation(); setGalleryIndex((galleryIndex + galleryImages.length - 1) % galleryImages.length); setPrimaryImageFailed(false); setZoomPoint(null); }} className="absolute left-0 top-1/2 z-10 grid h-10 w-9 -translate-y-1/2 place-items-center bg-slate-900/45 text-white hover:bg-slate-900/75"><ChevronLeft className="h-5 w-5" /></button><button type="button" aria-label={lang === "vi" ? "Ảnh tiếp theo" : "Next photo"} onClick={event => { event.stopPropagation(); setGalleryIndex((galleryIndex + 1) % galleryImages.length); setPrimaryImageFailed(false); setZoomPoint(null); }} className="absolute right-0 top-1/2 z-10 grid h-10 w-9 -translate-y-1/2 place-items-center bg-slate-900/45 text-white hover:bg-slate-900/75"><ChevronRight className="h-5 w-5" /></button></>}
                <button type="button" className="photo-zoom" disabled={!primaryImageUrl || primaryImageFailed}
                  aria-label={lang==="vi"?"Phóng to ảnh":"Zoom photo"}><ZoomIn className="h-3 w-3" />{zoomPoint ? (lang === 'vi' ? 'Phóng to 4×' : '4× zoom') : (lang === 'vi' ? 'Chạm để phóng to' : 'Tap to zoom')}</button>
              </div>
            </div>
                {galleryImages.length > 1 && <div className="thumb-wrap"><div ref={thumbnails} className="photo-thumbs" aria-label={lang === 'vi' ? 'Thư viện ảnh sản phẩm' : 'Product image gallery'}>{galleryImages.map((image, index) => <button key={`${image}-${index}`} type="button" onClick={event => { showProductPhoto(event.currentTarget); setGalleryPicked(true); setGalleryIndex(index); setPrimaryImageFailed(false); }} aria-pressed={galleryIndex === index} aria-label={lang === 'vi' ? `Xem ảnh ${index + 1}` : `View image ${index + 1}`} className={`h-14 w-14 shrink-0 snap-start overflow-hidden rounded-sm border-2 bg-white transition sm:h-20 sm:w-20 ${galleryIndex === index ? "border-[#0875e1] ring-2 ring-sky-100" : "border-slate-200 hover:border-sky-300"}`}><CatalogImage size={160} fetchPriority="low" src={image} alt={fontPage?.alts[index] ?? (lang === 'vi' ? `Ảnh sản phẩm ${index + 1}` : `Product image ${index + 1}`)} loading="lazy" decoding="async" onError={event => { const fallback = getStoragePreviewFallback(image); if (fallback && event.currentTarget.src !== fallback) event.currentTarget.src = fallback; else event.currentTarget.style.opacity = "0.35"; }} className="h-full w-full object-contain p-0.5" /></button>)}</div></div>}
            <Dialog open={mobileZoomOpen} onOpenChange={setMobileZoomOpen}><DialogContent className="max-w-[calc(100vw-2rem)] border-slate-200 bg-white p-3 sm:max-w-4xl"><DialogHeader><DialogTitle>{productName}</DialogTitle><DialogDescription>{product.type === "digital" ? (lang === 'vi' ? 'Lightbox preview có watermark DHL Stores' : 'Watermarked DHL Stores preview lightbox') : (lang === 'vi' ? 'Ảnh phóng to của sản phẩm' : 'Zoomed product image')}</DialogDescription></DialogHeader><div className="relative flex min-h-[18rem] items-center justify-center overflow-hidden rounded-xl bg-slate-50 p-2 sm:min-h-[30rem]"><span className="pointer-events-none absolute left-3 top-3 z-10 rounded-full bg-slate-950/75 px-2.5 py-1 text-[10px] font-black text-white">{product.type === "digital" ? (lang === 'vi' ? 'Preview có watermark' : 'Watermarked preview') : (lang === 'vi' ? 'Ảnh sản phẩm' : 'Product image')}</span>{primaryImageUrl && !primaryImageFailed ? <img data-watermarked-lightbox={product.type === "digital" ? true : undefined} src={primaryImageUrl} alt={fontPage?.alts[galleryIndex] ?? productName} className="max-h-[72vh] w-full object-contain" /> : <AssetVisual categoryId={product.categoryId} title={productName} fileSize={product.fileSize} />}{galleryImages.length > 1 && <><button type="button" aria-label={lang === 'vi' ? 'Ảnh trước' : 'Previous image'} onClick={() => { setGalleryIndex((galleryIndex - 1 + galleryImages.length) % galleryImages.length); setPrimaryImageFailed(false); }} className="absolute left-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-slate-950/75 text-white shadow-lg transition hover:bg-slate-950 active:scale-95"><ChevronLeft className="h-5 w-5" /></button><button type="button" aria-label={lang === 'vi' ? 'Ảnh tiếp theo' : 'Next image'} onClick={() => { setGalleryIndex((galleryIndex + 1) % galleryImages.length); setPrimaryImageFailed(false); }} className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-slate-950/75 text-white shadow-lg transition hover:bg-slate-950 active:scale-95"><ChevronRight className="h-5 w-5" /></button></>}</div><p className="mt-2 text-center text-[10px] font-semibold text-slate-500">{galleryImages.length > 1 ? `${galleryIndex + 1}/${galleryImages.length} · ` : ""}{product.type === "digital" ? (lang === 'vi' ? 'Ảnh xem trước có watermark; file chất lượng cao mở sau khi thanh toán.' : 'Watermarked preview; the high-quality files unlock after payment.') : (lang === 'vi' ? 'Bấm ngoài khung hoặc nút đóng để quay lại sản phẩm.' : 'Close the lightbox to return to the product.')}</p></DialogContent></Dialog>
          </div>

          <div className="product-config">
            <div className="product-heading">
              <h1>{productName}</h1>
              <div className="product-meta"><ProductSku product={product} lang={lang} /><span className="text-xs text-slate-300">|</span><a href={isHdFootballProduct ? "#hd-review-summary" : "#product-reviews"} className="inline-flex items-center gap-1 text-xs text-slate-600">{reviewItems.length>0 && <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />}{reviewItems.length ? `${reviewAverage.toFixed(1)} · ${reviewItems.length} ${lang === 'vi' ? 'đánh giá' : 'reviews'}` : (lang === 'vi' ? 'Chưa có đánh giá' : 'No reviews yet')}</a></div>

              {product.type==="physical" && <div className="product-price"><p className={`text-[1.55rem] leading-tight font-bold sm:text-[1.85rem] ${clothing ? 'text-[#ce3e1f]' : product.type === 'physical' ? 'text-[#0875e1]' : 'text-sky-600'}`}>{apparel?.quote ? (lang === "vi" ? "Liên hệ báo giá" : "Request price") : hasSellablePrice ? (product.type === "physical" && (isOrderOnly || !selectedVariant) && variants.length > 0
                ? catalogPriceLabel({ type: product.type, price: product.price, retailPriceRange: { min: hdPriceMin, max: hdPriceMax } }, lang) : formatCurrency(unitPrice)) : (lang === 'vi' ? 'Đang cập nhật giá' : 'Price being updated')}</p>{isWholesale && <Badge className="bg-amber-100 text-amber-800">{lang === "vi" ? "Giá Sỉ" : "Wholesale"}</Badge>}{isWholesale && <Badge className="bg-sky-100 text-sky-800">MOQ {minimumOrderQuantity}</Badge>}{applicableWholesaleTier && <Badge className="bg-emerald-100 text-emerald-800">Giá sỉ từ {applicableWholesaleTier.minQuantity} cái</Badge>}</div>}
            </div>


            {isPreorder && !isOrderOnly && (
              <p className="my-3 rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-950">
                {lang === "vi" ? "Hàng đặt trước. Dự kiến giao trong 7–10 ngày." : "Pre-order only. Estimated delivery in 7–10 days."}
              </p>
            )}
            {product.type === "physical" && !isHdFootballProduct && wholesaleTiers.length > 0 && <section id="wholesale-price-table" className="rounded-xl border border-amber-200 bg-amber-50/70 p-4"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-wide text-amber-900">{lang === 'vi' ? 'Bảng giá Sỉ' : 'Wholesale price table'}</p><p className="mt-1 text-[11px] leading-relaxed text-amber-800">{lang === 'vi' ? 'Giá áp dụng theo tổng số lượng các SKU được chọn bên dưới.' : 'Prices apply to the combined quantity selected across the SKUs below.'}</p></div>{applicableWholesaleTier && <Badge className="bg-amber-600 text-white">{lang === 'vi' ? `Đang áp dụng mốc ${applicableWholesaleTier.minQuantity}` : `Tier ${applicableWholesaleTier.minQuantity} applied`}</Badge>}</div><div className="mt-3 overflow-hidden rounded-lg border border-amber-200 bg-white"><table className="w-full text-left text-xs"><thead className="bg-amber-100/80 text-amber-900"><tr><th className="px-3 py-2 font-black">{lang === 'vi' ? 'Từ số lượng' : 'Minimum quantity'}</th><th className="px-3 py-2 text-right font-black">{lang === 'vi' ? 'Đơn giá' : 'Unit price'}</th></tr></thead><tbody className="divide-y divide-amber-100">{wholesaleTiers.map(tier => <tr key={tier.id} className={applicableWholesaleTier?.id === tier.id ? "bg-amber-50 font-black" : ""}><td className="px-3 py-2">{tier.minQuantity} {lang === 'vi' ? 'cái' : 'units'}</td><td className="px-3 py-2 text-right font-black text-amber-800">{formatCurrency(Number(tier.unitPrice) + Number(selectedVariant?.priceAdjustment || 0))}</td></tr>)}</tbody></table></div></section>}


            {isOrderOnly && <NamesetOrder key={product.id+lang+sortedVariants.length} base={Number(product.price)} variants={sortedVariants} vi={lang==="vi"} onPreview={browsePhoto} />}
            {!clothing && !isOrderOnly && canUseRetailPicker && variants.length > 1 && !isHdFootballProduct && <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-3 pb-2 sm:px-0"><span className="text-xs font-semibold text-slate-500">{lang === "vi" ? "Cách chọn sản phẩm" : "Selection mode"}</span><button type="button" onClick={toggleBulkSelection} className="rounded-sm border border-slate-300 px-3 py-2 text-xs font-bold text-[#0875e1] hover:border-[#0875e1]">{bulkSelection ? (lang === "vi" ? "Mua một phân loại (bỏ chọn nhiều)" : "Choose one variant (clear bulk selection)") : (lang === "vi" ? "Chọn nhiều SKU cùng lúc" : "Choose multiple SKUs")}</button></div>}
            {!isOrderOnly && variantLookupPending && <p role="status" className="px-3 text-sm text-slate-600 sm:px-0">{variantsQuery.isError ? (lang === "vi" ? "Chưa tải được phân loại. Vui lòng tải lại trang." : "Could not load options. Please refresh.") : (lang === "vi" ? "Đang tải phân loại…" : "Loading variants…")}</p>}
            {!isOrderOnly && !variantLookupPending && ((useRetailPicker && variants.length > 0) || apparel) && <section id="retail-variant-options" className="space-y-4 border-y border-slate-100 bg-white px-3 py-4 sm:px-0" aria-label={lang === "vi" ? "Chọn phân loại và số lượng" : "Choose variant and quantity"}>
              {apparel ? <ApparelPicker key={product.id} onPhotoPick={selectModel} chart={product.sizeChart} vi={lang === "vi"} choice={choice} state={apparel} onChange={selectShirt}/> :
                <RetailVariantPicker key={`${product.id}-${variants.length}`} variants={sortedVariants} selectedId={selectedVariantId} onSelect={pickRetailVariant} coverImage={product.image} lang={lang}/>}
              <RetailQuantity quantity={quantity} onChange={setRetailQuantity} disabled={apparel ? !apparel.complete : !selectedVariantId} max={remaining} lang={lang}/>
              {remaining != null && <p className="text-xs text-slate-600">{lang==="vi" ? "Còn " + remaining + " áo size " + choice.size : remaining + " left in size " + choice.size}</p>}
              {selectedVariant && <div className="grid gap-2 rounded-sm bg-slate-50 p-3 text-sm sm:grid-cols-[6.5rem_1fr]"><span className="font-semibold text-slate-600">{lang === "vi" ? "Tạm tính" : "Subtotal"}</span><span className="font-bold text-[#0875e1]">{formatCurrency(Math.max(0,directSubtotal-directDiscount),Math.max(0,directSubtotal-directDiscount)/VND_PER_USD)}{directDiscount > 0 && <span className="ml-2 text-xs text-emerald-700">{lang === "vi" ? "Đã giảm giá" : "Discount applied"}</span>}</span></div>}
            </section>}
            {product.type==="physical" && !clothing && !isOrderOnly && !variantLookupPending && variants.length === 0 && <section className="space-y-3 border-y border-slate-100 px-3 py-4 sm:px-0"><RetailQuantity quantity={quantity} onChange={setRetailQuantity} lang={lang}/>{quantity > 1 && <div className="grid gap-2 rounded-sm bg-slate-50 p-3 text-sm sm:grid-cols-[6.5rem_1fr]"><span className="font-semibold text-slate-600">{lang === "vi" ? "Tạm tính" : "Subtotal"}</span><span className="font-bold text-[#0875e1]">{formatCurrency(Math.max(0,directSubtotal-directDiscount),Math.max(0,directSubtotal-directDiscount)/VND_PER_USD)}{directDiscount > 0 && <span className="ml-2 text-xs text-emerald-700">{lang === "vi" ? "Đã giảm giá" : "Discount applied"}</span>}</span></div>}</section>}
            {bulkPhotos.size > 1 && <PhotoChoiceGrid key={product.id} vi={lang==="vi"} label={lang==="vi"?"Xem mẫu":"Preview"}
              options={Array.from(bulkPhotos.values())} selected={previewImage || undefined} onPick={browsePhoto}/>}
            {!isOrderOnly && !useRetailPicker && product.type === "physical" && variants.length > 0 && (
              <section className="space-y-4 rounded-md border border-sky-200 bg-sky-50/60 p-4">
                <div>
                  <label className="text-xs font-black uppercase tracking-wide text-emerald-800">{isHdFootballProduct ? (lang === "vi" ? "Chọn Kiểu và Kích cỡ" : "Choose style and size") : "Chọn phiên bản"}</label>
                  <p className="mt-1 text-xs text-emerald-700">{isHdFootballProduct ? (lang === "vi" ? "Chọn Không in hoặc Có in (nhãn shop), sau đó chọn size S–XXL. Giá sẽ đổi theo Kiểu." : "Choose No print or With print, then select size S–XXL. Price changes with style.") : "Thứ tự SKU được cửa hàng sắp xếp sẵn. Chọn theo thuộc tính hoặc chọn trực tiếp một dòng SKU có ảnh và số lượng cần đặt."}</p>
                </div>
                {variants.length > 1 && !isHdFootballProduct ? <><div className="relative z-10 mt-3 hidden min-h-[8.25rem] gap-2 rounded-2xl border border-sky-200 bg-white p-3 shadow-lg lg:grid sm:min-h-0 sm:grid-cols-2"><div className="col-span-full border-b border-sky-100 pb-2 text-xs"><div className="flex min-w-0 items-center justify-between gap-3"><span className="truncate font-bold text-slate-600">Đã chọn {selectedSkuTotal} sản phẩm · {selectedSkuItems.length} SKU · MOQ {minimumOrderQuantity}</span><span className="shrink-0 font-black text-[#0875e1]">{formatCurrency(selectedSkuEstimatedTotal)}</span></div>{selectedSkuWholesaleSavings > 0 && <p className="mt-1 font-black text-emerald-700">Tiết kiệm giá sỉ: {formatCurrency(selectedSkuWholesaleSavings)}</p>}{selectedSkuTotal === 0 && <p className="mt-1 font-semibold text-slate-500">Hãy tăng số lượng ít nhất một SKU để tiếp tục.</p>}</div><Button type="button" onClick={handleAddToCart} disabled={adding || selectedSkuTotal < minimumOrderQuantity} variant="outline" className="h-12 border-[#0875e1] bg-white font-black text-[#0875e1] hover:bg-sky-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-500 disabled:opacity-100"><ShoppingBag className="mr-2 h-4 w-4" />{adding ? "Đang thêm…" : `Thêm vào giỏ${selectedSkuTotal > 0 ? ` · ${selectedSkuTotal} sản phẩm` : ""}`}</Button><Button type="button" onClick={handleBuyNow} disabled={adding || !selectedVariantId || directPurchaseQuantity < minimumOrderQuantity} className="h-12 bg-gradient-to-r from-[#0875e1] via-[#0875e1] to-[#0759b8] font-black text-white shadow-[0_8px_18px_rgba(7,89,184,0.3)] ring-2 ring-sky-200 hover:from-[#0759b8] hover:to-[#06458f] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 disabled:opacity-100"><Zap className="mr-2 h-4 w-4" />{buyLabel}</Button></div></> : null}
                {singleVariantInlineSelector}
                {isHdFootballProduct && <div className="space-y-4">{optionGroups.map(group => <div key={group.name} className="space-y-2"><p className="text-xs font-black uppercase tracking-wide text-slate-700">{group.name}</p><div className="flex flex-wrap gap-2">{group.values.map(value => { const candidate = sortedVariants.find(variant => {
                      const options = new Map(getVariantOptions(variant).map(option => [normalizeOptionName(option.name), option.value]));
                      return options.get(group.name) === value && Array.from(selectedOptionValues.entries()).every(([name, current]) => name === group.name || options.get(name) === current);
                    });
                    const isSelected = selectedOptionValues.get(group.name) === value;
                    return <button key={value} type="button" aria-pressed={isSelected} disabled={!candidate} onClick={() => {
                      if (!candidate || isSelected) return;
                      setVariantQuantities({ [candidate.id]: directPurchaseQuantity || 1 });
                      setSelectedVariantId(candidate.id);
                    }} className={`min-h-11 min-w-11 rounded-xl border-2 px-3 py-2 text-sm font-black transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 ${isSelected ? "border-blue-800 bg-blue-700 text-white shadow-md" : "border-blue-600 bg-white text-blue-900 hover:bg-blue-100"} disabled:border-slate-300 disabled:text-slate-600 disabled:line-through`}>{value}</button>; })}</div></div>)}{classicQuantitySelector}{isHdFootballProduct && <div className="space-y-2" aria-label={lang === "vi" ? "Ưu tiên liên hệ đặt hàng" : "Priority order contacts"}><ShopContacts message={contactText} /><p className="text-center text-xs font-black tracking-wide text-slate-600">Hotline/Zalo/WhatsApp: <a href="tel:+84963898871" className="text-[#0068ff] hover:underline">+84 963 898 871</a><span className="ml-2 font-semibold text-slate-500">· {lang === "vi" ? "Hỗ trợ 8:00–22:00 hằng ngày" : "Support daily 8:00 AM–10:00 PM"}</span><span className={`ml-2 inline-flex items-center gap-1 font-black ${supportIsOpen ? "text-emerald-700" : "text-slate-500"}`}><span className={`h-2 w-2 rounded-full ${supportIsOpen ? "bg-emerald-500" : "bg-slate-400"}`} />{supportIsOpen ? (lang === "vi" ? "Đang hỗ trợ" : "Available now") : (lang === "vi" ? "Ngoài giờ" : "Offline hours")}</span></p></div>}{!isHdFootballProduct && skuInventoryPanel}</div>}
              </section>
            )}



            {!isOrderOnly && product.type==="digital" && euroPair.includes(product.sku ?? "") && Number(product.price)===99000 && !isInternational(fileMethod) &&
              <p className="mb-2 text-sm font-semibold text-emerald-800">{lang==="vi"
                ? "Thêm cả hai mẫu Pháp EURO 2024 sân nhà và sân khách vào giỏ để mua theo cặp với VietQR. Giá 159.000 ₫/cặp hoặc thấp hơn nếu đủ mức giảm số lượng."
                : "Add France EURO 2024 Home and Away to your cart. Pay 159,000 VND per pair with VietQR, or less if your volume discount is better."}</p>}
            {!isOrderOnly && product.type==="digital" && !!product.artCount && <ArtPicker key={product.id}
              variants={variants} count={product.artCount} vi={lang==="vi"} busy={addManyToCartMutation.isPending || !hasSellablePrice}
              onPhoto={src=>{setRetailPreview(src);setPrimaryImageFailed(false);}}
              onAdd={(ids,buy)=>addManyToCartMutation.mutate({productId:product.id,items:ids.map(variantId=>({variantId,quantity:1}))},
                {onSuccess:async()=>{if(buy){await utils.store.cart.invalidate();setLocation("/checkout");}}})} />}
            {!isOrderOnly && !product.artCount && product.type==="digital" && <FilePaymentMethods key={product.id} vi={lang==="vi"} total={directTotal} cents={directCents}
              quantity={directPurchaseQuantity} changeQuantity={setRetailQuantity} priced={hasSellablePrice}
              method={fileMethod} choose={setFileMethod} gumroad={gumroad} useShop={chosenMethod!==null} resetMethod={()=>setFileMethod(null)}
              paypal={paypalCreateOrderMutation.mode} ready={product.downloadReady}
              adding={adding} add={handleAddToCart} disabled={adding||buyNowLoading||variantLookupPending||!hasSellablePrice||directPurchaseQuantity>99}
              select={handleBuyNow}/>}
            {!isOrderOnly && product.type==="physical" && <div id="product-purchase-actions" className={`${clothing ? "sm:shadow-none sm:px-0" : ""} z-20 flex items-stretch gap-2 rounded-xl bg-white/95 p-2 pt-3 shadow-[0_-8px_18px_rgba(15,23,42,0.08)] backdrop-blur-sm sm:flex-row sm:gap-4 fixed inset-x-0 bottom-16 rounded-none border-t border-slate-200 px-3 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] sm:static sm:bottom-auto sm:rounded-xl sm:border-0 sm:p-2`}>
              {contactOnly ? <ShopContacts message={contactText} /> : <>
                {product.type === "physical" && <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("dhlstores-open-product-chat", { detail: { productName: catalogName(product, lang), productSlug: product.slug } }))} className="flex min-h-12 w-12 shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl border border-slate-200 bg-white px-1 text-[10px] font-black text-slate-700 sm:hidden"><MessageCircle className="h-4 w-4 text-cyan-600" />{lang === "vi" ? "Chat" : "Chat"}</button>}
                <Button onClick={handleAddToCart} disabled={adding || variantLookupPending || !hasSellablePrice || (product.type === "physical" && !useRetailPicker && (variants.length > 0 && selectedSkuTotal < minimumOrderQuantity))} variant="outline" className={`flex-1 font-bold py-3.5 text-sm ${clothing ? 'rounded-sm border-[#d84222] bg-[#fff4ef] text-[#c0391d] hover:bg-[#ffebe1]' : product.type === 'physical' ? 'border-[#0875e1] text-[#0875e1] hover:bg-sky-50' : 'border-sky-500 text-sky-700 hover:bg-sky-50'}`}><ShoppingBag className="w-4 h-4 mr-2" />{adding ? (lang === "vi" ? "Đang thêm…" : "Adding…") : lang==="vi"?"Thêm vào giỏ":"Add to cart"}</Button>
                <Button onClick={handleBuyNow} disabled={adding || buyNowLoading || variantLookupPending || !hasSellablePrice || (product.type === "physical" && !useRetailPicker && (requiresVariant && selectedSkuTotal < minimumOrderQuantity))} className={clothing ? "min-w-0 flex-1 whitespace-normal rounded-sm bg-[#d84222] px-2 py-3.5 text-sm font-bold text-white hover:bg-[#bf3418]" : "min-w-0 max-w-full flex-1 whitespace-normal break-words px-2 text-center font-bold leading-tight py-3.5 rounded-xl shadow-md text-sm bg-gradient-to-r from-[#0875e1] via-[#0875e1] to-[#0759b8] text-white shadow-[0_8px_20px_rgba(7,89,184,0.35)] ring-2 ring-sky-200 hover:from-[#0759b8] hover:to-[#06458f]"}>{buyNowLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Zap className="w-4 h-4 mr-2" />}{buyNowLoading ? (lang === "vi" ? "Đang mở thanh toán…" : "Opening checkout…") : buyLabel}</Button>
              </>}
            </div>}


              {!isHdFootballProduct && <div className="product-save"><Button type="button" size="sm" variant="outline" className={isFavorite ? "border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100" : "border-slate-200 text-slate-700 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"} disabled={toggleFavoriteMutation.isPending} onClick={() => { if (!isAuthenticated) { startLogin("signin",product.id); return; } toggleFavoriteMutation.mutate({ productId: product.id }); }}><Heart className={`mr-1.5 h-3.5 w-3.5 ${isFavorite ? "fill-current" : ""}`} />{isFavorite ? (lang === 'vi' ? 'Đã yêu thích' : 'Saved') : (lang === 'vi' ? 'Yêu thích' : 'Favorite')}</Button><Button type="button" size="sm" variant="outline" className="border-indigo-200 text-indigo-700 hover:bg-indigo-50" onClick={() => { const result = toggleComparedProduct(product.id); if (result.limitReached) { toast.error(lang === 'vi' ? 'Bạn chỉ có thể so sánh tối đa 4 sản phẩm.' : 'You can compare up to 4 products.'); return; } setCompareIds(getComparedProductIds()); toast.success(result.added ? (lang === 'vi' ? 'Đã thêm vào danh sách so sánh' : 'Added to comparison') : (lang === 'vi' ? 'Đã bỏ khỏi danh sách so sánh' : 'Removed from comparison')); }}><Scale className="mr-1.5 h-3.5 w-3.5" />{compareIds.includes(product.id) ? (lang === 'vi' ? 'Đã chọn so sánh' : 'Compared') : (lang === 'vi' ? 'So sánh' : 'Compare')}</Button>{compareIds.length > 0 && <Link href="/compare" className="inline-flex items-center rounded-md border border-indigo-200 bg-white px-3 py-2 text-xs font-black text-indigo-700 transition hover:bg-indigo-50">{lang === 'vi' ? 'So sánh' : 'Compare'} ({compareIds.length})</Link>}</div>}
              {product.type === "physical" && <div className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-100 bg-white text-[11px] lg:hidden"><div className="flex items-center gap-2 px-3 py-3 text-slate-700"><Truck className="h-4 w-4 shrink-0 text-emerald-600" /><span><strong>{lang === "vi" ? "Giao hàng" : "Delivery"}</strong><span className="ml-2 text-slate-500">{lang === "vi" ? "Phí ship từ 25.000đ · xử lý nhanh" : "Domestic shipping from $1.00 · fast handling"}</span></span></div><div className="flex items-center gap-2 px-3 py-3 text-slate-700"><ShieldCheck className="h-4 w-4 shrink-0 text-sky-600" /><span>{lang === "vi" ? "Kiểm tra SKU và hỗ trợ sau mua" : "SKU checks, stock visibility and after-sales support"}</span></div><a href="#product-reviews" className="flex items-center gap-2 px-3 py-3 text-slate-700"><Star className="h-4 w-4 shrink-0 fill-amber-400 text-amber-400" /><span><strong>{reviewItems.length ? reviewAverage.toFixed(1) : (lang === "vi" ? "Mới" : "New")}</strong><span className="ml-2 text-slate-500">{lang === "vi" ? `${reviewItems.length} đánh giá sản phẩm` : `${reviewItems.length} product reviews`}</span></span><ArrowLeft className="ml-auto h-4 w-4 rotate-180 text-slate-400" /></a></div>}
            {product.type === "physical" && !product.sizeChart && !isHdFootballProduct && sizeGuideRows.length > 0 && <section id="size-chart" className="rounded-xl border border-amber-200 bg-amber-50/70 p-4" aria-labelledby="size-chart-title"><details><summary className="cursor-pointer list-none"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-wide text-amber-900">{lang === "vi" ? "Bảng size áo" : "Jersey size chart"}</p><p id="size-chart-title" className="mt-1 text-[11px] leading-relaxed text-amber-800">{lang === "vi" ? "Đối chiếu chiều dài, chiều cao và cân nặng trước khi chọn SKU." : "Compare length, height and weight before choosing a SKU."}</p></div><Ruler className="h-5 w-5 shrink-0 text-amber-700" /></div></summary><div className="mt-3 overflow-hidden rounded-lg border border-amber-200 bg-white"><table className="w-full text-left text-[11px]"><thead className="bg-amber-100/70 text-amber-900"><tr><th className="px-3 py-2 font-black">{lang === "vi" ? "Size" : "Size"}</th><th className="px-3 py-2 font-black">{lang === "vi" ? "Dài áo" : "Length"}</th><th className="px-3 py-2 font-black">{lang === "vi" ? "Chiều cao" : "Height"}</th><th className="px-3 py-2 font-black">{lang === "vi" ? "Cân nặng" : "Weight"}</th></tr></thead><tbody className="divide-y divide-amber-100">{sizeGuideRows.map(row => <tr key={row.size}><td className="px-3 py-2 font-black text-slate-900">{row.size}</td><td className="px-3 py-2 text-slate-700">{row.length}</td><td className="px-3 py-2 text-slate-700">{row.height}</td><td className="px-3 py-2 text-slate-700">{row.weight}</td></tr>)}</tbody></table></div><p className="mt-2 text-[10px] font-semibold text-amber-800">{lang === "vi" ? "Nếu ở giữa hai size hoặc thích mặc rộng, nên tăng một size." : "Size up when between sizes or when you prefer a looser fit."}</p></details></section>}
            {productSpecs && !isHdFootballProduct && (
              <details className="rounded-xl border border-slate-200 p-4">
                <summary className="cursor-pointer text-sm font-semibold text-slate-800">{lang === 'vi' ? 'Thông số & định dạng' : 'Specifications & formats'}</summary>
                <p className="whitespace-pre-line text-xs text-slate-600 leading-relaxed">{productSpecs}</p>
                {product.fileSize && (
                  <p className="text-xs text-blue-600 font-bold pt-1">{lang === 'vi' ? 'Dung lượng tệp' : 'File size'}: {product.fileSize}</p>
                )}
              </details>
            )}

            {!contactOnly && isHdFootballProduct && useRetailPicker && <div className="px-3 sm:px-0"><ShopContacts message={contactText} /></div>}
            {isHdFootballProduct ? <div id="hd-review-summary" className="mt-3 flex items-center justify-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-[11px] font-bold text-amber-800" aria-label={lang === "vi" ? "Đánh giá tóm tắt" : "Review summary"}>
              {reviewItems.length>0 && <span className="tracking-[0.12em] text-amber-500">★</span>}
              <span>{reviewItems.length ? reviewAverage.toFixed(1) : (lang === "vi" ? "Mới" : "New")}</span>
              <span className="font-normal text-amber-700">· {reviewItems.length} {lang === "vi" ? "đánh giá" : "reviews"}</span>
            </div> : <div className="product-help">
              {lang === "vi" ? <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("dhlstores-open-product-chat", { detail: { productName: catalogName(product, lang), productSlug: product.slug } }))} className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-300 bg-white px-4 py-3 text-sm font-black text-cyan-800 shadow-sm transition hover:-translate-y-0.5 hover:border-cyan-500 hover:bg-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-400"><MessageCircle className="h-4 w-4" />Nhắn shop</button> : null}
              {!contactOnly && <div className="mt-2"><ShopContacts message={contactText} /></div>}
            </div>}



          </div>
        </div>
        {!useRetailPicker && skuBatchSelector && <div className="mt-6 hidden lg:block">{skuBatchSelector}</div>}
        {!isHdFootballProduct && <section id="digital-description" className={`mt-6 grid gap-4 ${product.type === 'digital' ? 'bg-white p-5 shadow-sm sm:p-8' : ''}`}>
{germanyListing && <div className="mx-auto w-full max-w-4xl space-y-7 text-sm leading-7 text-slate-700 sm:text-base">
              <p>{germanyListing.overview}</p>
              <section>
                <h2 className="mb-3 text-xl font-bold text-slate-950">{germanyListing.playersHeading}</h2>
                <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {germanyLegendsPlayers.map(([name, number]) => <li key={name} className="rounded-lg border border-slate-200 px-3 py-2">{name} <strong>{number}</strong></li>)}
                </ul>
                <p className="mt-3">{germanyListing.playersNote}</p>
              </section>
              <section>
                <h2 className="mb-2 text-xl font-bold text-slate-950">{germanyListing.formatsHeading}</h2>
                <dl className="divide-y divide-slate-200">
                  {germanyListing.formats.map(([format, text]) => <div key={format} className="grid grid-cols-[3rem_1fr] gap-2 py-2"><dt className="font-bold text-slate-950">{format}</dt><dd>{text}</dd></div>)}
                </dl>
              </section>
              <section>
                <h2 className="mb-2 text-xl font-bold text-slate-950">{germanyListing.instructionsHeading}</h2>
                <ol className="list-decimal space-y-2 pl-5">{germanyListing.steps.map(step => <li key={step}>{step}</li>)}</ol>
              </section>
              <section>
                <h2 className="mb-2 text-xl font-bold text-slate-950">{germanyListing.faqHeading}</h2>
                <dl className="space-y-3">
                  {germanyListing.faq.map(([question, answer]) => <div key={question} className="rounded-lg border border-slate-200 p-3"><dt className="font-semibold text-slate-950">{question}</dt><dd className="mt-1">{answer}</dd></div>)}
                </dl>
              </section>
            </div>}
            {!germanyListing && productDescription && <div className="order-3 lg:order-none">
              {product.type === 'physical' && <details className="mt-3 border-y border-slate-200 bg-white px-4 py-3 sm:hidden"><summary className="cursor-pointer list-none text-base font-bold text-slate-800">{lang === 'vi' ? 'Thông số & Mô tả' : 'Details & description'} <span className="float-right text-slate-400">⌄</span></summary><p className="mt-3 text-sm leading-relaxed text-slate-600">{productDescription}</p></details>}
              <section className={`${product.type === 'physical' ? 'hidden sm:block' : ''} mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 ${product.type === 'digital' ? 'border-0 bg-white p-0' : ''}`}><div className="flex items-center justify-between gap-3"><h2 className="text-xs font-black uppercase tracking-wide text-slate-800">{lang === 'vi' ? 'Mô tả sản phẩm' : 'Product description'}</h2>{!chivasPage && productDescription.length > 260 && <button type="button" onClick={() => setDescriptionExpanded(current => !current)} className="shrink-0 text-xs font-black text-sky-700 hover:text-sky-900">{descriptionExpanded ? (lang === 'vi' ? 'Thu gọn' : 'Show less') : (lang === 'vi' ? 'Xem thêm' : 'Read more')}</button>}</div>
              {chivasPage ? (
                <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-700">
                  {productDescription.split(/\n{2,}/).map((line, i) => line.length < 80
                    ? <h3 key={i} className="pt-2 text-base font-bold text-slate-900">{line}</h3>
                    : <p key={i}>{line}</p>)}
                  <h3 className="pt-3 text-base font-bold text-slate-900">{lang === "vi" ? "Câu hỏi thường gặp" : "Frequently asked questions"}</h3>
                  {chivasPage.faq.map(([question, answer]) => (
                    <details key={question} className="border-t border-slate-200 pt-3">
                      <summary className="cursor-pointer font-semibold text-slate-900">{question}</summary>
                      <p className="mt-2">{answer}</p>
                    </details>
                  ))}
                </div>
              ) : <p className={`mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm ${descriptionExpanded || product.type === 'digital' ? '' : 'line-clamp-5'}`}>{productDescription}</p>}
              </section>
            </div>}
            {!germanyListing && productSpecs && <section id="product-specs" className="hidden mt-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:block" aria-labelledby="product-specs-title"><div className="flex items-center justify-between gap-3"><h2 id="product-specs-title" className="text-xs font-black uppercase tracking-wide text-slate-800">{lang === "vi" ? "Thông số sản phẩm" : "Product specifications"}</h2><span className="rounded-full bg-sky-50 px-2 py-1 text-[10px] font-black text-sky-700">{lang === "vi" ? "VI" : "EN"}</span></div><p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-600 sm:text-sm">{productSpecs}</p></section>}
        </section>}
        {youtubeVideo && isHdFootballProduct && <section className="mt-3 rounded-xl border border-sky-200 bg-sky-50/60 p-3" aria-label={lang === "vi" ? "Video Shorts sản phẩm" : "Product Shorts video"}>
          <a href={youtubeVideo.watchUrl} target="_blank" rel="noreferrer" className="mb-2 inline-flex min-h-9 w-full items-center justify-center rounded-lg border border-sky-200 bg-white px-3 py-2 text-[11px] font-black text-sky-800 transition hover:bg-sky-100">{lang === "vi" ? "Mở video giới thiệu áo" : "Open jersey video"}</a>
          <div className="mx-auto aspect-[9/16] w-full max-w-[220px] max-h-[360px] overflow-hidden rounded-xl bg-slate-950 shadow-sm"><iframe src={youtubeVideo.embedUrl} title={`${productName} — ${lang === "vi" ? "video Shorts giới thiệu" : "product Shorts video"}`} className="h-full w-full" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /></div>
        </section>}
        {youtubeVideo && !isHdFootballProduct && <section className="mt-6 rounded-2xl border border-sky-200 bg-white p-4 shadow-sm sm:p-5" aria-labelledby="product-video-heading">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[10px] font-black uppercase tracking-[0.16em] text-sky-700">{lang === "vi" ? "Video sản phẩm" : "Product video"}</p><h2 id="product-video-heading" className="mt-1 text-xl font-black text-slate-900">{lang === "vi" ? "Xem trực tiếp trên DHL Stores" : "Watch on DHL Stores"}</h2></div><a href={youtubeVideo.watchUrl} target="_blank" rel="noreferrer" className="rounded-lg border border-sky-200 px-3 py-2 text-xs font-black text-sky-700 transition hover:bg-sky-50">{lang === "vi" ? "Mở YouTube" : "Open YouTube"}</a></div>
          <div className={`mt-4 overflow-hidden rounded-xl bg-slate-950 shadow-inner ${youtubeVideo.isShorts ? "mx-auto aspect-[9/14] w-full max-w-[320px] sm:max-h-[480px]" : "aspect-video w-full"}`}><iframe src={youtubeVideo.embedUrl} title={`${productName} — ${lang === "vi" ? "video giới thiệu" : "product video"}`} className="h-full w-full" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /></div>
        </section>}
        {!isHdFootballProduct && <section id="product-reviews" className="mt-6 rounded-md border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.16em] text-sky-700">{lang === 'vi' ? 'Đánh giá sản phẩm' : 'Product reviews'}</p>
              <h2 className="mt-1 text-xl font-black text-slate-900">{lang === 'vi' ? 'Trải nghiệm thật từ khách hàng' : 'Real customer experiences'}</h2>
            </div>
            <div className="rounded-xl bg-sky-50 px-3 py-2 text-right">
              <p className="text-lg font-black text-[#0875e1]">{reviewItems.length ? reviewAverage.toFixed(1) : '—'} <span className="text-sky-500">★</span></p>
              <p className="text-[10px] font-bold text-slate-500">{reviewItems.length} {lang === 'vi' ? 'đánh giá' : 'reviews'}</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2" aria-label="Lọc đánh giá theo số sao">
            <span className="text-xs font-black text-slate-700">{lang === 'vi' ? 'Lọc đánh giá:' : 'Filter reviews:'}</span>
            {[0, 5, 4, 3, 2, 1].map(star => <button key={star} type="button" onClick={() => setReviewFilter(star as 0 | 1 | 2 | 3 | 4 | 5)} className={`rounded-full border px-2.5 py-1 text-[10px] font-black transition ${reviewFilter === star ? "border-sky-400 bg-sky-50 text-sky-800" : "border-slate-200 bg-white text-slate-600 hover:border-sky-200"}`}>{star === 0 ? (lang === 'vi' ? "Tất cả" : "All") : `${star} ★`}</button>)}
            <span className="text-[10px] font-bold text-slate-500">{filteredReviewItems.length}/{reviewItems.length}</span>
          </div>
          {reviewItems.length === 0 ? <div className="mt-4 rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500">{lang === 'vi' ? 'Chưa có đánh giá. Hãy là người đầu tiên chia sẻ trải nghiệm sau khi mua hàng.' : 'No reviews yet. Be the first to share your experience after purchase.'}</div> : filteredReviewItems.length === 0 ? <div className="mt-4 rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500">{lang === 'vi' ? 'Chưa có đánh giá phù hợp với bộ lọc hiện tại.' : 'No reviews match the current filter.'}</div> : <div className="mt-4 space-y-3">
            {filteredReviewItems.map(review => <article key={review.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-3"><p className="text-sm font-black text-slate-800">{review.displayName}</p><div className="flex items-center gap-0.5 text-sky-500">{Array.from({ length: 5 }).map((_, index) => <Star key={index} className={`h-3.5 w-3.5 ${index < review.rating ? 'fill-current' : ''}`} />)}</div></div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{review.body}</p>
              {review.imageUrl && <a href={review.imageUrl} target="_blank" rel="noreferrer" className="mt-3 block w-fit"><img src={review.imageUrl} alt="Ảnh đính kèm trong đánh giá" loading="lazy" className="h-24 w-24 rounded-lg border border-slate-200 object-cover transition hover:opacity-90" /></a>}
            </article>)}
          </div>}
          <form className="mt-5 border-t border-slate-100 pt-5" onSubmit={event => { event.preventDefault(); if (!isAuthenticated) { startLogin(); return; } submitReviewMutation.mutate({ productId: product.id, rating: reviewRating, body: reviewBody, image: reviewImage || undefined }); }}>
            <div className="flex flex-wrap items-center gap-2"><span className="text-xs font-black text-slate-700">{lang === 'vi' ? 'Chấm điểm:' : 'Your rating:'}</span>{Array.from({ length: 5 }).map((_, index) => <button key={index} type="button" aria-label={`Chấm ${index + 1} sao`} onClick={() => setReviewRating(index + 1)} className="text-sky-500 transition-transform hover:scale-110"><Star className={`h-5 w-5 ${index < reviewRating ? 'fill-current' : ''}`} /></button>)}</div>
            <textarea value={reviewBody} onChange={event => setReviewBody(event.target.value)} className="mt-3 min-h-24 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100" placeholder={isAuthenticated ? (lang === 'vi' ? 'Chia sẻ trải nghiệm thật của bạn (tối thiểu 10 ký tự)…' : 'Share your experience (at least 10 characters)…') : (lang === 'vi' ? 'Đăng nhập để gửi đánh giá sau khi mua hàng…' : 'Sign in to leave a review after purchase…')} disabled={!isAuthenticated} />
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-black text-slate-700 hover:border-sky-300"><span>{lang === 'vi' ? 'Đính kèm ảnh' : 'Attach image'}</span><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" disabled={!isAuthenticated || submitReviewMutation.isPending} onChange={event => { const file = event.target.files?.[0]; event.target.value = ""; if (!file) return; if (file.size > 5 * 1024 * 1024) { toast.error(lang === 'vi' ? "Ảnh đánh giá tối đa 5 MB" : "Review images must be 5 MB or less"); return; } if (!(file.type === "image/jpeg" || file.type === "image/png" || file.type === "image/webp" || file.type === "image/gif")) { toast.error(lang === 'vi' ? "Chỉ nhận ảnh JPG, PNG, WebP hoặc GIF" : "Only JPG, PNG, WebP or GIF images are accepted"); return; } void compressReviewImage(file).then(compressed => { setReviewImage(compressed); toast.success(lang === 'vi' ? 'Ảnh đã được nén để tải nhanh hơn.' : 'Image compressed for faster loading.'); }).catch(error => toast.error(error instanceof Error ? error.message : (lang === 'vi' ? 'Không thể nén ảnh' : 'Could not compress image'))); }} /></label>
              {reviewImage && <div className="flex items-center gap-2"><img src={`data:${reviewImage.mimeType};base64,${reviewImage.base64}`} alt="Ảnh sẽ đính kèm" className="h-12 w-12 rounded-md border border-sky-200 object-cover" /><button type="button" onClick={() => setReviewImage(null)} className="text-[10px] font-black text-rose-700 hover:underline">{lang === 'vi' ? 'Bỏ ảnh' : 'Remove image'}</button></div>}
            </div>
            <Button type="submit" disabled={submitReviewMutation.isPending || !reviewBody.trim()} className="mt-3 bg-[#0875e1] font-black text-white hover:bg-[#0759b8]">{isAuthenticated ? (submitReviewMutation.isPending ? (lang === 'vi' ? 'ĐANG GỬI…' : 'SENDING…') : (lang === 'vi' ? 'GỬI ĐÁNH GIÁ' : 'SUBMIT REVIEW')) : (lang === 'vi' ? 'ĐĂNG NHẬP ĐỂ ĐÁNH GIÁ' : 'SIGN IN TO REVIEW')}</Button>
          </form>
        </section>}
        {!isHdFootballProduct && recommendedProducts.length > 0 && <section id="related-products" className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" aria-label={lang === 'vi' ? 'Sản phẩm liên quan' : 'Related products'}><div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-black uppercase tracking-[0.16em] text-blue-700">{lang === 'vi' ? 'Có thể bạn cũng thích' : 'You may also like'}</p><h2 className="mt-1 text-xl font-black text-slate-900">{lang === 'vi' ? 'Sản phẩm liên quan' : 'Related products'}</h2><p className="mt-1 text-xs text-slate-500">{lang === 'vi' ? 'Các sản phẩm cùng loại hoặc phù hợp với lựa chọn hiện tại.' : 'Products in the same category or a good fit for your selection.'}</p></div><Sparkles className="h-5 w-5 text-blue-600" /></div><div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">{recommendedProducts.map(related => <ProductCard key={`related-${related.id}`} product={related} lang={lang} />)}</div></section>}
      </div>
      {paypalCaptureOrderMutation.isPending && <div role="status" className="fixed inset-x-3 top-20 z-50 mx-auto max-w-md rounded-xl bg-slate-950 p-4 text-center text-white">{lang==="vi"?"Đang xác nhận PayPal…":"Confirming PayPal payment…"}</div>}
      {hoveredPreview && hoveredVariant?.image && <div className="pointer-events-none fixed z-[90] hidden w-44 rounded-xl border border-slate-200 bg-white p-2 shadow-2xl md:block" style={{ left: hoveredPreview.x, top: hoveredPreview.y }}><CatalogImage size={480} instantPreview loading="eager" src={hoveredVariant.image} alt={formatVariantOptions(hoveredVariant)} className="aspect-square w-full rounded-lg object-contain" /><p className="mt-1.5 truncate px-0.5 text-[10px] font-bold text-slate-700">{formatVariantOptions(hoveredVariant)}</p></div>}
      <Dialog open={previewVariantId !== null} onOpenChange={open => { if (!open) setPreviewVariantId(null); }}><DialogContent className="max-w-sm border-slate-200 bg-white"><DialogHeader><DialogTitle className="text-left text-base font-black text-slate-900">Ảnh SKU</DialogTitle><DialogDescription className="text-left text-xs text-slate-500">{previewVariant ? formatVariantOptions(previewVariant) : ""}</DialogDescription></DialogHeader>{previewVariant?.image && <CatalogImage size={960} instantPreview loading="eager" src={previewVariant.image} alt={formatVariantOptions(previewVariant)} className="aspect-square w-full rounded-xl border border-slate-200 bg-slate-50 object-contain" />}</DialogContent></Dialog>
      <Dialog open={paymentDialogOpen} onOpenChange={open => {
        if(!open && (quickCheckoutMutation.isPending||paypalCreateOrderMutation.isPending))return;
        if (!open && inlinePayment && inlinePayment.paymentStatus !== "paid" && inlinePaymentStatus.data?.paymentStatus !== "paid") cancelInlineOrder.mutate({ orderId: inlinePayment.orderId });
        setPaymentDialogOpen(open);
        if (!open) setInlinePayment(null);
      }}>
        <DialogContent onOpenAutoFocus={event=>{
          if(product.type!=="digital") return;
          const title=(event.currentTarget as HTMLElement)?.querySelector<HTMLElement>("[data-file-title]");
          if(title){event.preventDefault();title.focus();}
        }} className={product.type==="digital"
          ? "max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-[calc(100%-1.5rem)] gap-4 overflow-y-auto rounded-2xl border-0 bg-white p-5 text-slate-950 sm:max-w-[460px] sm:p-6"
          : "max-h-[92dvh] max-w-4xl overflow-y-auto border-slate-200 bg-white"}>
          <DialogHeader>
            <DialogTitle data-file-title="" tabIndex={-1} className="pr-6 text-left text-lg font-bold text-slate-900 outline-none">
              {filePaid?(lang==="vi"?"File đã mua":"Your download"):payWithPayPal && selectedCard?selectedCard+(lang==="vi"?" qua PayPal":" via PayPal"):payWithPayPal?"PayPal":(lang==="vi"?"Chuyển khoản VietQR":"VietQR bank transfer")}
            </DialogTitle>
            <DialogDescription className={product.type==="digital" && !inlinePayment?"sr-only":"text-left text-sm text-slate-600"}>
              {inlinePayment?inlinePayment.orderCode:lang==="vi"?"Kiểm tra sản phẩm, số lượng và tổng tiền trước khi xác nhận.":"Check the item, quantity and total before confirming."}
            </DialogDescription>
          </DialogHeader>
          {product.type==="physical" && !inlinePayment && <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <CatalogImage size={160} src={selectedVariant?.image||product.image} alt="" className="size-14 rounded-lg object-cover"/>
            <div className="min-w-0 flex-1"><p className="line-clamp-2 text-sm font-bold">{productName}</p><small>× {directPurchaseQuantity}</small></div>
            <button type="button" className="shrink-0 text-sm font-bold text-blue-800 underline" onClick={()=>setPaymentDialogOpen(false)}>{lang==="vi"?"Đổi mẫu":"Change"}</button>
          </div>}
          {lang==="en" && product.type==="physical" && !inlinePayment && <p className="text-sm">Vietnam delivery only at checkout. For international shipping, request a quote below.</p>}
          {product.type==="physical" && <ShopContacts message={contactText} />}
          {!inlinePayment ? <div className="space-y-4">
            {product.type==="digital" ? <FileReview vi={lang==="vi"} name={productName}
              image={getPublicImageUrl(product.image)} method={fileMethod} quantity={directPurchaseQuantity}
              changeQuantity={setRetailQuantity} disabled={quickCheckoutMutation.isPending||paypalCreateOrderMutation.isPending}
              total={directTotal} cents={directCents} discount={directDiscount}
              email={inlineShipping.email} emailError={emailError} changeEmail={email=>{
                setEmailError(email.trim() && email.trim()!==user?.email && !isValidGmail(email)
                  ? (lang==="vi"?"Nhập địa chỉ Gmail hợp lệ hoặc để trống.":"Enter a valid Gmail address or leave this blank.") : "");
                setInlineShipping(current=>({...current,email}));
              }}/> : <>
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4"><label className="text-xs font-black uppercase tracking-wide text-amber-900">{isAuthenticated ? (lang==="vi"?"Email xác nhận (tùy chọn)":"Confirmation email (optional)") : (lang === "vi" ? "Email nhận xác nhận thanh toán" : "Email for payment confirmation")}<input required={product.type === "physical" && !isAuthenticated} type="email" value={inlineShipping.email} onChange={event => { const nextEmail = event.target.value; setEmailError(""); setInlineShipping(current => ({ ...current, email: nextEmail })); }} className={`mt-2 h-11 w-full rounded-lg bg-white px-3 text-sm font-normal outline-none transition-colors focus:ring-2 focus:ring-amber-300 ${emailError ? "border-2 border-rose-500" : "border border-amber-200"}`} placeholder="tenban@gmail.com" />{emailError && <span role="alert" className="mt-2 block rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold leading-relaxed text-rose-700">{emailError}</span>}<span className="mt-1 block text-[11px] font-normal text-amber-800">{(lang === "vi" ? "Chỉ gửi sau khi thanh toán thành công." : "Sent only after payment succeeds.")}</span></label></div>

            {product.type === "physical" && <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
              <div className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 text-emerald-700" /><div><p className="text-xs font-black uppercase tracking-wide text-emerald-800">{lang === "vi" ? "Địa chỉ nhận hàng" : "Shipping address"}</p><p className="mt-1 text-[11px] text-emerald-700">{lang === "vi" ? "Bạn vẫn ở nguyên trang sản phẩm khi tạo QR." : "You can stay on this product page while creating the QR."}</p></div></div>
              {savedAddresses.length > 0 && <div className="flex flex-wrap gap-2">{savedAddresses.map(address => <button key={address.id} type="button" onClick={() => setInlineShipping(current => ({ ...current, name: address.recipientName, phone: address.phone, address: address.address }))} className={`rounded-lg border px-3 py-2 text-left text-[11px] font-bold ${inlineShipping.address === address.address ? "border-emerald-500 bg-white text-emerald-800" : "border-emerald-100 bg-white text-slate-600"}`}>{address.recipientName} · {address.phone}</button>)}</div>}
              <input value={inlineShipping.name} onChange={event => setInlineShipping(current => ({ ...current, name: event.target.value }))} className="h-10 w-full rounded-lg border border-emerald-200 bg-white px-3 text-sm" placeholder={lang === "vi" ? "Họ tên người nhận" : "Recipient name"} />
              <input value={inlineShipping.phone} onChange={event => setInlineShipping(current => ({ ...current, phone: event.target.value }))} className="h-10 w-full rounded-lg border border-emerald-200 bg-white px-3 text-sm" placeholder={lang === "vi" ? "Số điện thoại" : "Phone number"} inputMode="tel" />
              <div className="grid gap-2 sm:grid-cols-2"><select value={inlineProvince} onChange={event => { const value = event.target.value; setInlineProvince(value); setInlineWard(""); updateInlineAddress(value, "", inlineDetailAddress); }} className="h-10 w-full rounded-lg border border-emerald-200 bg-white px-3 text-sm"><option value="">{lang === "vi" ? "Chọn tỉnh/thành phố mới" : "Select province/city"}</option>{adminProvinces.map(item => <option key={item.tentinhmoi} value={item.tentinhmoi}>{item.tentinhmoi}</option>)}</select><select value={inlineWard} onChange={event => { const value = event.target.value; setInlineWard(value); updateInlineAddress(inlineProvince, value, inlineDetailAddress); }} disabled={!inlineProvince} className="h-10 w-full rounded-lg border border-emerald-200 bg-white px-3 text-sm disabled:cursor-not-allowed disabled:bg-slate-50"><option value="">{lang === "vi" ? "Chọn xã/phường mới" : "Select ward"}</option>{adminWards.map(item => <option key={item.maphuongxa} value={item.tenphuongxa}>{item.tenphuongxa}</option>)}</select></div>
              <textarea value={inlineDetailAddress} onChange={event => { const value = event.target.value; setInlineDetailAddress(value); updateInlineAddress(inlineProvince, inlineWard, value); }} className="min-h-20 w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-sm" placeholder="Số nhà, tên đường, thôn/tổ…" />
              <p className="text-xs text-slate-600">{lang==="vi"?"Giao hàng SPX tự tính":"SPX domestic shipping"} · {shippingWeightGrams.toLocaleString("vi-VN")} g</p>
            </div>}
            <div className="space-y-2 rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm">
              <h3 className="font-bold text-sky-900">{lang==="vi"?"Rà soát đơn hàng":"Review your order"}</h3>
              {selectedVariant && <p className="font-bold">{formatVariantOptions(selectedVariant)}</p>}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>{lang==="vi"?"Số lượng":"Quantity"}</span>
                <div className="flex items-center gap-3">
                  {([-1,1] as const).map(delta=><span key={delta} className="flex items-center gap-3">
                    {delta===1 && <strong>{directPurchaseQuantity}</strong>}
                    <button type="button" className="size-10 rounded-lg border bg-white font-bold disabled:opacity-40"
                      aria-label={delta===1?"Tăng số lượng":"Giảm số lượng"}
                      disabled={quickCheckoutMutation.isPending || paypalCreateOrderMutation.isPending || (delta<0 ? directPurchaseQuantity<=minimumOrderQuantity : directPurchaseQuantity>=99)}
                      onClick={()=>{
                        const next=Math.min(99,Math.max(minimumOrderQuantity,directPurchaseQuantity+delta));
                        if (product.type==="physical" && selectedVariantId) updateVariantQuantity(selectedVariantId,next);
                        else setQuantity(next);
                      }}>{delta>0?"+":"−"}</button>
                  </span>)}
                </div>
              </div>
                <div className="flex justify-between"><span>{lang==="vi"?"Tạm tính":"Subtotal"}</span><span>{vnd(directSubtotal)}</span></div>
                <div className="flex justify-between"><span>{lang==="vi"?"Giảm tự động":"Discount"}</span><span>−{vnd(directDiscount)}</span></div>
                {product.type==="physical"&&<div className="flex justify-between"><span>{lang==="vi"?"Phí giao hàng":"Delivery"}</span><span>{vnd(estimatedSpxFee)}</span></div>}
              <div className="flex justify-between"><span>{lang==="vi"?"Thuế và phí thu thêm":"Extra tax and fees"}</span><span>{vnd(0)}</span></div>
              <DeliveryTerms vi={lang==="vi"} physical={product.type==="physical"} digital={false}/>
              <p className="font-bold" aria-live="polite">{lang==="vi"?"Tổng thanh toán":"Total"} · {vnd(directTotal)}</p>
              <p>{lang==="vi"?"QR chuyển khoản, cửa hàng xác nhận":"Bank transfer confirmed by the store"}</p>
            </div>
            </>}
            <Consent compact={product.type==="digital"} vi={lang==="vi"} checked={acceptedOrder} onChange={setAcceptedOrder} disabled={quickCheckoutMutation.isPending||paypalCreateOrderMutation.isPending||wholesaleTiersQuery.isLoading}/>
            {payWithPayPal && !internationalReady &&
              <p role="status" className="text-sm text-slate-600">{lang==="vi"?"Chưa thể dùng PayPal. Hãy quay lại chọn phương thức khác.":"PayPal unavailable. Go back and choose another method."}</p>}
            {payWithPayPal && internationalReady && <DigitalPayPal card={selectedCard} vi={lang==="vi"} mode={paypalCreateOrderMutation.mode}
              cents={directCents} pending={paypalCreateOrderMutation.isPending} accepted={acceptedOrder}
              disabled={!product.downloadReady||!hasSellablePrice||quickCheckoutMutation.isPending||!!emailError||wholesaleTiersQuery.isLoading}
              onPay={(channel,preferCard)=>paypalCreateOrderMutation.mutate({
                acceptedTerms:true,source:{kind:"single",productId:product.id,quantity:directPurchaseQuantity},
                email:inlineShipping.email.trim()||undefined,channel,preferCard,reviewedCents:directCents,
              })}/>}
            {!payWithPayPal && <Button onClick={createInlinePayment} disabled={(product.type==="digital"&&(!product.downloadReady||!hasSellablePrice))||!acceptedOrder || !!emailError || directPurchaseQuantity>99 || wholesaleTiersQuery.isLoading || quickCheckoutMutation.isPending || paypalCreateOrderMutation.isPending || directPurchaseQuantity < minimumOrderQuantity} className="min-h-12 w-full bg-blue-700 font-bold text-white hover:bg-blue-800">
                {quickCheckoutMutation.isPending ? (lang==="vi"?"Đang xử lý…":"Processing…") :
                  <><QrCode className="mr-2 size-4"/>{lang==="vi"?"Hiện QR thanh toán":"Show payment QR"}</>}
              </Button>}
          </div> : (inlinePayment.paymentStatus === "paid" || inlinePaymentStatus.data?.paymentStatus === "paid") ? <div className="space-y-4 py-4 text-center"><CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" /><p className="font-black text-slate-900">{lang==="en"?"Payment confirmed":inlinePayment.hasPhysicalItems ? "Thanh toán đã được chủ cửa hàng xác nhận." : "Thanh toán đã được hệ thống xác nhận thành công."}</p>{inlinePayment.hasPhysicalItems ? <p className="text-sm text-slate-600">{inlinePayment.hasPreorderItems
              ? (lang === "vi" ? "Dự kiến giao hàng đặt trước trong 7–10 ngày." : "Estimated delivery for pre-orders is 7–10 days.")
              : (lang === "vi" ? "Đơn hàng đang được xử lý." : "Your order is being processed.")}</p> : <PaidFiles vi={lang==="vi"} signedIn={isAuthenticated} files={inlineDownloads.data} loading={inlineDownloads.isLoading} retry={()=>void inlineDownloads.refetch()}/>}</div> : inlinePaymentExpired ? <div className="space-y-3 py-4 text-center"><QrCode className="mx-auto h-12 w-12 text-rose-500" /><p className="font-black text-slate-900">Mã QR đã hết hạn sau 10 phút.</p><Button onClick={() => { setInlinePayment(null); setInlinePaymentExpired(false); }} className="bg-sky-500 font-black text-slate-950">Tạo QR mới</Button></div> : !inlinePayment.hasPhysicalItems ?
            <>
              <FileTransfer vi={lang==="vi"} amount={inlinePayment.totalAmount} url={inlinePayment.qrUrl}/>
              <details className="text-sm"><summary className="cursor-pointer text-slate-600">{lang==="vi"?"Cần hỗ trợ thanh toán?":"Need payment help?"}</summary>
                <ShopContacts message={contactText}/>
              </details>
            </> :
            <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_360px] sm:items-center"><div className="space-y-3"><div><p className="text-[10px] font-black uppercase tracking-wide text-slate-500">Số tiền cần chuyển</p><p className="mt-1 text-2xl font-black text-slate-900">{vnd(inlinePayment.totalAmount)}</p></div><div className="rounded-xl border border-cyan-200 bg-cyan-50 p-3 text-xs leading-relaxed text-cyan-900"><p className="font-black">Không cần nội dung chuyển khoản.</p><p className="mt-1">Sau khi bạn chuyển tiền, cửa hàng sẽ kiểm tra giao dịch và xác nhận đơn trực tiếp.</p></div><p className="text-[11px] text-slate-500">QR giữ chỗ trong 10 phút. Đơn: <span className="font-black text-slate-700">{inlinePayment.orderCode}</span></p></div><div className="mx-auto w-full max-w-[360px] rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center">{inlinePayment.qrUrl ? <img src={inlinePayment.qrUrl} alt="Mã QR thanh toán DHL Stores" className="w-full rounded-xl bg-white" /> : <QrCode className="mx-auto h-16 w-16 text-slate-400" />}<p className="mt-2 text-xs font-bold text-slate-500">Quét bằng ứng dụng ngân hàng</p></div></div>}
        </DialogContent>
      </Dialog>
      {cartFly && <CatalogImage size={160} loading="eager" src={cartFly.image} alt="" aria-hidden="true" className="pointer-events-none fixed z-[100] h-16 w-16 rounded-xl border-2 border-sky-400 bg-white object-cover shadow-2xl transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]" style={{ left: cartFly.startX - 32, top: cartFly.startY - 32, transform: cartFly.active ? `translate(${cartFly.endX - cartFly.startX}px, ${cartFly.endY - cartFly.startY}px) scale(0.22) rotate(12deg)` : "translate(0, 0) scale(1)", opacity: cartFly.active ? 0.25 : 1 }} />}
    </StoreLayout>
  );
}
