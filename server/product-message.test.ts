import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const detailSource = readFileSync(new URL("../client/src/pages/ProductDetail.tsx", import.meta.url), "utf8");
const hubSource = readFileSync(new URL("../client/src/components/CustomerContactHub.tsx", import.meta.url), "utf8");
const routerSource = readFileSync(new URL("./routers.ts", import.meta.url), "utf8");
const paypalSource = readFileSync(new URL("./paypal.ts", import.meta.url), "utf8");
const dbSource = readFileSync(new URL("./db.ts", import.meta.url), "utf8");

describe("product messaging CTA", () => {
  it("offers the internal shop message CTA on every product detail", () => {
    expect(detailSource).toContain("Để lại lời nhắn cho shop");
    expect(detailSource).toContain("dhlstores-open-product-chat");
    expect(detailSource).toContain("productName: catalogName(product, lang)");
    expect(detailSource).toContain("productSlug: product.slug");
    expect(detailSource).toContain('https://wa.me/84963898871');
    expect(detailSource).toContain('Message on WhatsApp');
  });

  it("opens the existing internal conversation with product context", () => {
    expect(hubSource).toContain("dhlstores-open-product-chat");
    expect(hubSource).toContain("Tôi muốn hỏi về sản phẩm:");
    expect(hubSource).toContain("trpc.support.send.useMutation");
    expect(hubSource).not.toContain("zalo.me");
  });

  it("localizes the inline checkout modal for English visitors", () => {
    expect(detailSource).toContain('lang === "vi" ? "Thanh toán ngay tại trang sản phẩm" : "Checkout on product page"');
    expect(detailSource).toContain('lang === "vi" ? "Phương thức thanh toán" : "Payment method"');
    expect(detailSource).not.toContain("Pay with wallet balance");
    expect(detailSource).toContain("Bank-transfer QR via SePay");
    expect(detailSource).toContain('lang === "vi" ? "HIỆN QR THANH TOÁN" : "SHOW PAYMENT QR"');
  });

  it("keeps inline digital payment open with optional email and a timed download window", () => {
    expect(detailSource).toContain("Email nhận bản sao link tải (tùy chọn)");
    expect(detailSource).toContain("10 * 60 * 1_000");
    expect(detailSource).toContain("inlineDownloadDeadline");
    expect(detailSource).toContain("https://zalo.me/0963898871");
    expect(detailSource).toContain("https://wa.me/84963898871");
    expect(detailSource).not.toContain("emailConfirmed");
    expect(detailSource).toContain('lang === "vi" ? "HIỆN QR THANH TOÁN" : "SHOW PAYMENT QR"');
  });

  it("keeps the payment QR large enough to scan on desktop and mobile", () => {
    expect(detailSource).toContain("max-w-4xl overflow-y-auto");
    expect(detailSource).toContain("sm:grid-cols-[minmax(0,1fr)_360px]");
    expect(detailSource).toContain("max-w-[360px]");
  });

  it("offers a watermarked sample download without exposing the paid file", () => {
    expect(detailSource).toContain('const samplePreviewDownloadUrl = product?.type === "digital" ? product?.gallery?.[0] || "" : "";');
    expect(detailSource).toContain('href={samplePreviewDownloadUrl}');
    expect(detailSource).toContain('download={`${product.slug}-preview.png`}');
    expect(detailSource).toContain('"Tải ảnh mẫu có watermark"');
    expect(detailSource).toContain('"Tải ảnh mẫu"');
  });

  it("provides a navigable watermark lightbox and defers preview image loading", () => {
    expect(detailSource).toContain('data-watermarked-lightbox={product.type === "digital" ? true : undefined}');
    expect(detailSource).toContain('aria-label={lang === \'vi\' ? \'Ảnh trước\' : \'Previous image\'}');
    expect(detailSource).toContain('aria-label={lang === \'vi\' ? \'Ảnh tiếp theo\' : \'Next image\'}');
    expect(detailSource).toContain('Lightbox preview có watermark DHL Stores');
    expect(detailSource).toContain('Ảnh tải xuống là preview có watermark. File chất lượng cao sẽ được mở sau khi thanh toán.');
    expect(detailSource).toContain('alt={`Preview ${index + 1} của ${productName}`} loading="lazy" decoding="async"');
    expect(detailSource).toContain('alt={lang === \'vi\' ? `Ảnh sản phẩm ${index + 1}` : `Product image ${index + 1}`} loading="lazy" decoding="async"');
  });

  it("localizes storefront actions and supporting labels for English visitors", () => {
    expect(detailSource).toContain("lang === 'vi' ? 'Yêu thích' : 'Favorite'");
    expect(detailSource).toContain("lang === 'vi' ? 'So sánh' : 'Compare'");
    expect(detailSource).toContain("lang === 'vi' ? 'Sản phẩm thường được mua kèm' : 'Frequently bought together'");
    expect(detailSource).toContain("lang === 'vi' ? 'Dung lượng tệp' : 'File size'");
    expect(detailSource).not.toMatch(/>Yêu thích<|>So sánh<|>Sản phẩm thường được mua kèm<|>Đánh giá sản phẩm</);
  });

  it("renders stock labels without leaking a nested language expression", () => {
    expect(detailSource).toContain('`${availableStock > 0 ? `Còn ${availableStock}` : "Đã hết"} trong kho`');
    expect(detailSource).toContain('`${availableStock > 0 ? availableStock : "Out of"} stock`');
    expect(detailSource).not.toContain('{lang === \'vi\' ? \'trong kho\' : \'in stock\'}');
  });

  it("adds a guarded PayPal Sandbox flow with loading feedback", () => {
    expect(detailSource).toContain("trpc.store.paypalCreateOrder.useMutation");
    expect(detailSource).toContain("Thanh toán bằng PayPal Sandbox");
    expect(detailSource).toContain("animate-spin");
    expect(routerSource).toContain("paypalCreateOrder: publicProcedure");
    expect(routerSource).toContain("isPayPalConfigured()");
  });

  it("only unlocks digital downloads after a server-confirmed capture", () => {
    expect(detailSource).toContain("paypalCaptureOrderMutation.mutate");
    expect(routerSource).toContain("paypalCaptureOrder: publicProcedure");
    expect(paypalSource).toContain('capture.status !== "COMPLETED"');
    expect(dbSource).toContain('provider: "paypal"');
    expect(dbSource).toContain('paymentStatus: "paid"');
    expect(dbSource).toContain("getInstantDownloadsForOrder");
  });
});
