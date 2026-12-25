import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FilePaymentMethods, FileReview, FileTransfer } from "../client/src/components/FilePaymentMethods";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("public SKU inventory presentation", () => {
  it("shows the lowest wholesale tier price in physical product previews", () => {
    const homeSource = readFileSync(new URL("../client/src/pages/Home.tsx", import.meta.url), "utf8");
    const catalogSource = readFileSync(new URL("../client/src/pages/Products.tsx", import.meta.url), "utf8");

    expect(homeSource).toContain("productWholesaleTiersForProducts");
    expect(homeSource).toContain("lowestWholesalePriceByProduct");
    expect(homeSource).toContain("previewPrice(product)");
    expect(catalogSource).toContain("productWholesaleTiersForProducts");
    expect(catalogSource).toContain("previewPrice(p)");
    expect(catalogSource).toContain("previewPrice(quickViewProduct)");
    expect(homeSource).toContain("Giá sỉ từ");
    expect(catalogSource).not.toContain("Giá sỉ từ");
    expect(homeSource).toContain("hasWholesalePreviewPrice");
    expect(catalogSource).toContain("hasWholesalePreviewPrice");
    expect(homeSource).toContain("aria-hidden=\"true\"");
    expect(catalogSource).not.toContain("Wholesale from");
    expect(homeSource).toContain("h-3 w-3 animate-[pulse_1.8s_ease-in-out_infinite]");
    expect(catalogSource).not.toContain("h-3 w-3 animate-[pulse_1.8s_ease-in-out_infinite]");
  });

  it("puts newest products first within both physical and digital tabs", () => {
    const homeSource = readFileSync(new URL("../client/src/pages/Home.tsx", import.meta.url), "utf8");
    const catalogSource = readFileSync(new URL("../client/src/pages/Products.tsx", import.meta.url), "utf8");

    expect(homeSource).toContain("const newestFirst");
    expect(homeSource).toContain(".sort(newestFirst)");
    expect(catalogSource).toContain("const newestFirst");
    expect(catalogSource).toContain("products = [...products].sort(newestFirst)");
    expect(homeSource).toContain("b.id - a.id");
    expect(catalogSource).toContain("b.id - a.id");
  });


  it("keeps variant identity and actions in readable marketplace regions", () => {
    const source = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");

    expect(source).toContain("Thông tin phiên bản / SKU");
    expect(source).toContain("Khả dụng & thao tác");
    expect(source).toContain('min-w-0 flex w-full flex-col items-stretch justify-end gap-1');
  });

  it("uses a simple style-then-size purchase flow for HD football kits", () => {
    const source = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");

    expect(source).toContain("const isHdFootballProduct");
    expect(source).toContain("Choose style and size");
    expect(source).toContain("Chọn Không in hoặc Có in (nhãn shop)");
    expect(source).toContain("const hdPriceMin");
    expect(source).toContain("const hdPriceMax");
    expect(source).toContain("variants.length > 1 && !isHdFootballProduct");
    expect(source).toContain("{!isHdFootballProduct && skuInventoryPanel}");
    expect(source).toContain('Priority order contacts');
  });

  it("makes fan retro products contact-first and removes cart actions", () => {
    const productSource = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");
    const layoutSource = readFileSync(new URL("../client/src/components/StoreLayout.tsx", import.meta.url), "utf8");

    expect(productSource).toContain("<StoreLayout hideCart={isFanRetroProduct}>");
    expect(productSource).toContain("<ShopContacts message={contactText}");
    expect(productSource).toContain('href="tel:+84963898871"');
    expect(productSource).toContain("Hotline/Zalo/WhatsApp: ");
    expect(productSource).toContain("isFanRetroProduct ? <ShopContacts");
    expect(layoutSource).toContain("hideCart = false");
    expect(layoutSource).toContain("{!hideCart && isAuthenticated && <div className=\"group/floating-cart");
    expect(layoutSource).toContain("{!hideCart && <div className=\"group/cart relative\">");
  });

  it("adds product-aware Zalo messaging, mobile click-to-call, and support hours", () => {
    const productSource = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");
    const layoutSource = readFileSync(new URL("../client/src/components/StoreLayout.tsx", import.meta.url), "utf8");

    expect(productSource).toContain("const contactText = [orderMessage");
    expect(productSource).toContain("Xin chào shop, tôi quan tâm đến ${productName}");
    expect(productSource).toContain("<ShopContacts message={contactText}");
    expect(productSource).toContain("Hỗ trợ 8:00–22:00 hằng ngày");
    expect(layoutSource).toContain('href="tel:+84963898871"');
    expect(layoutSource).toContain("Gọi ngay");
    expect(layoutSource).toContain("md:hidden");
    expect(layoutSource).toContain("PhoneCall");
  });

  it("includes selected size/color in Zalo messages and shows realtime support status", () => {
    const productSource = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");
    const layoutSource = readFileSync(new URL("../client/src/components/StoreLayout.tsx", import.meta.url), "utf8");

    expect(productSource).toContain("const selectedProductOptions = selectedVariant ? formatVariantOptions(selectedVariant)");
    expect(productSource).toContain("selectedVariant && !isOrderOnly ? selectedProductOptions");
    expect(productSource).toContain("const supportIsOpen = supportNow.getHours() >= 8 && supportNow.getHours() < 22;");
    expect(productSource).toContain("Đang hỗ trợ");
    expect(productSource).toContain("Ngoài giờ");
    expect(layoutSource).toContain("motion-safe:animate-[pulse_2.4s_ease-in-out_infinite]");
  });

  it("opens a hover preview from the whole SKU row when that SKU has an image", () => {
    const source = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");

    expect(source).toContain('data-sku-preview-variant={variant.image ? variant.id : undefined}');
    expect(source).toContain('querySelectorAll<HTMLButtonElement>("[data-sku-preview-variant]")');
    expect(source).toContain('const variantId = Number(row.dataset.skuPreviewVariant)');
    expect(source).toContain('h-11 w-11 overflow-hidden');
    expect(source).toContain('id="sku-inventory-panel"');
    expect(source).toContain('bất kỳ vùng nào của SKU có ảnh');
    expect(source).toContain('Tất cả SKU đều sẵn sàng để đặt hàng.');
  });

  it("keeps SKU inventory in the purchase flow without narrowing either panel", () => {
    const source = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");

    expect(source).toContain('className="space-y-4">{optionGroups.map');
    expect(source).toContain('{!isHdFootballProduct && skuInventoryPanel}');
    expect(source).toContain('id="product-purchase-actions"');
    expect(source).not.toContain('purchaseModes.after(purchaseActions)');
    expect(source).not.toContain('purchaseActions.after(panel)');
    expect(source).not.toContain('panel.before(purchaseActions)');
    expect(source.indexOf('id="sku-inventory-panel"')).toBeLessThan(source.indexOf('id="product-purchase-actions"'));
    expect(source.indexOf('id="product-purchase-actions"')).toBeLessThan(source.indexOf('{productSpecs && !isHdFootballProduct'));
    expect(source).not.toContain('max-h-72 overflow-y-auto');
    const styles = readFileSync(new URL("../client/src/components/FootballShop.css", import.meta.url), "utf8");
    expect(source).toMatch(/className="product-layout"[\s\S]*?className="product-media"[\s\S]*?className="product-config"/);
    expect(styles).toMatch(/\.product-layout\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*4\d%\)\s+minmax\(0,\s*1fr\)/);
    expect(styles).toMatch(/\.product-layout\s*\{[^}]*flex-direction:\s*column/);
  });

  it("keeps the mobile product page focused on gallery, purchase details and one bottom action bar", () => {
    const source = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");

    expect(source).toContain("py-3 sm:py-10");
    expect(source).toContain("h-14 w-14 shrink-0");
    expect(source).toContain('hidden lg:block">{skuBatchSelector}</div>');
    expect(source).toContain("hidden min-h-[8.25rem]");
    expect(source).not.toContain("hidden gap-2 sm:grid sm:grid-cols-2 lg:grid");
    expect(source).toContain("fixed inset-x-0 bottom-16");
    expect(source).toContain("Giao hàng");
    expect(source).toContain("Chọn phiên bản");
  });

  it("shows a synchronized desktop zoom pane and mobile image dialog", () => {
    const source = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");

    expect(source).toContain('md:cursor-crosshair');
    expect(source).toContain('setZoomPoint');
    expect(source).toContain('backgroundSize: \'220%\'');
    expect(source).toContain('mobileZoomOpen');
    expect(source).toContain('Chạm để phóng to');
  });

  it("shows each file payment method and keeps physical SKU quantity controls accessible", () => {
    const source = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");
    const props={vi:true,total:99000,cents:499,ready:true,priced:true,disabled:false,
      adding:false,quantity:1,method:"qr" as const,paypal:"invoice" as const,
      add:()=>{},choose:()=>{},select:()=>{},changeQuantity:()=>{}};
    const html=renderToStaticMarkup(createElement(FilePaymentMethods,props));
    expect(html).toContain("Thanh toán bằng");
    expect(html).toContain("Thêm vào giỏ");
    expect(html.match(/type="radio"/g)).toHaveLength(6);
    expect(html).toMatch(/<input[^>]*aria-label="Chuyển khoản VietQR"[^>]*checked/);
    for (const id of ["paypal","visa","mastercard","discover","diners"]) {
      expect(html).toContain('/payment-marks/'+id+'.svg');
      expect(readFileSync(new URL("../client/public/payment-marks/"+id+".svg",import.meta.url),"utf8")).toContain("<svg");
    }
    expect(html.match(/99[.]000 ₫/g)).toHaveLength(1);
    expect(html).toContain("Chuyển khoản VietQR");
    expect(html).toContain("Hóa đơn PayPal");
    expect(html).not.toMatch(/Ví DHL|wallet/i);
    expect(html).toContain("Quét mã bằng ứng dụng ngân hàng");
    expect(html).toContain("Link tải hiện ngay khi thanh toán được xác nhận");
    expect(html).not.toContain("Mua ngay");
    expect(html).not.toContain("$4.99 USD");
    const invoice=renderToStaticMarkup(createElement(FilePaymentMethods,{...props,method:"paypal"}));
    expect(invoice).toContain("$4.99 USD");
    expect(invoice).toContain("Shop xác nhận tiền về");
    expect(invoice).not.toContain("99.000 ₫");
    expect(invoice).not.toContain("Quét mã");
    const live=renderToStaticMarkup(createElement(FilePaymentMethods,{...props,method:"paypal",paypal:"live"}));
    expect(live).not.toContain("Hóa đơn PayPal");
    expect(live).toContain("Xác nhận bằng USD trên PayPal");
    expect(live.match(/type="radio"/g)).toHaveLength(6);
    for (const method of ["visa","mastercard","discover","diners"] as const) {
      const card=renderToStaticMarkup(createElement(FilePaymentMethods,{...props,method,paypal:"live"}));
      expect(card).toContain("Nhập thẻ");
      expect(card).toContain("$4.99 USD");
      expect(card).not.toContain("99.000 ₫");
      expect(card).not.toContain("Hóa đơn PayPal");
      const byInvoice=renderToStaticMarkup(createElement(FilePaymentMethods,{...props,method}));
      expect(byInvoice).toContain("Trên hóa đơn PayPal");
      expect(byInvoice).toContain("Shop xác nhận tiền về");
    }
    const unavailable=renderToStaticMarkup(createElement(FilePaymentMethods,{...props,method:"paypal",paypal:undefined}));
    expect(unavailable).toContain("PayPal hiện chưa khả dụng.");
    expect(unavailable).toMatch(/<button[^>]*disabled=""[^>]*>Tiếp tục với PayPal/);
    const review=renderToStaticMarkup(createElement(FileReview,{...props,name:"Test",image:"",quantity:2,
      discount:19800,total:178200,email:"",emailError:"",changeEmail:()=>{}}));
    expect(review).toContain("Tổng thanh toán");
    expect(review).toContain("178.200 ₫");
    expect(review).toContain("Đã giảm 10%");
    expect(review).toContain("tải lại trong 7 ngày");
    const transfer=renderToStaticMarkup(createElement(FileTransfer,{vi:true,amount:99000,url:"/qr.png"}));
    expect(transfer).toContain("99.000 ₫");
    expect(transfer).toContain("Giữ nguyên số tiền");
    expect(transfer).not.toContain("<a ");
    expect(source).toContain('product.type==="digital" && <FilePaymentMethods');
    expect(source).toContain('paymentMethod: "sepay_vietqr"');
    expect(source).not.toContain("wallet_balance");
    expect(source).toContain('aria-label={`Số lượng ${formatVariantOptions(variant)}`}');
    expect(source).toContain('const [variantQuantities, setVariantQuantities]');
    expect(source).toContain('updateVariantQuantity(variant.id');
  });

  it("keeps quantity controls visible in the compact inventory table", () => {
    const source = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");

    expect(source).toContain('className="min-w-0 rounded-xl border border-slate-200 bg-slate-50/80 p-3"');
    expect(source).toContain('Khả dụng & thao tác');
    expect(source).toContain('aria-label={`Giảm số lượng ${formatVariantOptions(variant)}`}');
    expect(source).toContain('aria-label={`Tăng số lượng ${formatVariantOptions(variant)}`}');
    expect(source).toContain('Có sẵn');
    expect(source).not.toContain('Kho: {variant.stock}');
    expect(source).not.toContain('outOfStock');
    expect(source).not.toContain("Hàng đặt trước, dự kiến giao trong 7–10 ngày");
    expect(source).toContain('const nextQuantity = rawQuantity === 0 ? 0 : Math.max(isWholesale ? minimumOrderQuantity : 1, rawQuantity);');
    expect(source).toContain('onClick={event => event.stopPropagation()}');
    expect(source).toContain('clientY - previewHeight - 16');
    expect(source).toContain('grid-cols-[3.5rem_minmax(0,1fr)]');
    expect(source).toContain('lg:grid-cols-[4.5rem_minmax(0,1fr)_8rem_11rem]');
    expect(source).toContain('min-w-0 flex w-full flex-col items-stretch justify-end gap-1');
  });

  it("uses a tier table before SKU quantity controls and removes quick size selection", () => {
    const source = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");

    expect(source).not.toContain("Chọn Size nhanh");
    expect(source).not.toContain("Quick size selection");
    expect(source).toContain('id="wholesale-price-table"');
    expect(source).toContain("Minimum quantity");
    expect(source).toContain("Unit price");
    expect(source).toContain("wholesaleTiers.map(tier");
    expect(source).toContain('id="sku-inventory-panel"');
    expect(source).toContain('aria-label={`Giảm số lượng ${formatVariantOptions(variant)}`}');
    expect(source).toContain('aria-label={`Tăng số lượng ${formatVariantOptions(variant)}`}');
  });

  it("auto-selects a sole retail SKU but requires explicit selection for multiple variants and wholesale", () => {
    const source = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");

    expect(source).toContain('isWholesale || variants.length === 0');
    expect(source).toContain('(useRetailPicker && variants.length > 1)');
    expect(source).toContain("const firstAvailableVariant = sortedVariants[0]");
    expect(source).toContain("setVariantQuantities(current => ({ ...current, [firstAvailableVariant.id]: 1 }))");
    expect(source).toContain("selectedSkuTotal < minimumOrderQuantity");
  });

  it("protects zeroing a SKU and gives mobile quantity changes feedback", () => {
    const source = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");

    expect(source).toContain("Bạn có chắc muốn đưa toàn bộ số lượng SKU về 0 không?");
    expect(source).toContain("Đưa số lượng “${formatVariantOptions(variant)}” về 0");
    expect(source).toContain("quantityUpdatingVariantId");
    expect(source).toContain("quantityUpdatedVariantId");
    expect(source).toContain("Đang cập nhật");
    expect(source).toContain("Đã cập nhật");
    expect(source).toContain("h-11 w-11");
    expect(source).toContain("sm:h-9 sm:w-9");
    expect(source).toContain("quantityWarnings");
    expect(source).not.toContain("chỉ còn ${max} sản phẩm trong kho");
    expect(source).toContain("animate-[pulse_0.45s_ease-out]");
    expect(source).toContain("quantityShakeVariantId");
    expect(source).toContain("animate-[dhl-shake_0.35s_ease-in-out]");
    expect(source).not.toContain("Nhận thông báo khi có hàng");
    expect(source).not.toContain("stockProgress(variant.stock)");
    expect(source).toContain("Lưu sản phẩm để mua sau");
    expect(source).toContain("toggleFavoriteMutation.mutate({ productId: product.id })");
  });

  it("uses SKU aggregate stock and keeps physical cards free of long descriptions", () => {
    const catalogSource = readFileSync(new URL("../client/src/pages/Products.tsx", import.meta.url), "utf8");
    const dbSource = readFileSync(new URL("./db.ts", import.meta.url), "utf8");

    expect(dbSource).toContain("const stockByProduct = await Promise.all(list.map(async product =>");
    expect(dbSource).toContain("variants.reduce((total, variant) => total + Math.max(0, Number(variant.stock) || 0), 0)");
    expect(catalogSource).not.toContain("Number(p.stock) > 0");
    expect(catalogSource).toContain("Có sẵn");
    expect(catalogSource).toContain("{!isPhysicalCatalog && <p className=\"mt-1 line-clamp-2 text-[10px] text-slate-500 sm:text-[11px]\">");
  });

  it("exposes advanced price filters across catalog modes", () => {
    const source = readFileSync(new URL("../client/src/pages/Products.tsx", import.meta.url), "utf8");

    expect(source).toContain("minPrice: minPrice ? Number(minPrice) : undefined");
    expect(source).toContain("maxPrice: maxPrice ? Number(maxPrice) : undefined");
    expect(source).toContain("Giá từ (đ)");
    expect(source).toContain("Xóa bộ lọc");
  });

  it("makes cart controls explicit and prevents invalid decrement", () => {
    const source = readFileSync(new URL("../client/src/components/StoreLayout.tsx", import.meta.url), "utf8");

    expect(source).toContain("aria-label={`${lang === 'vi' ? 'Xóa' : 'Remove'} ${p.name}`}");
    expect(source).toContain("aria-label={`Giảm số lượng ${p.name}`}");
    expect(source).toContain("item.quantity <= 1");
    expect(source).toContain("aria-label={`Tăng số lượng ${p.name}`}");
  });

  it("provides cart update feedback and busy state", () => {
    const source = readFileSync(new URL("../client/src/components/StoreLayout.tsx", import.meta.url), "utf8");

    expect(source).toContain("Đã cập nhật số lượng trong giỏ hàng");
    expect(source).toContain("aria-busy={updateCartMutation.isPending}");
  });

  it("keeps homepage physical cards honest about stock and actions", () => {
    const source = readFileSync(new URL("../client/src/pages/Home.tsx", import.meta.url), "utf8");

    expect(source).toContain("Popular physical products");
    expect(source).toContain("Hàng vật lý bán chạy");
    expect(source).toContain("Có sẵn");
    expect(source).not.toContain("Number(product.stock) > 0");
    expect(source).not.toContain('>Đặt hàng</span>');
  });

  it("keeps real product images clean without legacy overlay badges", () => {
    const assetSource = readFileSync(new URL("../client/src/components/AssetVisual.tsx", import.meta.url), "utf8");
    const catalogSource = readFileSync(new URL("../client/src/pages/Products.tsx", import.meta.url), "utf8");
    const homeSource = readFileSync(new URL("../client/src/pages/Home.tsx", import.meta.url), "utf8");

    expect(assetSource).toContain("data-clean-product-image");
    expect(assetSource).toContain('className="h-full w-full object-contain"');
    expect(catalogSource).toContain("productCardImage(p)");
    expect(homeSource).toContain("isRenderableImageUrl(product.image)");
    expect(catalogSource).not.toContain("absolute left-2 top-2 z-20");
    expect(catalogSource).toContain("aria-label={lang === 'vi' ? `Đang xem ảnh");
    expect(catalogSource).toContain("hidden items-center gap-1 rounded-full");
  });

  it("uses a clear pending-price label across customer product surfaces", () => {
    const detailSource = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");
    const catalogSource = readFileSync(new URL("../client/src/pages/Products.tsx", import.meta.url), "utf8");
    const homeSource = readFileSync(new URL("../client/src/pages/Home.tsx", import.meta.url), "utf8");

    expect(detailSource).toContain("Sản phẩm đang được cập nhật giá");
    expect(catalogSource).toContain("return lang === 'vi' ? 'Đang cập nhật giá'");
    expect(homeSource).toContain("Đang cập nhật");
  });

  it("blocks purchase actions and explains missing price", () => {
    const source = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");

    expect(source).toContain("const hasSellablePrice = Number(product?.price ?? 0) > 0");
    expect(source).toContain("Sản phẩm đang được cập nhật giá");
    expect(source).toContain("disabled={adding || variantLookupPending || !hasSellablePrice");
  });

  it("uses post-merger province and ward selectors for physical shipping", () => {
    const source = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");
    const dataSource = readFileSync(new URL("../client/src/data/vietnam-admin-2025.json", import.meta.url), "utf8");

    expect(source).toContain("Chọn tỉnh/thành phố mới");
    expect(source).toContain("Chọn xã/phường mới");
    expect(source).toContain("inlineDetailAddress");
    expect(source).toContain("updateInlineAddress");
    expect(dataSource).toContain("tentinhmoi");
    expect(dataSource).toContain("phuongxa");
  });

  it("keeps fulfillment choice in checkout instead of the SKU selection panel", () => {
    const source = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");

    expect(source).not.toContain('id="checkout-fulfillment-title"');
    expect(source).not.toContain("Chọn cách xử lý đơn trước khi nhập địa chỉ và thanh toán.");
    expect(source).toContain("Mua ngay & chọn giao hàng");
    expect(source).not.toContain("Chọn hình thức mua trước");
  });

  it("shows a compact SKU thumbnail beside the variant name", () => {
    const source = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");

    expect(source).toContain('className={`h-11 w-11 overflow-hidden rounded-lg border border-slate-200 bg-slate-50');
    expect(source).toContain("formatVariantOptions(variant)");
  });

  it("shows calculated SPX shipping and does not offer obsolete shipping methods", () => {
    const source = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");

    expect(source).toContain("const estimatedSpxFee");
    expect(source).toContain("Ước tính đơn trong giỏ:");
    expect(source).toContain("Giao hàng SPX tự tính");
    expect(source).not.toContain("Nhận tại cửa hàng — 0 đ");
    expect(source).not.toContain("Giao nhanh — 50.000 đ");
  });
});

  it("uses an inline quantity control for one-SKU physical products and preserves the multi-SKU branch", () => {
    const source = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");

    expect(source).toContain("const singleVariant = variants.length === 1 ? variants[0] : null");
    expect(source).toContain("SKU duy nhất · chọn số lượng");
    expect(source).toContain("product.type === \"physical\" && variants.length > 1");
    expect(source).toContain("{variants.length > 1 && !isHdFootballProduct ? <><div className=\"relative z-10 mt-3");
    expect(source).toContain('skuBatchSelector && <div className="mt-6 hidden lg:block">{skuBatchSelector}</div>');
    expect(source).toContain("<div className=\"space-y-2 p-2 sm:p-3\">");
    expect(source).toContain("rounded-xl border px-3 py-3 transition-all duration-200");
    expect(source).toContain("col-span-2 min-w-0 max-w-full flex flex-wrap items-center");
    expect(source).not.toContain("skuStockFilter");
    expect(source).not.toContain("Lọc tồn kho");
    expect(source).toContain("setAllVisibleVariantQuantities(1)");
    expect(source).toContain("Chọn tất cả");
    expect(source).toContain("Bỏ chọn");
    expect(source).toContain("animateProductToCart();");
    expect(source).not.toContain("max-h-[42rem]");
  });

  it("keeps SKU sorting without exposing real inventory filters to storefront customers", () => {
    const source = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");

    expect(source).toContain('const [skuSort, setSkuSort] = useState<"default" | "price_asc" | "price_desc">("default");');
    expect(source).toContain('id="sku-sort"');
    expect(source).toContain('value="price_asc">Giá thấp → cao</option>');
    expect(source).not.toContain('Tồn kho nhiều → ít');
  });

  it("always presents physical SKUs as available and never gates storefront purchase by Sapo stock", () => {
    const source = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");

    expect(source).toContain("Tất cả SKU đều có sẵn để đặt hàng");
    expect(source).toContain("Có sẵn");
    expect(source).not.toContain("Hết hàng");
    expect(source).not.toContain("Sắp hết");
    expect(source).not.toContain("const lowStock");
    expect(source).not.toContain("outOfStock");
    expect(source).toContain('aria-label={variant.image ? `Mở ảnh ${formatVariantOptions(variant)}`');
    expect(source).toContain('Xem ảnh');
    expect(source).toContain('dhlstores-cart-animation-complete');
  });

  it("provides floating cart summary, checkout CTA, and product recommendations", () => {
    const productSource = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");
    const layoutSource = readFileSync(new URL("../client/src/components/StoreLayout.tsx", import.meta.url), "utf8");

    expect(layoutSource).toContain("group/floating-cart");
    expect(layoutSource).toContain("Thanh toán ngay");
    expect(layoutSource).toContain("cartItems.slice(0, 4)");
    expect(productSource).toContain("Sản phẩm thường được mua kèm");
    expect(productSource).toContain("recommendedProducts");
    expect(productSource).toContain("trpc.store.products.useQuery");
    expect(productSource).toContain("Thêm vào giỏ");
    expect(productSource).toContain("productId: recommended.id");
    expect(layoutSource).toContain("goToCheckout");
    expect(layoutSource).toContain("checkoutRedirecting");
    expect(layoutSource).toContain("aria-label=\"Xóa sản phẩm\"");
    expect(layoutSource).toContain('quantity: item.quantity + 1');
    expect(layoutSource).toContain('Tiếp tục mua sắm');
    expect(layoutSource).toContain('freeShippingProgress');
    expect(productSource).toContain('Xem nhanh');
    expect(productSource).toContain('setQuickViewProduct');
    expect(layoutSource).toContain("Tổng tạm tính");
    expect(layoutSource).toContain("Xem chi tiết giỏ hàng");
    expect(productSource).toContain('position: "bottom-right"');
    expect(productSource).toContain("Sản phẩm vừa được thêm vào giỏ hàng");
    expect(productSource).toContain("from-[#0875e1]");
    expect(productSource).toContain("Đánh giá sản phẩm");
    expect(productSource).toContain("reviewAverage");
    expect(productSource).toContain("buyNowLoading");
    expect(productSource).toContain("Loader2");
    expect(productSource).toContain("duration: 3000");
    expect(productSource).toContain("Đi đến giỏ hàng");
    expect(productSource).toContain("reviewFilter");
    expect(productSource).toContain("review.imageUrl");
    expect(productSource).toContain("Đính kèm ảnh");
    expect(productSource).toContain("image: reviewImage || undefined");
    expect(productSource).toContain("Sản phẩm liên quan");
    expect(productSource).toContain("compressReviewImage");
    expect(productSource).toContain('canvas.toDataURL(\"image/jpeg\", quality)');
    expect(productSource).toContain("playCartSuccessSound");
    expect(productSource).toContain("AudioContext");
  });

  it("makes inventory editing safer with labeled bulk fields and unsaved-SKU indicators", () => {
    const source = readFileSync(new URL("../client/src/pages/AdminOrders.tsx", import.meta.url), "utf8");

    expect(source).toContain("const changedSkuCount = variants.filter");
    expect(source).toContain("dòng chưa lưu");
    expect(source).toContain("Tồn kho mới");
    expect(source).toContain("Giá bán mới");
    expect(source).toContain("Giá vốn mới");
    expect(source).toContain("Lưu thay đổi");
    expect(source).toContain("object-contain");
  });


  it("shows product image in the Quick Add success toast", () => {
    const source = readFileSync(new URL("../client/src/pages/Products.tsx", import.meta.url), "utf8");
    expect(source).toContain("Đã thêm nhanh vào giỏ hàng");
    expect(source).toContain("product.image");
    expect(source).toContain("h-8 w-8 rounded object-cover");
  });

  it("keeps the product gallery usable and warns admins about missing Excel images", () => {
    const productSource = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");
    const adminSource = readFileSync(new URL("../client/src/pages/AdminOrders.tsx", import.meta.url), "utf8");
    expect(productSource).toContain("aria-label={lang === 'vi' ? 'Thư viện ảnh sản phẩm' : 'Product image gallery'}");
    expect(productSource).toContain("galleryImages.map");
    expect(productSource).toContain("[product?.image, ...(product?.gallery || []), selectedVariant?.image]");
    expect(productSource).toContain("getPublicImageUrl");
    expect(productSource).toContain('loading="eager" decoding="async"');
    expect(productSource).toContain("setGalleryIndex(index)");
    expect(productSource).toMatch(/overflow-x-auto|grid-cols-4/);
    expect(adminSource).toContain("imageWarnings");
    expect(adminSource).toContain("Cảnh báo ảnh trước khi nhập");
    expect(adminSource).toContain("Thiếu ảnh");
    expect(adminSource).toContain("đã lưu ${result.copiedImages} ảnh vào storage");
  });

  it("celebrates reaching the reference free-shipping threshold", () => {
    const source = readFileSync(new URL("../client/src/components/StoreLayout.tsx", import.meta.url), "utf8");
    expect(source).toContain("freeShippingThreshold = 500000");
    expect(source).toContain("Chúc mừng! Đơn đã đạt mốc freeship dự kiến");
    expect(source).toContain("animate-[pulse_1.8s_ease-in-out_1]");
    expect(source).toContain("transition-[width] duration-500");
  });

  it("uses the DHL SPORTS blue/cyan brand palette for primary storefront accents", () => {
    const cssSource = readFileSync(new URL("../client/src/index.css", import.meta.url), "utf8");
    const storeSource = readFileSync(new URL("../client/src/components/StoreLayout.tsx", import.meta.url), "utf8");
    const productSource = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");

    expect(cssSource).toContain("--primary: 214 90% 52%;");
    expect(cssSource).toContain("--ring: 199 89% 48%;");
    expect(cssSource).toContain("background-color: #f4f8ff;");
    expect(storeSource).toContain("#0875e1");
    expect(productSource).toContain("from-[#0875e1]");
    expect(productSource).toContain("to-[#0759b8]");
    expect(storeSource).not.toContain("#ee4d2d");
    expect(productSource).not.toContain("#ff3b1f");
  });

  it("keeps the desktop web navigation simple and task-focused", () => {
    const source = readFileSync(new URL("../client/src/components/StoreLayout.tsx", import.meta.url), "utf8");

    expect(source).toContain("const navGroups = [");
    expect(source).toContain("/products?type=physical");
    expect(source).toContain("/products?type=digital");
    expect(source).toContain('href="/tools"');
    expect(source).toContain("Xem toàn bộ ngành hàng");
    expect(source).toContain("group.children.map(child");
    expect(source).not.toContain("Mở toàn bộ khu vực");
    expect(source).not.toContain("Mở thư viện công cụ đầy đủ");
  });

  it("matches the marketplace reference layout across mobile and desktop", () => {
    const productSource = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");
    const catalogSource = readFileSync(new URL("../client/src/pages/Products.tsx", import.meta.url), "utf8");

    expect(productSource).toContain("contents lg:col-span-7 lg:block");
    expect(productSource).toContain("order-1 grid gap-3");
    expect(productSource).toContain("flex max-w-full gap-1.5 overflow-x-auto");
    expect(productSource).toContain("order-2 space-y-3");
    expect(productSource).toContain("text-[1.75rem] leading-none");
    expect(catalogSource).toContain("grid grid-cols-2 gap-3");
    expect(catalogSource).toContain("rounded-2xl shadow-sm");
    expect(catalogSource).toContain("text-[17px] text-center");
  });

  it("adds a Shopee-style mobile summary and fixed physical purchase bar", () => {
    const productSource = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");

    expect(productSource).toContain("lg:hidden");
    expect(productSource).toContain("Phí ship từ 25.000đ · xử lý nhanh");
    expect(productSource).toContain("Kiểm tra SKU và hỗ trợ sau mua");
    expect(productSource).toContain('href="#product-reviews"');
    expect(productSource).toContain('id="product-purchase-actions"');
    expect(productSource).toContain('dhlstores-open-product-chat');
    expect(productSource).toContain('className="flex min-h-12 w-20 shrink-0 flex-col');
    expect(productSource).not.toContain("${isMarketplaceLayout || isHdFootballProduct ? 'hidden sm:hidden' : ''}");
  });

describe("HD football purchase selector", () => {
  it("uses one normalized size group, keeps out-of-stock sizes selectable for Order, and exposes size pricing plus Zalo", () => {
    const source = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");

    expect(source).toContain('const normalizeOptionName = (name: string) => /kích\\s*(cỡ|thước)|size/i.test(name) ? "Kích cỡ" : name.trim();');
    expect(source).not.toContain('const hdSizeGroup = optionGroups.find(group => group.name === "Kích cỡ");');
    expect(source).not.toContain('id="hd-size-chart"');
    expect(source).toContain('id="hd-measurement-chart"');
    expect(source).toContain('const isFanRetroProduct = product?.type === "physical"');
    expect(source).toContain("Bảng size áo Fan Version");
    expect(source).toContain('fanRetroSizeRows');
    expect(source).toContain('"102 cm", "106 cm", "109 cm", "113 cm", "116 cm", "122 cm"');
    expect(source).toContain('"160–175 cm", "175–180 cm", "180–185 cm", "185–190 cm", "190–195 cm", "195–200 cm"');
    expect(source).not.toContain('/manus-storage/public/fan-size-chart_b3b3b1c8.png');
    expect(source).not.toContain("Out-of-stock sizes cannot be purchased");
    expect(source).not.toContain("Bảng size & giá theo kiểu");
    expect(source).toContain("Priority order contacts");
    expect(source).toContain('{lang === "vi" ? "Có sẵn" : "Available"}');
    expect(source).not.toContain("const orderableHd = isHdFootballProduct;");
    expect(source).toContain("const nextQuantity = rawQuantity === 0 ? 0 : Math.max");
    expect(source).toContain("https://zalo.me/0963898871");
    expect(source).toContain("Nhắn Zalo");
    expect(source).toContain("WhatsApp");
  });
});

describe("storefront preview responsive header", () => {
  it("keeps tablet preview widths on the compact header until the desktop lg breakpoint", () => {
    const source = readFileSync(new URL("../client/src/components/StoreLayout.tsx", import.meta.url), "utf8");

    expect(source).toContain("shadow-md lg:hidden");
    expect(source).toContain("shadow-sm lg:block");
    expect(source).toContain("font-black lg:flex");
    expect(source).toContain("max-lg:inset-x-0");
    expect(source).toContain("max-lg:h-[min(78vh,42rem)]");
    expect(source).toContain("duration-150 lg:block group-hover/cart");
    expect(source).toContain("className=\"lg:hidden text-slate-700\"");
    expect(source).toContain("className=\"lg:hidden max-h-[calc(100vh-5rem)]");
  });
});

describe("product URL compatibility and friendly not found states", () => {
  it("redirects the retired FIFA slug to the current product slug before showing a 404", () => {
    const source = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");

    expect(source).toContain("LEGACY_PRODUCT_SLUG_REDIRECTS");
    expect(source).toContain('"fifa-asean-cup-2026-patch-tay"');
    expect(source).toContain('"patch-ui-nhiet-aff-cup-2026-asean-hyundai-cup-logo-tay-ao-bong-da-vai-det-co-keo-san"');
    expect(source).toContain("setLocation(`/product/${legacySlug}${window.location.search}`)");
    expect(source).toContain("const lookupSlug = legacySlug || slug");
  });

  it("shows featured product suggestions for missing product and site routes", () => {
    const productSource = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");
    const notFoundSource = readFileSync(new URL("../client/src/pages/NotFound.tsx", import.meta.url), "utf8");

    expect(productSource).toContain("const featuredProducts");
    expect(productSource).toContain("Sản phẩm nổi bật gợi ý");
    expect(productSource).toContain("Không tìm thấy sản phẩm");
    expect(productSource).toContain("featuredProducts.map");
    expect(notFoundSource).toContain("const featuredProducts");
    expect(notFoundSource).toContain("Sản phẩm nổi bật");
    expect(notFoundSource).toContain('href={`/product/${product.slug}`}');
    expect(notFoundSource).toContain("Về trang chủ");
  });
});

describe("compact football product detail mobile layout", () => {
  it("keeps one primary mobile action bar and collapses supporting information", () => {
    const source = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");

    expect(source).toContain('id="product-purchase-actions"');
    expect(source).toContain("fixed inset-x-0 bottom-16");
    expect(source).not.toContain('id="hd-size-chart"');
    expect(source).toContain('id="hd-measurement-chart"');
    expect(source).toContain('id="product-specs"');
    expect(source).toContain("<details");
    expect(source).toContain("Chọn Không in hoặc Có in (nhãn shop)");
    expect(source).toContain("variantQuantities");
    expect(source).toContain('paymentMethod: "sepay_vietqr"');
    expect(source).toContain('href="https://zalo.me/0963898871"');
    expect(source).toContain('href="https://wa.me/84963898871"');
    expect(source).toContain('aria-label={lang === "vi" ? "Ưu tiên liên hệ đặt hàng" : "Priority order contacts"}');
    expect(source).toContain("isHdFootballProduct ? <>");
    expect(source).toContain('className="hidden rounded-xl border border-sky-200 bg-sky-50/70 p-3 sm:block"');
    expect(source).toContain('{!isHdFootballProduct && <section id="digital-description"');
    expect(source).toContain('{!isHdFootballProduct && <section id="product-reviews"');
    expect(source).toContain('{youtubeVideo && isHdFootballProduct && <section');
    expect(source).toContain('Mở video giới thiệu áo');
    expect(source).toContain('aspect-[9/16]');
    expect(source).toContain('max-w-[220px]');
    expect(source).toContain('hover:-translate-y-0.5');
    expect(source).toContain('hover:shadow-[0_10px_22px_rgba(0,104,255,0.35)]');
    expect(source).toContain('Đánh giá tóm tắt');
    expect(source).toContain('reviewItems.length ? reviewAverage.toFixed(1)');
    expect(source).toContain('<iframe src={youtubeVideo.embedUrl}');
    expect(source).toContain('{!isHdFootballProduct && recommendedProducts.length > 0');
  });
});
