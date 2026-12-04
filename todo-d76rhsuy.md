
## Lightbox và tối ưu preview watermark — 2026-12-04
- [x] Nâng dialog phóng to thành lightbox có nhãn preview watermark, ảnh trước/tiếp theo và bộ đếm ảnh.
- [x] Thêm tooltip cho nút Tải ảnh mẫu, giải thích rõ đây là preview có watermark và file chất lượng cao chỉ mở sau thanh toán.
- [x] Đổi ảnh thumbnail preview watermark sang `loading="lazy"`, giữ ảnh chính tải eager; đo storefront dev 3 lần HTTP 200, TTFB khoảng 0,05–0,07 giây, bundle ProductDetail khoảng 140 KB.
- [x] Rà soát thanh toán quốc tế: PayPal Business là phương án phù hợp hơn cho merchant Việt Nam; PayPal yêu cầu fulfillment sau `PAYMENT.CAPTURE.COMPLETED`. Stripe hiện chưa liệt kê Việt Nam trong danh sách merchant hỗ trợ trực tiếp. Chưa bật production PayPal vì cần Client ID/Secret và tài khoản Business của chủ shop.

## PayPal Sandbox checkout — 2026-12-04
- [x] Thêm module server-side OAuth, create order và capture PayPal Sandbox; credentials chỉ đọc từ environment.
- [x] Thêm tRPC `paypalCreateOrder` và `paypalCaptureOrder`; kiểm tra sản phẩm digital, giá USD và trạng thái capture.
- [x] Dùng `payment_transactions` để chống capture trùng; chỉ cập nhật `paid` sau capture `COMPLETED` và tái sử dụng `instantDownloads`.
- [x] Thêm nút PayPal Sandbox, loading animation và luồng quay lại trang sản phẩm để capture tự động.
- [x] Bổ sung hồi quy source-level; `pnpm test` đạt 261 passed, 2 skipped; `pnpm check`, `pnpm build`, `git diff --check` đạt.
- [ ] Chưa chạy E2E Sandbox vì phiên này chưa có PayPal Sandbox Client ID/Secret; production PayPal vẫn chưa bật.
