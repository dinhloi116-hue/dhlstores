import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("checkout authentication UX", () => {
  it("keeps checkout available without a forced sign-in screen", () => {
    const checkout = readFileSync(new URL("../client/src/pages/Checkout.tsx", import.meta.url), "utf8");
    expect(checkout).not.toContain("Đăng nhập để thanh toán");
    expect(checkout).toContain("trpc.store.cart.useQuery");
    expect(checkout).toContain("hasDigitalItems");
    expect(checkout).toContain("@gmail\\.com");
    expect(checkout).toContain("Gmail nhận link tải tự động");
    expect(checkout).toContain("emailConfirmed");
    expect(checkout).toContain("Tiếp tục chọn phương thức thanh toán");
    expect(checkout).toContain("Nhập và xác nhận Gmail để tiếp tục chọn phương thức thanh toán.");
    expect(checkout).toContain("aria-invalid={Boolean(emailError)}");
    expect(checkout).toContain("Gmail đã thay đổi. Vui lòng xác nhận lại trước khi thanh toán.");
    expect(checkout).toContain("rememberGmail(shipping.email)");
    expect(checkout).toContain("getRememberedGmail()");
  });
  it("routes the checkout auth event through the existing Manus OAuth entry point", () => {
    const layout = readFileSync(new URL("../client/src/components/StoreLayout.tsx", import.meta.url), "utf8");
    expect(layout).toContain("window.addEventListener(\"dhlstores-open-customer-auth\", handleOpenCustomerAuth)");
    expect(layout).toContain("const handleOpenCustomerAuth = () => startLogin();");
  });
});
