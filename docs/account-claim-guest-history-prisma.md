# Backend reference: `account.claimGuestHistory` bằng TypeScript/Prisma

> Đây là mã nguồn tham chiếu dùng Prisma. DHL Stores hiện chạy Drizzle ORM/MySQL; không copy file này trực tiếp vào production nếu chưa chuyển đổi query sang Drizzle.

## 1. Quy tắc nghiệp vụ

- Khách guest vẫn mua được mà không cần tài khoản.
- Claim tự động chỉ được phép khi request có `guestToken` hợp lệ từ cookie HttpOnly hiện tại.
- Không tự động gom lịch sử chỉ vì email Google trùng email đơn hàng.
- Mỗi đơn chỉ được chuyển từ guest owner sang account owner; không chuyển đơn đã thuộc tài khoản thật khác.
- Claim phải idempotent: gọi lại nhiều lần không tạo bản ghi trùng và không thay đổi tổng tiền/trạng thái thanh toán.
- Tài khoản Google được cấp benefit `lifetime_5_percent` độc lập với việc có claim được đơn hay không.
- `customerEmail` của đơn được giữ nguyên. Email tài khoản chỉ là danh tính truy cập lịch sử.

## 2. Prisma schema tối thiểu

```prisma
enum UserRole {
  user
  admin
  owner
}

enum UserStatus {
  active
  blocked
}

enum LoginMethod {
  guest
  google
  local
}

enum OrderPaymentStatus {
  pending
  paid
}

enum BenefitStatus {
  active
  revoked
}

enum AuditAction {
  PREVIEW_GUEST_CLAIM
  CLAIM_GUEST_ORDERS
  CLAIM_GUEST_CONFLICT
  GRANT_LIFETIME_DISCOUNT
}

model User {
  id                    Int                    @id @default(autoincrement())
  openId                String                 @unique @db.VarChar(64)
  email                 String?                @unique @db.VarChar(320)
  emailVerified         Boolean                @default(false)
  name                  String?
  loginMethod           LoginMethod?
  role                  UserRole               @default(user)
  status                UserStatus             @default(active)
  createdAt             DateTime               @default(now())
  updatedAt             DateTime               @updatedAt
  orders                Order[]
  benefits              CustomerBenefit[]
  guestClaims           GuestOrderClaim[]       @relation("ClaimingUser")
  guestClaimsFrom       GuestOrderClaim[]       @relation("GuestUser")
}

model Order {
  id                    Int                    @id @default(autoincrement())
  userId                Int
  orderCode             String                 @unique @db.VarChar(64)
  totalAmount           Decimal                @db.Decimal(12, 2)
  paymentStatus         OrderPaymentStatus     @default(pending)
  customerEmail         String?                @db.VarChar(320)
  isDeleted             Boolean                @default(false)
  createdAt             DateTime               @default(now())
  updatedAt             DateTime               @updatedAt
  user                  User                   @relation(fields: [userId], references: [id])
  claim                 GuestOrderClaim?

  @@index([userId, isDeleted, createdAt])
  @@index([customerEmail])
}

model GuestOrderClaim {
  id                    Int       @id @default(autoincrement())
  orderId               Int       @unique
  guestUserId           Int
  claimingUserId        Int
  guestTokenHash        String    @db.Char(64)
  previousCustomerEmail String?   @db.VarChar(320)
  emailMatch            Boolean   @default(false)
  claimedAt             DateTime  @default(now())
  order                 Order     @relation(fields: [orderId], references: [id])
  guestUser             User      @relation("GuestUser", fields: [guestUserId], references: [id])
  claimingUser          User      @relation("ClaimingUser", fields: [claimingUserId], references: [id])

  @@index([guestUserId, claimingUserId])
  @@index([guestTokenHash])
}

model CustomerBenefit {
  id                    Int           @id @default(autoincrement())
  userId                Int
  benefitCode           String        @db.VarChar(64)
  discountRateBps       Int           // 500 = 5.00%
  status                BenefitStatus @default(active)
  source                String?       @db.VarChar(64)
  grantedAt             DateTime      @default(now())
  revokedAt             DateTime?
  user                  User          @relation(fields: [userId], references: [id])

  @@unique([userId, benefitCode])
  @@index([userId, status])
}

model AccountAuditLog {
  id              Int         @id @default(autoincrement())
  actorUserId     Int
  action          AuditAction
  guestUserId     Int?
  metadataJson    Json?
  createdAt       DateTime    @default(now())

  @@index([actorUserId, action, createdAt])
}
```

Nếu hệ thống cần giữ lịch sử liên kết sau khi đổi `orders.userId`, `GuestOrderClaim` là bắt buộc. Không nên chỉ dựa vào `updatedAt` hoặc một cờ không có audit.

## 3. Context và helper bảo mật

```ts
import crypto from "node:crypto";
import { TRPCError } from "@trpc/server";
import { Prisma, PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();

export function hashGuestToken(token: string): string {
  if (!/^[a-f0-9]{32,96}$/.test(token)) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "Phiên khách không hợp lệ" });
  }
  return crypto.createHash("sha256").update(token, "utf8").digest("hex");
}

export function guestOpenIdFromToken(token: string): string {
  return `guest:${hashGuestToken(token).slice(0, 55)}`;
}

function normalizeEmail(email: string | null | undefined): string | null {
  const value = email?.trim().toLowerCase();
  return value && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value) ? value : null;
}

function maskEmail(email: string | null): string | null {
  if (!email) return null;
  const [local, domain] = email.split("@");
  if (!domain) return null;
  return `${local.slice(0, 2)}***@${domain}`;
}
```

## 4. Kết quả preview dùng cho UI

Endpoint preview không đổi dữ liệu. Nó trả về nhóm đơn thuộc đúng cookie guest hiện tại và nêu rõ email lệch nếu có.

```ts
type ClaimPreview = {
  guestUserId: number;
  accountUserId: number;
  lifetimeDiscountRate: number;
  orders: Array<{
    id: number;
    orderCode: string;
    createdAt: Date;
    totalAmount: string;
    paymentStatus: string;
    customerEmail: string | null;
    emailMatch: boolean;
    emailMismatch: boolean;
  }>;
  conflictCount: number;
};
```

## 5. Service: preview guest history

```ts
export async function previewGuestHistoryClaim(params: {
  accountUserId: number;
  guestToken: string;
}): Promise<ClaimPreview> {
  const guestOpenId = guestOpenIdFromToken(params.guestToken);
  const tokenHash = hashGuestToken(params.guestToken);

  const [account, guest] = await Promise.all([
    prisma.user.findUnique({ where: { id: params.accountUserId } }),
    prisma.user.findUnique({ where: { openId: guestOpenId } }),
  ]);

  if (!account || account.status !== "active") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Tài khoản không hoạt động" });
  }
  if (!guest || guest.loginMethod !== "guest") {
    return {
      guestUserId: 0,
      accountUserId: account.id,
      lifetimeDiscountRate: 5,
      orders: [],
      conflictCount: 0,
    };
  }

  const accountEmail = normalizeEmail(account.email);
  const orders = await prisma.order.findMany({
    where: {
      userId: guest.id,
      isDeleted: false,
      claim: null,
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      orderCode: true,
      createdAt: true,
      totalAmount: true,
      paymentStatus: true,
      customerEmail: true,
    },
  });

  const result = orders.map(order => {
    const orderEmail = normalizeEmail(order.customerEmail);
    return {
      id: order.id,
      orderCode: order.orderCode,
      createdAt: order.createdAt,
      totalAmount: order.totalAmount.toFixed(2),
      paymentStatus: order.paymentStatus,
      customerEmail: maskEmail(orderEmail),
      emailMatch: Boolean(accountEmail && orderEmail && accountEmail === orderEmail),
      emailMismatch: Boolean(accountEmail && orderEmail && accountEmail !== orderEmail),
    };
  });

  await prisma.accountAuditLog.create({
    data: {
      actorUserId: account.id,
      action: "PREVIEW_GUEST_CLAIM",
      guestUserId: guest.id,
      metadataJson: { tokenHash, orderCount: result.length },
    },
  });

  return {
    guestUserId: guest.id,
    accountUserId: account.id,
    lifetimeDiscountRate: 5,
    orders: result,
    conflictCount: 0,
  };
}
```

`tokenHash` chỉ dùng audit/debug nội bộ. Không trả token hash hoặc guest user ID cho trình duyệt.

## 6. Service: claim có transaction và idempotency

```ts
export async function claimGuestHistory(params: {
  accountUserId: number;
  guestToken: string;
  orderIds: number[];
}): Promise<{
  claimedCount: number;
  skippedCount: number;
  conflictOrderIds: number[];
  lifetimeDiscountRate: number;
}> {
  const tokenHash = hashGuestToken(params.guestToken);
  const guestOpenId = guestOpenIdFromToken(params.guestToken);
  const requestedIds = [...new Set(params.orderIds)].filter(Number.isInteger);

  if (requestedIds.length > 100) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "Mỗi lần chỉ liên kết tối đa 100 đơn" });
  }

  return prisma.$transaction(async tx => {
    const account = await tx.user.findUnique({ where: { id: params.accountUserId } });
    const guest = await tx.user.findUnique({ where: { openId: guestOpenId } });

    if (!account || account.status !== "active") {
      throw new TRPCError({ code: "FORBIDDEN", message: "Tài khoản không hoạt động" });
    }
    if (!guest || guest.loginMethod !== "guest") {
      await grantLifetimeBenefit(tx, account.id);
      return { claimedCount: 0, skippedCount: 0, conflictOrderIds: [], lifetimeDiscountRate: 5 };
    }

    const orders = await tx.order.findMany({
      where: { id: { in: requestedIds }, isDeleted: false },
      select: { id: true, userId: true, customerEmail: true },
    });

    const conflictOrderIds = orders
      .filter(order => order.userId !== guest.id && order.userId !== account.id)
      .map(order => order.id);

    if (conflictOrderIds.length > 0) {
      await tx.accountAuditLog.create({
        data: {
          actorUserId: account.id,
          action: "CLAIM_GUEST_CONFLICT",
          guestUserId: guest.id,
          metadataJson: { conflictOrderIds },
        },
      });
    }

    const claimableIds = orders
      .filter(order => order.userId === guest.id)
      .map(order => order.id);

    let claimedCount = 0;
    let skippedCount = 0;

    for (const order of orders) {
      if (!claimableIds.includes(order.id)) {
        skippedCount += 1;
        continue;
      }

      // updateMany + điều kiện userId tạo idempotency và chống TOCTOU.
      const updated = await tx.order.updateMany({
        where: { id: order.id, userId: guest.id, isDeleted: false },
        data: { userId: account.id },
      });

      if (updated.count !== 1) {
        skippedCount += 1;
        continue;
      }

      await tx.guestOrderClaim.create({
        data: {
          orderId: order.id,
          guestUserId: guest.id,
          claimingUserId: account.id,
          guestTokenHash: tokenHash,
          previousCustomerEmail: normalizeEmail(order.customerEmail),
          emailMatch: normalizeEmail(account.email) === normalizeEmail(order.customerEmail),
        },
      });
      claimedCount += 1;
    }

    await grantLifetimeBenefit(tx, account.id);
    await tx.accountAuditLog.create({
      data: {
        actorUserId: account.id,
        action: "CLAIM_GUEST_ORDERS",
        guestUserId: guest.id,
        metadataJson: { requestedIds, claimedCount, skippedCount, conflictOrderIds },
      },
    });

    return { claimedCount, skippedCount, conflictOrderIds, lifetimeDiscountRate: 5 };
  }, {
    isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
    maxWait: 5_000,
    timeout: 15_000,
  });
}

async function grantLifetimeBenefit(
  tx: Prisma.TransactionClient,
  userId: number,
) {
  await tx.customerBenefit.upsert({
    where: { userId_benefitCode: { userId, benefitCode: "lifetime_5_percent" } },
    create: {
      userId,
      benefitCode: "lifetime_5_percent",
      discountRateBps: 500,
      source: "google_account",
      status: "active",
    },
    update: {
      status: "active",
      discountRateBps: 500,
      revokedAt: null,
    },
  });

  return tx.customerBenefit.findUniqueOrThrow({
    where: { userId_benefitCode: { userId, benefitCode: "lifetime_5_percent" } },
  });
}
```

## 7. tRPC router

```ts
const protectedProcedure = publicProcedure.use(async ({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Vui lòng đăng nhập" });
  }
  return next({ ctx: { ...ctx, user: ctx.user } });
});

export const accountRouter = router({
  previewGuestHistory: protectedProcedure.query(({ ctx }) =>
    previewGuestHistoryClaim({
      accountUserId: ctx.user.id,
      guestToken: ctx.guestToken,
    }),
  ),

  claimGuestHistory: protectedProcedure
    .input(z.object({
      orderIds: z.array(z.number().int().positive()).max(100),
    }))
    .mutation(({ ctx, input }) =>
      claimGuestHistory({
        accountUserId: ctx.user.id,
        guestToken: ctx.guestToken,
        orderIds: input.orderIds,
      }),
    ),
});
```

## 8. OAuth callback nên làm gì

Không nên chuyển đơn trực tiếp trong OAuth callback. Callback chỉ:

1. Xác thực Google.
2. Upsert user.
3. Cấp session cookie.
4. Redirect về `/account/link-guest` hoặc trang trước đó.

Frontend sau khi `auth.me` hoàn tất gọi `previewGuestHistory`, hiển thị xác nhận và chỉ gọi `claimGuestHistory` khi khách bấm đồng ý. Cách này tránh việc đăng nhập vô tình thay đổi lịch sử đơn.

## 9. Email Google khác email đơn guest

Ví dụ:

```text
Email tài khoản Google: customer@gmail.com
Email trên đơn guest: work@company.vn
```

UI phải hiển thị:

> Email tài khoản Google của bạn là `cu***@gmail.com`, nhưng một số đơn dùng email `wo***@company.vn`.
>
> Chúng tôi vẫn tìm thấy các đơn được tạo trên thiết bị này. Việc liên kết không thay đổi email nhận link tải hoặc email xuất hóa đơn của đơn.

Có hai nhóm đơn:

- `emailMatch = true`: có thể chọn sẵn.
- `emailMismatch = true`: không chọn sẵn; khách phải tích xác nhận riêng.

Checkbox:

> Tôi xác nhận các đơn được chọn là của tôi dù email trên đơn khác email tài khoản Google.

Nút xác nhận:

> Liên kết các đơn đã chọn

### Chính sách an toàn

- Cùng guest cookie + khách chủ động xác nhận: cho phép liên kết.
- Chỉ trùng email nhưng không có guest cookie: không tự động liên kết.
- Khác cookie + khác email: yêu cầu mã đơn và xác minh email một lần.
- Khách không xác minh được email: chỉ cho gửi yêu cầu hỗ trợ, không chuyển ownership.
- Không thay đổi `customerEmail` sau claim.
- Không gửi link tải sang email Google nếu khách chưa yêu cầu đổi email.

### Fallback thiết bị khác

Tạo endpoint riêng, không dùng claim tự động:

```ts
account.startOrderClaimVerification({
  orderCode: "DHL-ABC123",
  email: "work@company.vn",
})
```

Backend gửi mã OTP tới `customerEmail` đã lưu trên đơn. Sau khi xác minh:

```ts
account.confirmOrderClaimVerification({
  challengeId,
  otp,
})
```

Chỉ khi OTP hợp lệ mới chuyển một đơn cụ thể sang tài khoản. Không cho nhập danh sách order ID tùy ý.

## 10. Test cases bắt buộc

```ts
describe("account.claimGuestHistory", () => {
  it("claims only orders belonging to current guest token");
  it("is idempotent on repeated requests");
  it("does not claim an order owned by another account");
  it("keeps customerEmail unchanged");
  it("grants lifetime_5_percent even when there are no guest orders");
  it("requires explicit confirmation for mismatched order email");
  it("does not claim by email alone without current guest token");
  it("handles two concurrent claim requests safely");
  it("does not claim deleted orders");
  it("does not change paymentStatus or totalAmount");
});
```

## 11. Chuyển sang Drizzle trong DHL Stores

Khi đưa vào production, giữ nguyên nghiệp vụ trên nhưng chuyển các phần sau:

- `Prisma.$transaction` → `connection.transaction(async transaction => ...)`.
- `User.openId` → `users.openId`.
- Guest identity → `guest:${sha256(token).slice(0, 55)}`.
- `Order.userId` → `orders.userId`.
- `isDeleted` → `orders.isDeleted`.
- Thêm bảng `guest_order_claims`, `customer_benefits`, `account_audit_logs` trong `drizzle/schema.ts`.
- Chạy `pnpm drizzle-kit generate`, đọc SQL, sau đó apply qua quy trình WebDev; không migrate mù quáng.
