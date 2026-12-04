# Account claim guest history: migration ORM và OTP thiết bị khác

## 1. Phạm vi và nguyên tắc an toàn

Tài liệu này bổ sung cho tài liệu tham chiếu Prisma tại `docs/account-claim-guest-history-prisma.md`, tập trung vào cách chuyển implementation sang Drizzle ORM hiện đang dùng trong DHL Stores và thiết kế OTP khi khách đăng nhập Google trên thiết bị khác.

Các nguyên tắc bắt buộc:

- Khách guest vẫn mua hàng không cần đăng nhập.
- Không tự liên kết đơn chỉ vì email Google trùng email trên đơn; phải có bằng chứng claim hợp lệ.
- Không đổi `orders.customerEmail` sau claim. Đây là snapshot gốc phục vụ đối soát.
- Không tiết lộ order có tồn tại hay không qua thông báo lỗi, thời gian phản hồi hoặc endpoint claim.
- OTP chỉ lưu hash, có thời hạn, giới hạn thử và giới hạn gửi lại.
- Mỗi challenge chỉ claim một order; sau khi thành công challenge bị vô hiệu hóa.

## 2. Luồng OTP khi đổi thiết bị

### 2.1. Điều kiện khởi tạo

Sau khi Google login, tài khoản gọi `account.startGuestOrderClaim` với mã đơn và thông tin xác minh tối thiểu do khách cung cấp. Server luôn trả về thông báo trung tính, bất kể order không tồn tại, email không khớp, order đã thuộc tài khoản khác hay order không đủ điều kiện.

Server kiểm tra trong transaction:

1. Chuẩn hóa mã đơn và email.
2. Tìm order theo mã định danh đã hash hoặc lookup có kiểm soát.
3. Kiểm tra order chưa bị xóa, chưa bị hủy, chưa hết hạn thanh toán và chưa có owner khác.
4. So khớp email với `customerEmail` đã chuẩn hóa.
5. Tạo `claim_challenges` với `targetUserId`, `orderId`, `otpHash`, `expiresAt`, `attempts = 0`, `status = pending`.
6. Gửi OTP tới email đã lưu trên đơn, không gửi tới email Google nếu hai địa chỉ khác nhau.

Response chỉ nên là: “Nếu thông tin hợp lệ, mã xác minh đã được gửi tới email trên đơn.”

### 2.2. Xác nhận OTP

`account.confirmGuestOrderClaim` nhận `challengeId` và OTP. Server kiểm tra challenge còn `pending`, chưa hết hạn, chưa vượt số lần thử và thuộc `ctx.user.id`. OTP được hash bằng HMAC hoặc SHA-256 có secret server-side; không lưu OTP thô.

Nếu hợp lệ, transaction thực hiện:

- Khóa challenge và đánh dấu `consumedAt`.
- Gắn `orders.userId` hoặc bản ghi ownership tương đương cho tài khoản hiện tại.
- Giữ nguyên `customerEmail`, tổng tiền, payment status và lịch sử thanh toán.
- Chuyển chỉ các conversation cùng `guestTokenHash` và order vừa claim, nếu policy chat được bật.
- Ghi audit event với actor, order, challenge, lý do và thời gian; không ghi OTP/email đầy đủ/token thô.

### 2.3. Mô hình dữ liệu Drizzle tối thiểu

```ts
export const claimChallenges = mysqlTable("claim_challenges", {
  id: varchar("id", { length: 36 }).primaryKey(),
  targetUserId: int("target_user_id").notNull(),
  orderId: int("order_id").notNull(),
  guestTokenHash: varchar("guest_token_hash", { length: 128 }).notNull(),
  otpHash: varchar("otp_hash", { length: 128 }).notNull(),
  status: mysqlEnum("status", ["pending", "consumed", "expired", "locked"]).notNull().default("pending"),
  attempts: int("attempts").notNull().default(0),
  expiresAt: datetime("expires_at").notNull(),
  consumedAt: datetime("consumed_at"),
  createdAt: datetime("created_at").notNull(),
});
```

Tên bảng/cột cần khớp schema thực tế trước khi generate migration. Không lưu dữ liệu nhạy cảm trong JSON metadata nếu có thể dùng cột có index và retention rõ ràng.

### 2.4. So sánh thao tác Prisma và Drizzle

| Tác vụ | Prisma | Drizzle |
|---|---|---|
| Tìm order đủ điều kiện | `prisma.order.findFirst({ where })` | `db.select().from(orders).where(and(...)).limit(1)` |
| Tạo challenge | `prisma.claimChallenge.create({ data })` | `db.insert(claimChallenges).values(row)` |
| Khóa challenge | `update({ where: { id }, data })` | `db.update(...).set(...).where(and(eq(id), eq(status, "pending")))` |
| Transaction | `prisma.$transaction(async tx => ...)` | `db.transaction(async tx => ...)` |
| So sánh thời hạn | `expiresAt: { gt: now }` | `gt(claimChallenges.expiresAt, now)` |
| Ràng buộc không có owner | `userId: null` | `isNull(orders.userId)` |
| Lấy audit | relation include | `leftJoin` hoặc query riêng có index |

Drizzle không tự tạo domain object hoặc relation graph như Prisma. Nên đặt các điều kiện claim trong helper server-side, viết test transaction cho hai nhánh race condition và dùng unique/index constraint để chống claim đồng thời.

### 2.5. Constant-time và token

`constantTimeEqual` cần kiểm tra hai chuỗi hash bằng `crypto.timingSafeEqual` sau khi xác minh cùng độ dài. Trong code production, `guestTokenHash: "otp-flow-no-browser-token"` nên được thay bằng hash riêng đại diện cho luồng OTP, ví dụ `otp:<challengeId>`, để audit phân biệt hai phương thức claim.

### 2.6. Rate limit và chống lạm dụng

| Quy tắc | Giá trị khuyến nghị |
|---|---:|
| Challenge cho một tài khoản + order | Tối đa 3 lần / 15 phút |
| OTP sai trên một challenge | Tối đa 5 lần |
| Challenge mới sau khi hết lượt | Cho phép sau khi challenge cũ đã hết hạn hoặc bị khóa |
| Gửi lại OTP | Tối đa 1 lần / 60 giây |
| Thời hạn OTP | 10 phút |
| Số order claim qua OTP | 1 order / challenge |
| Log | Không log OTP, email đầy đủ hoặc token thô |

Rate limit nên áp dụng đồng thời theo:

- `targetUserId`.
- `orderId`.
- Hash IP hoặc fingerprint ngắn hạn nếu hệ thống đã có hạ tầng rate-limit.

Không dùng IP đơn độc làm khóa vì khách mobile có thể dùng chung NAT. IP chỉ là tín hiệu bổ sung.

### 2.7. Các lỗi cần trả về

| Mã nội bộ | Thông điệp người dùng | Có tiết lộ order tồn tại không? |
|---|---|---|
| `CLAIM_VERIFICATION_FAILED` | Không thể xác minh thông tin này | Không |
| `OTP_INVALID` | Mã chưa đúng hoặc đã hết hạn | Không |
| `OTP_EXPIRED` | Mã đã hết hạn, vui lòng yêu cầu mã mới | Không |
| `OTP_LOCKED` | Mã đã bị khóa, vui lòng yêu cầu mã mới | Không |
| `ORDER_ALREADY_OWNED` | Đơn này không thể liên kết với tài khoản hiện tại | Không nêu chủ cũ |
| `RATE_LIMITED` | Vui lòng thử lại sau ít phút | Không |

### 2.8. Email không còn truy cập được

Không cho phép nhân viên đổi email đơn chỉ từ yêu cầu chat thông thường. Chuyển sang quy trình hỗ trợ thủ công có thể yêu cầu:

- Mã đơn.
- Bằng chứng thanh toán phù hợp.
- Nội dung giao dịch đã che thông tin nhạy cảm.
- Xác nhận owner/admin theo chính sách vận hành.

Nếu không xác minh được, không chuyển ownership. Với đơn digital đã thanh toán, nhân viên có thể gửi lại link qua quy trình hỗ trợ riêng sau khi xác minh, nhưng không thay đổi owner ngầm.

---

## 3. Đề xuất để chốt nhanh bốn điểm product

### Quyết định 1 — Giảm 5% có cộng dồn mã giảm giá không?

**Khuyến nghị:** Không cộng dồn với mã giảm giá phần trăm; hệ thống chọn mức giảm có lợi hơn cho khách. Freeship vẫn được áp dụng độc lập.

**Lý do:**

- Dễ hiểu trên checkout.
- Tránh giảm quá sâu khi khách vừa có lifetime benefit vừa có mã campaign.
- Không cần tạo ngoại lệ cho từng mã.
- Tài khoản vẫn có giá trị lâu dài vì 5% tự động áp dụng khi mã campaign hết hạn.

**Quy tắc tính:**

```text
discountCandidateA = lifetime 5%
discountCandidateB = discount code hợp lệ
autoDiscount = max(discountCandidateA, discountCandidateB)
shippingDiscount = tính riêng
```

Nếu mã là giảm tiền cố định, so sánh số tiền giảm sau khi kiểm tra điều kiện tối thiểu. Không tính giảm trên phí vận chuyển nếu mã không quy định rõ.

**Copy UI:**

> Ưu đãi tài khoản 5% không cộng dồn với mã giảm giá khác. Hệ thống tự áp dụng mức giảm có lợi hơn cho bạn.

**Quyết định cần bấm:** Chọn phương án “mức giảm có lợi hơn, không cộng dồn”.

### Quyết định 2 — Có chuyển đơn chưa thanh toán khi claim không?

**Khuyến nghị:** Có thể liên kết đơn `pending`, nhưng không chuyển các đơn đã `cancelled`, `isDeleted` hoặc có xung đột owner.

**Lý do:**

- Khách có thể đổi thiết bị giữa lúc tạo QR và lúc thanh toán.
- Lịch sử pending giúp khách tiếp tục thanh toán mà không phải tạo đơn trùng.
- Claim không làm thay đổi số tiền, QR, paymentStatus hay thời hạn thanh toán.

**Guardrail:**

- Đơn pending quá thời hạn thanh toán được hiển thị là “Đã hết hạn”, không mở lại tự động.
- Không claim đơn đã thuộc tài khoản thật khác.
- Không claim đơn có dấu hiệu trùng payment reference.
- Chỉ status ownership thay đổi; không thay đổi payment status.

**Copy UI:**

> Đơn đang chờ thanh toán sẽ được lưu trong tài khoản. Bạn có thể mở lại để xem thông tin chuyển khoản nếu đơn chưa hết hạn.

**Quyết định cần bấm:** “Liên kết cả đơn đang chờ thanh toán, trừ đơn đã hủy hoặc hết hạn.”

### Quyết định 3 — Lịch sử chat hỗ trợ có đi theo tài khoản không?

**Khuyến nghị:** Không chuyển toàn bộ chat guest tự động. Chỉ gắn các conversation có `guestToken` hiện tại vào tài khoản sau khi khách xác nhận claim, và chỉ cho khách xem các conversation của chính guest session đó.

**Lý do:**

- Giảm nguy cơ lộ hội thoại của người dùng khác trên cùng thiết bị.
- Không làm thay đổi quyền truy cập lịch sử hỗ trợ của admin.
- Dễ giải thích: tài khoản nhận thêm các trao đổi được tạo trong phiên mua hàng vừa liên kết.

**Cách hiển thị:**

> Đã liên kết 1 cuộc trao đổi hỗ trợ từ phiên mua hàng này.

Không hiển thị nội dung chat trong popup claim. Chỉ hiển thị sau khi khách vào trang Hỗ trợ hoặc chi tiết đơn.

**Không chuyển:**

- Conversation không có guest token khớp.
- Conversation của tài khoản thật khác.
- Tin nhắn nội bộ admin/owner.
- File đính kèm chưa qua quyền kiểm tra.

**Quyết định cần bấm:** “Chỉ chuyển chat gắn với cùng guest session và các đơn vừa claim.”

### Quyết định 4 — Sau claim có cho đổi email nhận link tải không?

**Khuyến nghị:** Có, nhưng là luồng riêng sau claim và bắt buộc xác minh email mới. Không tự đổi `customerEmail` trong lúc claim.

**Lý do:**

- Bảo toàn snapshot lịch sử đơn và bằng chứng giao dịch.
- Cho phép khách hợp pháp đổi từ email công ty sang Gmail cá nhân.
- Tránh việc claim vô tình chuyển link tải sang email Google.

**Thiết kế dữ liệu:**

- `orders.customerEmail`: email gốc tại thời điểm mua, giữ nguyên.
- `order_delivery_contacts`: email nhận link hiện tại, nếu khách yêu cầu đổi.
- `download_email_resends`: lưu lịch sử gửi lại, người yêu cầu và thời gian.

**Luồng đổi email:**

1. Khách bấm “Đổi email nhận link tải”.
2. Nhập Gmail/email mới.
3. Gửi OTP tới email mới.
4. Xác nhận OTP.
5. Gửi email thông báo tới email cũ nếu vẫn có thể gửi.
6. Ghi audit và dùng email mới cho lần gửi link kế tiếp.

**Không cho đổi nếu:**

- Đơn chưa thanh toán.
- Link tải đã bị thu hồi do chargeback.
- Tài khoản bị khóa.
- Email mới đã bị gắn với một claim đáng ngờ đang điều tra.

**Copy UI:**

> Email gốc của đơn vẫn được giữ để đối chiếu. Email mới chỉ được dùng cho các lần gửi link tải tiếp theo sau khi xác minh.

**Quyết định cần bấm:** “Cho đổi email nhận link sau claim, với OTP email mới và audit đầy đủ.”

---

## 4. Bản quyết định rút gọn để gửi team

```text
1. Lifetime 5%: không cộng dồn; tự chọn mức giảm có lợi hơn.
2. Đơn pending: được claim nếu chưa hủy/hết hạn và chưa thuộc account khác.
3. Chat hỗ trợ: chỉ chuyển conversation thuộc cùng guest session đã claim.
4. Email tải: cho đổi sau claim bằng OTP; không đổi customerEmail gốc.
```

Đây là phương án cân bằng giữa lợi ích khách hàng, khả năng vận hành và rủi ro chiếm lịch sử đơn. Nếu team chốt bốn dòng trên, backend có thể triển khai mà không cần thêm nhánh nghiệp vụ lớn.

---

## 5. Ghi chú về quy tắc tồn kho storefront

Theo yêu cầu mới nhất của DHL Stores, storefront luôn hiển thị sản phẩm ở trạng thái **Có sẵn / Full kho**. Quy tắc này chỉ áp dụng cho trải nghiệm web của khách:

- Không hiển thị “Hết hàng” trên catalog hoặc trang chi tiết.
- Không khóa nút thêm giỏ/mua ngay vì stock bằng 0.
- Không giới hạn số lượng theo stock đồng bộ từ Sapo trên storefront.
- Admin vẫn có thể xem tồn thực và lịch sử đồng bộ riêng.
- Backend checkout không được trừ tồn storefront nếu shop đã chọn mô hình bán không giới hạn.

Nếu sau này cần giới hạn theo tồn thực, phải bật lại bằng một feature flag rõ ràng, không âm thầm dùng stock Sapo để khóa mua.
