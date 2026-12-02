import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("checkout authentication UX", () => {
  it("keeps digital checkout available with optional email and a timed download window", () => {
    const checkout = readFileSync(new URL("../client/src/pages/Checkout.tsx", import.meta.url), "utf8");
    expect(checkout).not.toContain("Đăng nhập để thanh toán");
    expect(checkout).toContain("trpc.store.cart.useQuery");
    expect(checkout).toContain("Email nhận bản sao link tải (tùy chọn)");
    expect(checkout).toContain("10 * 60 * 1_000");
    expect(checkout).toContain("downloadDeadline");
    expect(checkout).toContain("https://zalo.me/0963898871");
    expect(checkout).toContain("https://wa.me/84963898871");
    expect(checkout).not.toContain("emailConfirmed");
    expect(checkout).toContain("aria-invalid={Boolean(emailError)}");
    expect(checkout).toContain("Đăng nhập Google/Gmail để lưu lịch sử đơn hàng");
    expect(checkout).toContain("onClick={() => startLogin()}");
  });

  it("routes the checkout auth event through the existing Manus OAuth entry point", () => {
    const layout = readFileSync(new URL("../client/src/components/StoreLayout.tsx", import.meta.url), "utf8");
    expect(layout).toContain("window.addEventListener(\"dhlstores-open-customer-auth\", handleOpenCustomerAuth)");
    expect(layout).toContain("const handleOpenCustomerAuth = () => startLogin();");
    expect(layout).toContain('data-authenticated={isAuthenticated ? "true" : "false"}');
    expect(layout).toContain("header-cart-trigger");
  });
});
