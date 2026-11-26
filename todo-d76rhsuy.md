

## Cải tổ ProductDetail mobile theo mẫu Shopee — 2026-11-25
- [x] Sắp xếp mobile theo luồng ảnh/gallery → giá/tên → giao hàng/bảo vệ/đánh giá → chọn SKU/thuộc tính.
- [x] Bổ sung thanh hành động cố định đáy màn hình gồm Chat, Thêm vào giỏ và Mua ngay cho sản phẩm vật lý, không che nội dung.
- [x] Thêm hồi quy layout mobile, chạy test/check/build/diff và kiểm tra DOM runtime mobile.

## Sửa responsive khung preview tablet — 2026-11-25
- [x] Không để header desktop tràn/cắt trong khung preview khoảng 768–1023px.
- [x] Dùng layout header/navigation gọn cho tablet và thêm hồi quy breakpoint.
- [x] Chạy test, check, build, diff check và chụp lại preview sau sửa.

## Purge cache và audit responsive production — 2026-11-25
- [ ] Purge/invalidate CDN thật trên domain custom; hiện đã kiểm tra cache-control nhưng HTTP PURGE trả 400 và chưa có quyền Cloudflare/API purge.
- [x] Kiểm tra header cache-control production: HTML trả `no-cache, no-store, must-revalidate`; asset dùng tên hash sau build.
- [x] Rà các điểm gãy responsive chính ở tablet 768–1023px và mobile 390px.
- [x] Thêm script tự động kiểm tra cache header và header responsive trên production.
- [x] Thêm lệnh purge Cloudflare fail-closed (`pnpm purge:cloudflare-cache`), yêu cầu token và zone ID qua biến môi trường, không lưu credential trong mã nguồn.

## Sửa ô ảnh trống trên storefront production — 2026-11-25
- [x] Thay việc ẩn ảnh lỗi bằng placeholder DHL rõ ràng trên trang chủ và danh mục.
- [x] Chạy hồi quy, TypeScript, build và kiểm tra lại production sau phát hành.

## Tối giản ProductDetail mobile theo Shopee — 2026-11-25
- [x] Thu gọn khoảng cách, gallery và thumbnail để ưu tiên ảnh sản phẩm trên màn hình điện thoại.
- [x] Ẩn các khối thao tác/bảng thông tin trùng lặp trên mobile, giữ đầy đủ bản desktop.
- [x] Giữ luồng SKU, số lượng, giao hàng và thanh đáy Chat/Thêm giỏ/Mua ngay không bị che.
- [x] Bổ sung hồi quy source-level; test mục tiêu 43/43, TypeScript và build production đạt.
