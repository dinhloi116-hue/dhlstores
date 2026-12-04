## Nhập và công khai sản phẩm Manchester United 2012-13 từ Google Drive — 2026-12-03
- [x] Đọc và đối chiếu Google Doc thông tin chính, SEO Markdown, QA/TXT và toàn bộ sheet Excel; dùng Google Doc làm nguồn nội dung công khai. Nguồn chốt 10 SKU theo 2 kiểu in × 5 size; giá không in 230.000đ, có in V20 470.000đ; tồn kho 0; khối lượng 250g.
- [x] Đối chiếu ảnh nguồn và upload 21 ảnh vào project storage. Ảnh đại diện và gallery được giữ đầy đủ trên sản phẩm public.
- [x] Sản phẩm ID `660001`, slug `ao-retro-manchester-united-2012-13-do-caro-van-persie-20`, danh mục `Quần Áo Bóng Đá` ID `30011`; cập nhật mô tả/spec Việt-Anh theo Google Doc chính, giữ thông tin giá và 10 SKU, không đưa chi phí nhập/kho nội bộ ra storefront; giữ lưu ý chưa có chứng từ xác nhận chính hãng hoặc được cấp phép.
- [x] Bật công khai `isActive=1` theo xác nhận của người dùng; giữ `stock=0` ở sản phẩm và từng SKU, `purchaseLayout=marketplace`, `weightGrams=250`. Public tRPC kiểm tra thành công: productBySlug HTTP 200, gallery 21 ảnh, productVariants 10 SKU và tất cả SKU tồn kho 0; không phát sinh order/payment/cart.
- [x] Kiểm thử hồi quy trước khi phát hành: full test 252 pass/2 skip, test mục tiêu catalog/store/product detail 68 pass, `pnpm check`, `pnpm build` và `git diff --check` đạt. Cảnh báo chunk lớn hiện hữu, không liên quan hạng mục này. SQL tham chiếu lưu ngoài workspace tại `/home/ubuntu/dhlstores-import-1E4Bo1P1/import-product.sql`.

## Tinh gọn giao diện trang chi tiết áo bóng đá — 2026-12-03
- [x] Rút gọn luồng chọn Kiểu/Size, loại bỏ khu vực hành động bị lặp trên mobile, giữ nút mua và nhắn shop dễ thấy.
- [x] Thu gọn bảng giá/thông số thành phần mở rộng, không thay đổi giá, SKU, tồn kho hoặc thanh toán.
- [x] Viết/chạy hồi quy UI, kiểm tra responsive mobile/desktop, check/build và lưu checkpoint.

## Tối giản layout HD theo mẫu người dùng — 2026-12-03
- [x] Giữ bố cục ngắn: tiêu đề, giá, vận chuyển, Kiểu, Kích cỡ, Số lượng và CTA mua.
- [x] Đặt hai liên kết Zalo và WhatsApp ngay bên dưới khu vực mua; không lặp card liên hệ.
- [x] Viết/chạy hồi quy, check/build và đồng bộ main.

- [x] Gắn video YouTube Shorts `https://www.youtube.com/shorts/mj5anEC1H3k` vào sản phẩm Manchester United 2012/13 ID `660001`; SQL xác minh trả đúng slug và videoUrl.

## Sửa dứt điểm layout HD còn dài sau khi reload — 2026-12-03
- [x] Áp dụng layout tối giản cho HD ở mọi breakpoint, không chỉ mobile; ẩn các khối phụ còn render bên dưới.
- [x] Hiển thị video Shorts đã gắn theo cách gọn, không làm khôi phục trang dài.
- [x] Hồi quy, check/build, kiểm tra screenshot và push main.

## Hoàn thiện liên hệ, video và đánh giá ngắn cho HD — 2026-12-03
- [x] Tăng hiệu ứng hover/nhấn cho nút Zalo và WhatsApp.
- [x] Hiển thị Shorts theo khung dọc gọn, phù hợp mobile.
- [x] Thêm đánh giá tóm tắt ngay dưới hai nút liên hệ, không mở lại review dài.
- [x] Hồi quy, check/build và push main.

## Cập nhật bảng size áo fan retro — 2026-12-03
- [x] Đưa bảng size Fan Version từ ảnh người dùng vào phần hướng dẫn size của áo fan retro.
- [x] Giữ nguyên SKU, giá, tồn kho, gallery và luồng thanh toán.
- [x] Thêm hồi quy, chạy check/test/build và lưu checkpoint.

## Chuyển bảng size fan retro sang text — 2026-12-03
- [x] Thay ảnh bảng size bằng bảng text responsive với dữ liệu S–XXXL.
- [x] Chỉ áp dụng bảng này cho toàn bộ sản phẩm fan retro, không áp dụng nhầm cho HD khác.
- [x] Thêm hồi quy, chạy check/test/build và lưu checkpoint.

## Tinh gọn luồng mua và full kho áo fan retro — 2026-12-03
- [x] Bỏ bảng giá Kiểu × Size bị lặp, chỉ giữ một luồng chọn và một cụm CTA chính.
- [x] Đưa nút Zalo/WhatsApp ngay sau số lượng để ưu tiên nhắn shop.
- [x] Đặt hiển thị tồn kho áo fan retro là Có sẵn và cập nhật SKU full kho.
- [x] Thêm hồi quy, chạy check/test/build và lưu checkpoint.

## Ưu tiên nhắn Zalo và ẩn giỏ hàng áo retro — 2026-12-03
- [x] Đổi CTA chính của áo retro thành “Nhắn Zalo để đặt hàng” và không hiển thị thao tác mua qua giỏ.
- [x] Ẩn nút/header và giỏ nổi trên trang chi tiết các mẫu áo retro, không ảnh hưởng sản phẩm khác.
- [x] Hiển thị số điện thoại trực tiếp bên dưới nút Zalo và WhatsApp.
- [x] Thêm hồi quy, chạy check/test/build và lưu checkpoint.

## Bổ sung liên hệ nhanh cho áo retro — 2026-12-03
- [x] Tự điền tên sản phẩm vào nội dung tin nhắn khi bấm Zalo đặt hàng.
- [x] Thêm nút gọi điện cố định ở góc dưới trên giao diện mobile.
- [x] Hiển thị giờ làm việc và hỗ trợ cạnh số hotline.
- [x] Thêm hồi quy, chạy check/test/build và lưu checkpoint.

## Hoàn thiện thông tin liên hệ realtime — 2026-12-03
- [x] Bổ sung kích thước, màu sắc hoặc thuộc tính SKU vào nội dung Zalo tự động.
- [x] Thêm pulse animation nhẹ cho nút gọi điện cố định trên mobile.
- [x] Hiển thị tự động trạng thái “Đang hỗ trợ” hoặc “Ngoài giờ” cạnh hotline theo thời gian thực.
- [x] Thêm hồi quy, chạy check/test/build và lưu checkpoint.

## Bổ sung PNG lẻ từ ZIP Bộ Digital Patch Việt Nam — 2026-12-04
- [x] Tách đúng 6 PNG RGBA từ ZIP giao khách; không dùng link Drive trên storefront.
- [x] Upload 6 PNG vào project storage và cập nhật gallery sản phẩm digital ID `690001` với cover, 2 preview tổng hợp và 6 PNG lẻ.
- [x] Giữ ZIP ở private storage `/storage/private/digital-patch-vietnam-2026-2027_7af062fe.zip`, chỉ dùng cho luồng tải sau thanh toán.
- [x] Chạy hồi quy catalog/store: 256 passed, 2 skipped; local storage proxy trả 502 do môi trường dev không có cấu hình R2, cần xác minh lại trên bản deploy.

## Phóng to QR và khắc phục link tải digital Bộ Patch — 2026-12-04
- [x] Phóng to khung QR thanh toán khoảng gấp đôi, giữ responsive trên mobile/desktop.
- [x] Thay link storage private đang trả 502 bằng link Google Drive nguồn đã được người dùng cung cấp, chỉ trả về sau khi đơn digital được xác nhận thanh toán.
- [x] Thêm hồi quy cho kích thước modal/link tải, chạy test/check/build; Drive source tải HTTP 200 và `unzip -t` đạt.

## Cập nhật gallery và giá Bộ Digital Patch Việt Nam — 2026-12-04
- [x] Thay gallery sản phẩm ID `690001` bằng đúng 6 ảnh mới do người dùng cung cấp.
- [x] Bỏ các ảnh patch lẻ/gallery cũ khỏi storefront; ảnh cover dùng ảnh đầu tiên trong bộ mới.
- [x] Đổi giá Việt từ 10.000 VNĐ lên 200.000 VNĐ; giữ giá English độc lập ở 10 USD.
- [x] Đồng bộ dòng giá trong thông số Việt/Anh và kiểm tra trực tiếp trên `dhlstores.com`.

## Đổi ảnh đại diện Bộ Digital Patch Việt Nam — 2026-12-04
- [x] Dùng ảnh tổng hợp sáu mẫu do người dùng gửi làm ảnh đại diện/cover sản phẩm ID `690001`.
- [x] Giữ nguyên sáu ảnh chi tiết trong gallery; storefront hiển thị cover tổng hợp cùng các ảnh chi tiết.
- [x] Kiểm tra trực tiếp trang sản phẩm, giá vẫn 200.000 VNĐ và gallery hiển thị đúng.
