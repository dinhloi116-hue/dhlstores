
## Lightbox và tối ưu preview watermark — 2026-12-04
- [x] Nâng dialog phóng to thành lightbox có nhãn preview watermark, ảnh trước/tiếp theo và bộ đếm ảnh.
- [x] Thêm tooltip cho nút Tải ảnh mẫu, giải thích rõ đây là preview có watermark và file chất lượng cao chỉ mở sau thanh toán.
- [x] Đổi ảnh thumbnail preview watermark sang `loading="lazy"`, giữ ảnh chính tải eager; đo storefront dev 3 lần HTTP 200, TTFB khoảng 0,05–0,07 giây, bundle ProductDetail khoảng 140 KB.
- [x] Rà soát thanh toán quốc tế: PayPal Business là phương án phù hợp hơn cho merchant Việt Nam; PayPal yêu cầu fulfillment sau `PAYMENT.CAPTURE.COMPLETED`. Stripe hiện chưa liệt kê Việt Nam trong danh sách merchant hỗ trợ trực tiếp. Chưa bật production PayPal vì cần Client ID/Secret và tài khoản Business của chủ shop.
