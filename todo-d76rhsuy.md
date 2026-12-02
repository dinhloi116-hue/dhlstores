
## Tài khoản Google, gợi ý guest cart và lịch sử đơn hàng — 2026-12-02
- [x] Hiển thị avatar, tên và email người dùng đã đăng nhập trên header desktop/mobile, có fallback chữ cái đầu.
- [x] Hiển thị popup gợi ý Google sau lần thêm sản phẩm đầu tiên của guest, không chặn giỏ hàng hoặc checkout và chỉ hiện một lần mỗi phiên.
- [x] Hoàn thiện nhận diện tài khoản trong giao diện lịch sử đơn hàng authenticated-only, giữ tìm kiếm, lọc, chi tiết, tải xuống, mua lại và tracking.
- [x] Hồi quy account/checkout/customer UI đạt; full suite đạt 252 passed/2 skipped, `pnpm check`, `pnpm build` và `git diff --check` đều đạt. Kiểm tra Resend ngoài mạng chỉ chạy khi bật `RUN_EXTERNAL_EMAIL_TESTS=1`.
- [x] Lưu checkpoint WebDev `2d238d47`; commit, push GitHub nhánh `main` và xác minh hash remote hoàn tất sau khi đồng bộ.
