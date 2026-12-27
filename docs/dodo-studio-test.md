# DHL Studio · Dodo Payments ở chế độ thử

Nhánh `test/dodo-studio-digital-20261227` dành riêng cho kiểm thử. Dodo mặc định tắt. Server từ chối khởi tạo Dodo khi `NODE_ENV=production`. Mã chỉ gọi máy chủ thử của Dodo. Không trỏ nhánh này vào cơ sở dữ liệu, tên miền, kho file hoặc tài khoản thanh toán đang bán hàng.

## Luồng khách hàng

- Giao diện Việt giữ VietQR. Giao diện Anh giữ 15 link Gumroad khi mua lẻ đúng một bộ. Khách mua nhiều bộ chọn Add to cart rồi vào Checkout.
- Dodo xuất hiện ở giỏ tiếng Anh nếu mọi dòng là sản phẩm số DHL Studio có trong danh sách duyệt. Nhận 1–20 dòng, mỗi SKU đúng một dòng và số lượng 1–99. Giỏ có hàng vật lý, sỉ, SKU lặp, biến thể, SKU thiếu hoặc mã giảm giá tự nhập dùng phương thức cũ. Không tự tách đơn.
- Lấy giá USD từ danh mục, dùng cùng hàm tính tổng của shop và làm tròn tổng đến cent. Không dùng tỷ giá hay giá trên trình duyệt làm nguồn tính tiền. Mức giảm theo tổng số bộ được giữ nguyên.

| Số bộ | Giảm | Tổng mẫu nếu mỗi bộ có giá 4,99 USD |
| --- | ---: | ---: |
| 1 | 0% | 4,99 USD |
| 2 | 10% | 8,98 USD |
| 5 | 20% | 19,96 USD |
| 10 | 30% | 34,93 USD |
| 20 | 40% | 59,88 USD |

- Dodo dùng sản phẩm Test thanh toán một lần bằng USD, giá gồm thuế. Dùng đúng một mã giảm theo mức, khóa chọn loại tiền và nhập mã khác. Server kiểm tra `POST /checkouts/preview`, số lượng, danh sách mã và `current_breakup.total_amount`. Lệch 1 cent, khác tiền tệ hay cấu hình thuế không đúng thì dừng trước khi mở checkout. Không tự thay giá. Cần đối chiếu cách Dodo làm tròn từng dòng khi có tài khoản Test.
- Chỉ nhận URL checkout Test đúng phiên do server tạo. Tham số trả về và hủy chỉ phục vụ hiển thị. Dodo không có quyền truy cập Drive. Khách tải lại bằng cùng tài khoản hoặc cùng phiên khách trong 7 ngày. Giỏ thử được giữ nguyên để không làm mất dữ liệu.

## Công tắc PayPal

`DHL_HIDE_PAYPAL=1` trên máy chủ thử sẽ tạm ẩn PayPal và các thẻ dùng PayPal trên trang sản phẩm, giỏ, lựa chọn thay thế Gumroad và link mở lại PayPal.Me hoặc hóa đơn. Server cũng từ chối tạo đơn PayPal mới. Đặt về `0` hoặc bỏ biến, khởi động lại và tải lại trang để khôi phục. Giao diện có thể giữ cấu hình cũ đến khi tải lại. Chức năng xem đơn cũ, xác nhận trả về, đối soát, webhook, tải file đã trả tiền và quản trị tiếp tục hoạt động. Không sửa cấu hình live.

## Chạy kiểm thử không có tài khoản

Chạy trong bản sao tách biệt có Node 24 và các phụ thuộc của dự án. Không chạy server đầy đủ với dữ liệu thật vì dự án có tác vụ khởi động cập nhật danh mục. Kiểm thử webhook dựng Express trên loopback với SQLite trong bộ nhớ, khóa ký ngẫu nhiên và ZIP chỉ chứa TEST.txt.

```sh
DATABASE_URL='' pnpm exec vitest run server/dodo/checkout.test.ts server/digital-retail.test.ts server/gumroad.test.ts server/sepay.test.ts server/digital-payment.test.ts
node scripts/dodo-mobile.mjs
```

Bài đo mobile dùng Chromium cục bộ với trang thử biệt lập, không mở website bán hàng. Có thể đặt `CHROMIUM_BIN` thành đường dẫn trình duyệt thử. Kiểm tra chiều rộng 320, 375, 390, 430 px, nút chạm, trạng thái chờ, lỗi, hủy, duyệt lại, hết hạn và đã trả tiền.

## Điều kiện để thử với Dodo Test

Chỉ cài trên môi trường riêng biệt có bản sao dữ liệu giả. Không ghi giá trị bí mật vào git, nhật ký, chat hoặc biến phía trình duyệt.

| Cấu hình phía server | Yêu cầu |
| --- | --- |
| `DHL_DODO_MODE` | `test`, môi trường phi production |
| `DHL_DODO_TEST_ORIGIN` | Origin HTTPS riêng của máy thử, không có dấu / cuối, không dùng tên miền shop |
| `DHL_DODO_TEST_BUSINESS` | Business ID của môi trường Test |
| `DHL_DODO_TEST_API_KEY` và `DHL_DODO_TEST_WEBHOOK_SECRET` | Cấu hình riêng qua kho bí mật của máy thử |
| `DHL_DODO_TEST_CATALOG` | Mảng JSON, mỗi dòng gồm sku, slug, productId của Dodo Test và zipSha256 của mẫu giả. Mỗi SKU, slug, productId là duy nhất |
| `DHL_DODO_TEST_TIERS` | Đối tượng JSON ánh xạ bốn khóa 10, 20, 30, 40 sang bốn mã giảm phần trăm dùng cho toàn bộ SKU Test. Không cộng dồn |
| `DHL_DODO_TEST_DIR` | Thư mục tuyệt đối riêng ngoài mã nguồn và mọi thư mục phục vụ web, quyền 0700. Chỉ đặt ZIP giả tối đa 4 MiB theo tên SHA256 viết thường kèm đuôi .test.zip. SQLite thử cũng nằm tại đây |

Chỉ dùng SKU sau khi nhóm font đã xác nhận QA và quyền phân phối. Không bật gửi file trên Dodo cho các SKU thử. Đăng ký endpoint Test ở đường dẫn `/api/dodo/webhook` trên origin thử với bốn sự kiện `payment.succeeded`, `payment.processing`, `payment.failed`, `payment.cancelled`. Giữ nguyên payload. Không ghi request body hay header bí mật vào log.

## Đối soát và giới hạn

- Kiểm tra chữ ký Standard Webhooks trên raw body trước khi đọc JSON, giới hạn lệch giờ 5 phút. Kiểm tra business, mã phiên, mã đơn, dấu vân tay giỏ, payment ID, trạng thái, tiền USD, từng product ID, số lượng, hàng thêm, hoàn tiền và tranh chấp. Gọi lại `GET /payments/{payment_id}` ở Test. Chỉ cấp quyền khi webhook thành công và dữ liệu truy vấn khớp. Lỗi tạm thời trả 503 để Dodo gửi lại.
- SQLite lưu đơn, sự kiện và quyền tải ở ba bảng riêng. Khóa duy nhất bảo vệ phiên, mã giao dịch, sự kiện và cặp đơn–SKU. Ghi trạng thái trả tiền và toàn bộ quyền tải trong một giao dịch. Dùng lại phiên còn hiệu lực cho cùng giỏ. Không tự tạo lại phiên khi chưa biết kết quả. Một khoản thu thứ hai có mã khác đưa vào `extra_payment_review` để kiểm tra, không cấp file lần hai, không tự hoàn tiền.
- `studioReceipt` chỉ trả trạng thái, giá và SKU được nhận. `studioZip` kiểm tra phiên người mua, quyền, thời hạn, nội dung ZIP và băm trước khi trả dữ liệu. Không trả URL kho hay đường dẫn Drive. Hủy trên trình duyệt không ghi đè thanh toán thành công đến muộn.
- Cần thử trên tài khoản Test trước khi xét chạy thật. Đặc biệt kiểm tra chữ ký và cấu trúc event thật, checkout URL, thuế theo quốc gia, giảm theo dòng, rời ứng dụng khi 3DS và phiên khách khi quay về. Đây là sổ thử một máy. Chưa đồng bộ đơn Dodo sang lịch sử đơn thật, chưa xử lý tự động hoàn tiền hoặc thu hồi quyền khi có tranh chấp sau giao hàng. Cần phương án kho ZIP riêng, tải file lớn, lưu trữ giao dịch nhiều máy, đối soát đơn treo và kiểm thử độc lập trước khi mở live.

## Tài liệu Dodo

- [Checkout Sessions](https://docs.dodopayments.com/developer-resources/checkout-session)
- [Tính thử tổng tiền](https://docs.dodopayments.com/api-reference/checkout-sessions/preview)
- [Chi tiết giao dịch](https://docs.dodopayments.com/api-reference/payments/get-payments-1)
- [Xác minh webhook](https://docs.dodopayments.com/developer-resources/webhooks)
- [Danh sách sự kiện](https://docs.dodopayments.com/developer-resources/webhooks/intents/webhook-events-guide)
