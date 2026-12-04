
## Bảo vệ preview và tải ảnh mẫu Bộ Digital Patch — 2026-12-04
- [x] Tạo 6 bản preview watermark logo DHL Stores từ ảnh gốc; không ghi đè ảnh gốc và không thay đổi file ZIP tải sau thanh toán.
- [x] Upload 6 bản watermark lên project storage và cập nhật gallery sản phẩm digital ID `690001`; giữ nguyên cover tổng hợp và `fileUrl` Google Drive chỉ mở sau thanh toán.
- [x] Thêm nút “Tải ảnh mẫu”/“Download sample” chỉ trỏ tới ảnh watermark trong `products.gallery`, không trỏ tới `fileUrl` hay link ZIP.
- [x] Thêm hồi quy source-level; `pnpm test`: 258 passed, 2 skipped; `pnpm check`, `pnpm build`, `git diff --check` đạt. Cảnh báo chunk lớn và lỗi R2 proxy local là cảnh báo môi trường đã biết, không ảnh hưởng build/deploy.
