## Tương thích URL sản phẩm và 404 thân thiện — 2026-11-27
- [x] Tự động chuyển slug FIFA cũ sang slug sản phẩm hiện tại, tránh 404 từ liên kết cũ.
- [x] Kiểm tra ProductDetail bằng slug hiện tại và bổ sung trạng thái lỗi sản phẩm có gợi ý sản phẩm nổi bật.
- [x] Nâng cấp trang 404 toàn site với nút điều hướng và danh sách sản phẩm nổi bật.
- [x] Viết/chạy hồi quy, TypeScript, build, responsive smoke và push GitHub main.

## Skeleton loading cho trang chủ và FIFA — 2026-12-02
- [x] Thêm skeleton loading cho các vùng chính của trang chủ trong lúc products/categories còn đang tải.
- [x] Thay spinner trang chi tiết FIFA bằng skeleton giữ đúng cấu trúc gallery và vùng mua hàng.
- [x] Bổ sung hồi quy source-level, chạy TypeScript, build và responsive smoke trên production.

## Guest checkout và storefront không Order/preorder — 2026-12-02
- [x] Cho phép guest tạo session cookie HttpOnly, dùng giỏ hàng và checkout không cần đăng nhập.
- [x] Đơn mới luôn dùng tồn kho thực tế và `in_stock`; giữ field legacy để đọc lịch sử cũ.
- [x] Giữ QR/SePay, xác nhận thanh toán và chỉ mở link tải digital sau khi paid/đúng guest session.
- [x] Bỏ nhãn và lựa chọn Order/preorder khỏi storefront; thêm nút Nhắn Zalo và WhatsApp tới `+84963898871`.
- [x] Bổ sung regression tests, TypeScript, build, diff check và responsive smoke.

## Guest messaging — 2026-12-02
- [x] Cho khách chưa đăng nhập mở cửa sổ nhắn tin, nhập nội dung/ảnh và bấm gửi trực tiếp.
- [x] Ràng buộc tin nhắn guest theo cookie HttpOnly `dhl_guest_session`, không cho guest gọi procedure đọc hội thoại.
- [x] Giữ procedure customer đã đăng nhập và toàn bộ inbox owner/admin ở chế độ bảo vệ.

## Gmail bắt buộc cho đơn digital — 2026-12-02
- [x] Bắt buộc khách nhập địa chỉ `@gmail.com` khi giỏ có sản phẩm digital để nhận link tải và email xác nhận.
- [x] Kiểm tra lại ở backend sau khi xác định loại sản phẩm; không ảnh hưởng đơn vật lý.
- [x] Bổ sung hồi quy UI/API, chạy full test, TypeScript, build, checkpoint và push main.

## Gửi lại email tải xuống — 2026-12-02
- [x] Thêm procedure được bảo vệ để khách tự gửi lại email cho đúng đơn `paid` của mình, không lộ đơn người khác và không ảnh hưởng quyền owner/admin.
- [x] Thêm nút “Gửi lại email tải xuống” trong lịch sử đơn hàng với trạng thái loading/thành công/lỗi và xử lý đơn hết hạn hoặc chưa paid.
- [x] Cải thiện email digital bằng logo DHL Stores và cảnh báo hết hạn sau 7 ngày; bổ sung hồi quy, full test, TypeScript, build, checkpoint và push main.

## Lịch sử resend, đổi Gmail và cảnh báo hết hạn — 2026-12-02
- [x] Lưu và hiển thị timeline các lần gửi lại email tải trong chi tiết đơn hàng, chỉ cho chủ đơn.
- [x] Cho phép chủ đơn `paid` đổi Gmail nhận link tải và gửi email tới địa chỉ mới.
- [x] Hiển thị cảnh báo nổi bật khi link tải còn dưới 24 giờ; bổ sung hồi quy, kiểm thử và phát hành.

## Gỡ mục Sỉ khỏi storefront — 2026-12-02
- [x] Ẩn liên kết/menu và banner khu Sỉ khỏi website khách hàng, giữ nguyên quản trị và dữ liệu backend.
- [x] Gỡ route storefront `/wholesale`, cập nhật hồi quy và phát hành.

## Ẩn nhãn giá sỉ, redirect cũ và quản lý giá sỉ riêng — 2026-12-02
- [x] Ẩn badge và dòng “Giá sỉ từ” khỏi các thẻ/quick view sản phẩm ngoài trang chủ, giữ nguyên dữ liệu và tính giá backend.
- [x] Thêm redirect HTTP 301 từ `/wholesale` và `/wholesale/` về `/products`.
- [x] Tạo trang admin owner-only để xem/chỉnh sửa các mốc giá sỉ, bổ sung hồi quy và phát hành.

## Gỡ ví khỏi luồng mua hàng digital — 2026-12-02
- [x] Bỏ lựa chọn và logic thanh toán bằng ví khỏi checkout/cart và mua nhanh; giữ Gmail bắt buộc cho đơn digital và QR/SePay.
- [x] Cập nhật hồi quy, kiểm thử, checkpoint và push GitHub main.
