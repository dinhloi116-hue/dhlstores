import { afterEach, describe, expect, it } from "vitest";
import { vi } from "vitest";
import { appRouter } from "./routers";
import { bulkSetInventory, confirmManualPayment, confirmSePayPayment, createProduct, createProductVariant, DOWNLOAD_ACCESS_WINDOW_MS, getDownloadEmailResendHistory, getInstantDownloadsForOrder, getOrders, getOrCreateGuestUser, getPaidDownloadsForUser, getProductVariants, getSpxShippingFee, isDownloadAccessActive, replaceProductWholesaleTiers, resendOrderPaidEmail, saveProductDownloadLink, updatePaidOrderDownloadEmail } from "./db";
import type { TrpcContext } from "./_core/context";
import { ENV } from "./_core/env";

function createOwnerContext(): TrpcContext {
  return { ...createMockContext(), user: { ...createMockContext().user!, role: "owner" as const } };
}

function createMockContext(): TrpcContext {
  const user = {
    id: 1,
    openId: "test-user-123",
    email: "test@dhlstores.vn",
    name: "Test User DHL",
    loginMethod: "manus",
    role: "user" as const,
    status: "active" as const,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    guestToken: "b".repeat(48),
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

function createGuestContext(token = "a".repeat(48)): TrpcContext {
  return { ...createMockContext(), user: null, guestToken: token };
}

function mockResend(status = 200) {
  const previousApiKey = ENV.resendApiKey;
  const previousFromEmail = ENV.resendFromEmail;
  ENV.resendApiKey = "re_test_order_confirmation";
  ENV.resendFromEmail = "DHL Stores <no-reply@example.com>";
  const fetchMock = vi.fn(async (..._args: any[]) => new Response(JSON.stringify({ id: "email-test" }), { status }));
  vi.stubGlobal("fetch", fetchMock);
  return {
    fetchMock,
    restore: () => {
      ENV.resendApiKey = previousApiKey;
      ENV.resendFromEmail = previousFromEmail;
      vi.unstubAllGlobals();
    },
  };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("DHL Stores Digital Hub API & Checkout Flow", () => {
  it("fetches digital and physical categories successfully", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const categories = await caller.store.categories();
    expect(categories).toBeDefined();
    expect(categories.length).toBe(14);
    expect(categories[0]?.name).toContain("Font Chữ");
    expect(categories.map(category => category.slug)).toEqual(expect.arrayContaining([
      "quan-ao-bong-da",
      "patch-tay",
      "nameset-chong-nhiem",
    ]));
  });

  it("filters the physical catalog without leaking digital products", async () => {
    const caller = appRouter.createCaller(createMockContext());
    const products = await caller.store.products({ type: "physical" });
    expect(products.every(product => product.type === "physical")).toBe(true);
    expect(products.some(product => product.type === "digital")).toBe(false);
  });

  it("handles cart and checkout successfully without physical shipping", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    // Add to cart
    const addRes = await caller.store.addToCart({
      productId: 1,
      quantity: 1,
    });
    expect(addRes.success).toBe(true);

    // Get cart
    const cart = await caller.store.cart();
    expect(cart.length).toBe(1);
    expect(cart[0]?.productId).toBe(1);

    // Checkout
    const checkoutRes = await caller.store.checkout({ acceptedTerms: true,
      totalAmount: 250000,
      email: "digital.checkout@gmail.com",
      items: [
        {
          productId: 1,
          quantity: 1,
          price: 250000,
        }
      ]
    });
    expect(checkoutRes.success).toBe(true);
    expect(checkoutRes.orderId).toBeDefined();

    // A new order must remain locked until a matching SePay payment arrives.
    expect(checkoutRes.orderCode).toMatch(/^DHL/);
    let orders = await caller.store.orders();
    expect(orders[0]?.paymentStatus).toBe("pending");
    expect(orders[0]?.items?.[0]?.product?.fileUrl).toBeUndefined();
    await saveProductDownloadLink(1, "https://drive.google.com/file/d/test-resource/view");
    expect(await getPaidDownloadsForUser(1)).toHaveLength(0);

    const confirmation = await confirmSePayPayment({
      providerTransactionId: "sepay-test-001",
      transferAmount: 250000,
      transferContent: `SEVQR ${checkoutRes.orderCode}`,
      gateway: "VietinBank",
      paymentReference: "FT-TEST-001",
    });
    expect(confirmation.success).toBe(true);

    orders = await caller.store.orders();
    expect(orders[0]?.paymentStatus).toBe("paid");
    // Paid order summaries must not bypass the time-limited download endpoint.
    expect(orders[0]?.items?.[0]?.product?.fileUrl).toBeUndefined();
    const downloads = await getPaidDownloadsForUser(1);
    expect(downloads[0]?.driveUrl).toBe("https://drive.google.com/file/d/test-resource/view");
  });

  it("tops up wallet through SePay once and pays an order atomically from the balance", async () => {
    const caller = appRouter.createCaller(createMockContext());
    const before = Number((await caller.store.walletSummary()).balance);
    const topup = await caller.store.createWalletTopup({ acceptedTerms: true, amount: 300000 });
    expect(topup.topupCode).toMatch(/^DHLW/);
    expect(topup.qrUrl).toContain(topup.topupCode);

    const webhook = { providerTransactionId: `wallet-${Date.now()}`, transferAmount: 300000, transferContent: `SEVQR ${topup.topupCode}`, gateway: "VietinBank", paymentReference: "WALLET-TEST" };
    await expect(confirmSePayPayment(webhook)).resolves.toEqual({ success: true });
    await expect(confirmSePayPayment(webhook)).resolves.toEqual({ success: true, alreadyProcessed: true });
    expect(Number((await caller.store.walletSummary()).balance)).toBe(before + 300000);

    const paidOrder = await caller.store.checkout({ acceptedTerms: true, totalAmount: 0, email: "wallet.digital@gmail.com", items: [{ productId: 1, quantity: 1, price: 0 }], paymentMethod: "wallet_balance" });
    expect(paidOrder).toMatchObject({ paymentFlow: "wallet_balance", paymentStatus: "paid", paymentMethod: "wallet_balance" });
    const after = await caller.store.walletSummary();
    expect(Number(after.balance)).toBe(before + 300000 - paidOrder.totalAmount);
    expect(after.topups.find(item => item.topupCode === topup.topupCode)).toMatchObject({ status: "paid", providerTransactionId: webhook.providerTransactionId });
    expect(after.movements.some(item => item.reason.includes(topup.topupCode))).toBe(true);
    expect(after.movements.some(item => item.reason.includes(paidOrder.orderCode) && Number(item.amount) < 0)).toBe(true);
  });

  it("calculates checkout from the server-side 2,000 VND product price", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const suffix = Date.now().toString(36);
    const product = await createProduct({
      name: `Sản phẩm giá kiểm thử ${suffix}`,
      slug: `gia-kiem-thu-${suffix}`,
      description: "Kiểm thử giá do máy chủ xác thực",
      price: "2000",
      categoryId: 1,
      image: "generated:price-test",
      isActive: true,
    });

    const checkout = await caller.store.checkout({ acceptedTerms: true,
      totalAmount: 999999,
      email: "price.digital@gmail.com",
      items: [{ productId: product!.id, quantity: 1, price: 999999 }],
    });
    expect(checkout.totalAmount).toBe(2000);
  });

  it("creates a VietinBank SePay QR for a digital product and unlocks downloads after automatic reconciliation", async () => {
    const customerCtx = createMockContext();
    const customerCaller = appRouter.createCaller(customerCtx);
    const directOrder = await customerCaller.store.quickCheckout({ acceptedTerms: true,
      email: "direct.digital@gmail.com",
      item: { productId: 1, quantity: 1 },
    });
    expect(directOrder.orderCode).toMatch(/^DHL/);
    expect(directOrder.totalAmount).toBe(250000);
    expect(directOrder.paymentFlow).toBe("sepay_vietinbank");

    await saveProductDownloadLink(1, "https://drive.google.com/file/d/direct-qr-resource/view");
    await expect(confirmSePayPayment({ providerTransactionId: "sepay-digital-qr", transferAmount: directOrder.totalAmount, transferContent: `SEVQR ${directOrder.orderCode}`, gateway: "VietinBank", paymentReference: "DIGITAL-QR" })).resolves.toMatchObject({ success: true });

    const orders = await customerCaller.store.orders();
    expect(orders.find(order => order.id === directOrder.orderId)).toMatchObject({ paymentStatus: "paid", status: "completed" });
    expect(await customerCaller.store.instantDownloads({ orderId: directOrder.orderId })).toMatchObject([{ driveUrl: "https://drive.google.com/file/d/direct-qr-resource/view" }]);
  });

  it("limits in-site download access to seven days after payment", () => {
    const now = Date.UTC(2026, 7, 13, 0, 0, 0);
    expect(isDownloadAccessActive(new Date(now - 7 * 24 * 60 * 60 * 1_000 + 1), now)).toBe(true);
    expect(isDownloadAccessActive(new Date(now - 7 * 24 * 60 * 60 * 1_000), now)).toBe(false);
  });

  it("calculates SPX shipping by total weight, rounding each additional kilogram up", () => {
    expect(getSpxShippingFee(0)).toBe(20_000);
    expect(getSpxShippingFee(1_000)).toBe(20_000);
    expect(getSpxShippingFee(1_001)).toBe(30_000);
    expect(getSpxShippingFee(2_000)).toBe(30_000);
    expect(getSpxShippingFee(2_001)).toBe(40_000);
  });

  it("charges SPX only for physical items in a mixed digital and physical order", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const suffix = `mixed-spx-${Date.now().toString(36)}`;
    const physical = await createProduct({ name: `Áo SPX ${suffix}`, slug: `ao-spx-${suffix}`, description: "Kiểm thử đơn hỗn hợp", price: "100000", categoryId: 11, image: "generated:mixed-spx", stock: 5, weightGrams: "1100", featured: false, isActive: true });
    const variant = await createProductVariant({ productId: physical!.id, size: "L", color: "Đen", sku: `MIX-${suffix}`, priceAdjustment: "0", stock: 5, isActive: true });
    const digital = await createProduct({ name: `Tài nguyên số ${suffix}`, slug: `tai-nguyen-so-${suffix}`, description: "Kiểm thử đơn hỗn hợp", price: "2000", categoryId: 1, image: "generated:mixed-digital", stock: 0, featured: false, isActive: true });

    const checkout = await caller.store.checkout({ acceptedTerms: true,
      totalAmount: 0,
      email: "mixed.digital@gmail.com",
      items: [{ productId: physical!.id, variantId: variant!.id, quantity: 1, price: 0 }, { productId: digital!.id, quantity: 1, price: 0 }],
      shipping: { name: "Nguyễn Văn Test", phone: "0900000000", address: "1 Đường Kiểm Thử, TP.HCM" },
    });

    // Only one digital item. The two-item discount applies to the shirt alone.
    const mixedTotal = 100000 * 0.9 + 2000 + 25000;
    expect(checkout).toMatchObject({ totalAmount: mixedTotal, shippingFee: 25000, paymentFlow: "manual_techcombank" });
    const order = (await caller.store.orders()).find(item => item.id === checkout.orderId);
    expect(order).toMatchObject({ shippingWeightGrams: 1100, shippingFee: "25000.00", hasPhysicalItems: true });
    expect(order?.items).toEqual(expect.arrayContaining([expect.objectContaining({ productId: physical!.id, weightGrams: 1100 }), expect.objectContaining({ productId: digital!.id, weightGrams: 0 })]));
  });

  it("does not return instant download links for a digital order after seven days", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const checkout = await caller.store.checkout({ acceptedTerms: true, totalAmount: 0, email: "expired.second.digital@gmail.com", items: [{ productId: 3, quantity: 1, price: 0 }] });
    await saveProductDownloadLink(3, "https://drive.google.com/file/d/limited-window/view");
    await confirmSePayPayment({ providerTransactionId: `sepay-window-${checkout.orderId}`, transferAmount: checkout.totalAmount, transferContent: `SEVQR ${checkout.orderCode}`, gateway: "VietinBank", paymentReference: "WINDOW-TEST" });

    expect(await getInstantDownloadsForOrder(1, checkout.orderId)).toHaveLength(1);
    expect(await caller.store.instantDownloads({ orderId: checkout.orderId })).toHaveLength(1);
    const order = (await caller.store.orders()).find(item => item.id === checkout.orderId);
    expect(await getInstantDownloadsForOrder(1, checkout.orderId, (order!.paymentConfirmedAt?.getTime() ?? 0) + DOWNLOAD_ACCESS_WINDOW_MS)).toHaveLength(0);

    const dateNowSpy = vi.spyOn(Date, "now").mockReturnValue((order!.paymentConfirmedAt?.getTime() ?? 0) + DOWNLOAD_ACCESS_WINDOW_MS);
    try {
      expect(await caller.store.instantDownloads({ orderId: checkout.orderId })).toHaveLength(0);
    } finally {
      dateNowSpy.mockRestore();
    }
  });

  it("adds a physical variant, includes shipping, and moves the paid order to processing", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const suffix = Date.now().toString(36);
    const product = await createProduct({
      name: `Áo bóng đá ${suffix}`,
      slug: `ao-bong-da-${suffix}`,
      description: "Sản phẩm vật lý thử nghiệm",
      price: "100000",
      categoryId: 11,
      image: "generated:physical-cover",
      stock: 5,
      featured: true,
      isActive: true,
    });
    const variant = await createProductVariant({ productId: product!.id, size: "L", color: "Đỏ", sku: `TEST-${suffix}`, priceAdjustment: "5000", stock: 3, isActive: true });

    await caller.store.addToCart({ productId: product!.id, variantId: variant!.id, quantity: 1 });
    const checkout = await caller.store.checkout({ acceptedTerms: true,
      totalAmount: 0,
      items: [{ productId: product!.id, variantId: variant!.id, quantity: 1, price: 0 }],
      shipping: { name: "Nguyễn Văn Test", phone: "0900000000", address: "1 Đường Kiểm Thử, TP.HCM" },
    });

    expect(checkout.totalAmount).toBe(130000);
    expect((await getProductVariants(product!.id))[0]?.stock).toBe(3);
    expect(checkout.paymentFlow).toBe("manual_techcombank");
    await expect(confirmSePayPayment({ providerTransactionId: `sepay-reject-physical-${suffix}`, transferAmount: 130000, transferContent: `SEVQR ${checkout.orderCode}`, gateway: "VietinBank", paymentReference: `REJECT-PHYSICAL-${suffix}` })).resolves.toEqual({ success: false, reason: "No matching pending order" });
    const confirmation = await confirmManualPayment(checkout.orderId, 1);
    expect(confirmation.success).toBe(true);
    const orders = await caller.store.orders();
    expect(orders[0]).toMatchObject({ id: checkout.orderId, paymentStatus: "paid", status: "processing", hasPhysicalItems: true, shippingFee: "25000.00" });
    expect((await getProductVariants(product!.id))[0]?.stock).toBe(3);
  });

  it("applies the highest eligible wholesale tier to the server-verified unit price", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const suffix = `wholesale-${Date.now().toString(36)}`;
    const product = await createProduct({ name: `Patch giá sỉ ${suffix}`, slug: `patch-gia-si-${suffix}`, description: "Kiểm thử giá sỉ theo số lượng", price: "100000", categoryId: 12, image: "generated:wholesale-cover", stock: 20, featured: false, isActive: true });
    const variant = await createProductVariant({ productId: product!.id, size: "Chuẩn", color: "Vàng", sku: `WHOLESALE-${suffix}`, priceAdjustment: "5000", stock: 20, isActive: true });
    await replaceProductWholesaleTiers({ productId: product!.id, tiers: [{ minQuantity: 5, unitPrice: "80000" }, { minQuantity: 10, unitPrice: "70000" }] });

    await expect(caller.store.productWholesaleTiers({ productId: product!.id })).resolves.toEqual(expect.arrayContaining([expect.objectContaining({ minQuantity: 5, unitPrice: "80000.00" }), expect.objectContaining({ minQuantity: 10, unitPrice: "70000.00" })]));
    const checkout = await caller.store.checkout({ acceptedTerms: true, totalAmount: 1, items: [{ productId: product!.id, variantId: variant!.id, quantity: 10, price: 1 }], shipping: { name: "Nguyễn Văn Test", phone: "0900000000", address: "1 Đường Kiểm Thử, TP.HCM" } });

    expect(checkout.totalAmount).toBe(675000);
    const order = (await caller.store.orders()).find(item => item.id === checkout.orderId);
    expect(order?.items?.[0]).toMatchObject({ quantity: 10, price: "75000" });
  });

  it("applies the wholesale tier from the combined quantity across variants", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const suffix = `multi-wholesale-${Date.now().toString(36)}`;
    const product = await createProduct({ name: `Patch nhiều SKU giá sỉ ${suffix}`, slug: `patch-nhieu-sku-gia-si-${suffix}`, description: "Kiểm thử tổng số lượng nhiều SKU", price: "100000", categoryId: 12, image: "generated:multi-wholesale-cover", stock: 0, featured: false, isActive: true });
    const first = await createProductVariant({ productId: product!.id, size: "A", color: "Đen", sku: `MULTI-A-${suffix}`, priceAdjustment: "0", costPrice: "30000", stock: 5, isActive: true });
    const second = await createProductVariant({ productId: product!.id, size: "B", color: "Trắng", sku: `MULTI-B-${suffix}`, priceAdjustment: "0", costPrice: "25000", stock: 15, isActive: true });
    await replaceProductWholesaleTiers({ productId: product!.id, tiers: [{ minQuantity: 10, unitPrice: "90000" }, { minQuantity: 20, unitPrice: "80000" }] });

    const checkout = await caller.store.checkout({ acceptedTerms: true, totalAmount: 1, items: [{ productId: product!.id, variantId: first!.id, quantity: 5, price: 1 }, { productId: product!.id, variantId: second!.id, quantity: 15, price: 1 }], shipping: { name: "Nguyễn Văn Test", phone: "0900000000", address: "1 Đường Kiểm Thử, TP.HCM" } });

    expect(checkout.totalAmount).toBe(1_440_000);
    const order = (await caller.store.orders()).find(item => item.id === checkout.orderId);
    expect(order?.items).toEqual(expect.arrayContaining([expect.objectContaining({ variantId: first!.id, quantity: 5, price: "80000", costPrice: "30000" }), expect.objectContaining({ variantId: second!.id, quantity: 15, price: "80000", costPrice: "25000" })]));
  });

  it("allows a physical order even when admin inventory is zero", async () => {
    const caller = appRouter.createCaller(createMockContext());
    const suffix = `stock-${Date.now().toString(36)}`;
    const product = await createProduct({ name: `Nameset ${suffix}`, slug: `nameset-${suffix}`, description: "Kiểm thử tồn kho", price: "100000", categoryId: 13, image: "generated:stock-cover", stock: 0, featured: false, isActive: true });
    const variant = await createProductVariant({ productId: product!.id, size: "Chuẩn", color: "Đen", sku: `STOCK-${suffix}`, priceAdjustment: "5000", stock: 0, isActive: true });
    await expect(caller.store.checkout({ acceptedTerms: true, totalAmount: 0, items: [{ productId: product!.id, variantId: variant!.id, quantity: 1, price: 0, fulfillmentMode: "in_stock" }], shipping: { name: "Nguyễn Văn Test", phone: "0900000000", address: "1 Đường Kiểm Thử, TP.HCM" } })).resolves.toMatchObject({ success: true });
  });

  it("adds multiple physical SKUs to cart together without applying admin stock limits", async () => {
    const caller = appRouter.createCaller(createMockContext());
    const suffix = `batch-cart-${Date.now().toString(36)}`;
    const product = await createProduct({ name: `Áo chọn nhiều SKU ${suffix}`, slug: `ao-chon-nhieu-sku-${suffix}`, description: "Kiểm thử giỏ đa SKU", price: "100000", categoryId: 11, image: "generated:batch-cart-cover", stock: 7, featured: false, isActive: true });
    const black = await createProductVariant({ productId: product!.id, size: "M", color: "Đen", sku: `BATCH-BLACK-${suffix}`, priceAdjustment: "0", stock: 2, isActive: true });
    const white = await createProductVariant({ productId: product!.id, size: "L", color: "Trắng", sku: `BATCH-WHITE-${suffix}`, priceAdjustment: "5000", stock: 5, isActive: true });

    await expect(caller.store.addManyToCart({
      productId: product!.id,
      fulfillmentMode: "in_stock",
      items: [{ variantId: black!.id, quantity: 2 }, { variantId: white!.id, quantity: 3 }],
    })).resolves.toEqual({ success: true, addedCount: 2 });

    const beforeRejectedBatch = (await caller.store.cart()).filter(item => item.productId === product!.id);
    expect(beforeRejectedBatch).toEqual(expect.arrayContaining([
      expect.objectContaining({ variantId: black!.id, quantity: 2, fulfillmentMode: "in_stock" }),
      expect.objectContaining({ variantId: white!.id, quantity: 3, fulfillmentMode: "in_stock" }),
    ]));

    await expect(caller.store.addManyToCart({
      productId: product!.id,
      fulfillmentMode: "in_stock",
      items: [{ variantId: black!.id, quantity: 1 }, { variantId: white!.id, quantity: 1 }],
    })).resolves.toEqual({ success: true, addedCount: 2 });

    const afterRejectedBatch = (await caller.store.cart()).filter(item => item.productId === product!.id);
    expect(afterRejectedBatch).toEqual(expect.arrayContaining([
      expect.objectContaining({ variantId: black!.id, quantity: 3 }),
      expect.objectContaining({ variantId: white!.id, quantity: 4 }),
    ]));
  });

  it("locks wallet funds for withdrawal and refunds them when the owner rejects", async () => {
    const customer = appRouter.createCaller(createMockContext());
    const owner = appRouter.createCaller(createOwnerContext());
    await owner.operations.adjustBalance({ userId: 1, amount: 50000, reason: "Test số dư ví rút tiền" });
    const before = Number((await customer.store.walletSummary()).balance);
    await expect(customer.store.createWalletWithdrawal({ amount: 10000, bankCode: "VCB", accountNumber: "0123456789", accountHolder: "TEST USER", qrUrl: "https://files.example.com/customer-wallet-qr.png" })).resolves.toMatchObject({ status: "pending", netAmount: "10000.00", qrUrl: "https://files.example.com/customer-wallet-qr.png" });
    const pending = (await customer.store.walletWithdrawals())[0];
    expect(Number((await customer.store.walletSummary()).balance)).toBe(before - 10000);
    await expect(customer.store.createWalletWithdrawal({ amount: before + 1, bankCode: "VCB", accountNumber: "0123456789", accountHolder: "TEST USER", qrUrl: "https://files.example.com/customer-wallet-qr.png" })).rejects.toThrow();
    await owner.operations.reviewWalletWithdrawal({ withdrawalId: pending.id, action: "rejected" });
    expect(Number((await customer.store.walletSummary()).balance)).toBe(before);
  });

  it("cancels an expired QR order and rejects a later matching payment", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const checkout = await caller.store.checkout({ acceptedTerms: true, totalAmount: 0, email: "expired.digital@gmail.com", items: [{ productId: 2, quantity: 1, price: 0 }] });

    const cancelled = await caller.store.cancelPendingOrder({ orderId: checkout.orderId });
    expect(cancelled).toEqual({ success: true, cancelled: true });
    const orders = await caller.store.orders();
    expect(orders[0]).toMatchObject({ id: checkout.orderId, status: "cancelled", paymentStatus: "pending" });

    const latePayment = await confirmSePayPayment({ providerTransactionId: `sepay-expired-${checkout.orderId}`, transferAmount: checkout.totalAmount, transferContent: `SEVQR ${checkout.orderCode}`, gateway: "VietinBank", paymentReference: "EXPIRED-TEST" });
    expect(latePayment).toEqual({ success: false, reason: "No matching pending order" });
  });

  it("allows guest digital checkout without email while preserving optional Gmail snapshots", async () => {
    const guestToken = `a${Date.now().toString(16)}${"c".repeat(32)}`.slice(0, 48);
    const caller = appRouter.createCaller(createGuestContext(guestToken));

    const withoutEmail = await caller.store.checkout({ acceptedTerms: true, totalAmount: 0, items: [{ productId: 2, quantity: 1, price: 0 }] });
    const withEmail = await caller.store.checkout({ acceptedTerms: true, totalAmount: 0, email: "  guest.order@gmail.com  ", items: [{ productId: 2, quantity: 1, price: 0 }] });
    const guest = await getOrCreateGuestUser(guestToken);
    const orders = await getOrders(guest.id);

    expect(orders.find(item => item.id === withoutEmail.orderId)).toMatchObject({ customerEmail: null, paymentStatus: "pending", confirmationEmailSentAt: null });
    expect(orders.find(item => item.id === withEmail.orderId)).toMatchObject({ customerEmail: "guest.order@gmail.com", paymentStatus: "pending", confirmationEmailSentAt: null });
    await expect(caller.store.quickCheckout({ acceptedTerms: true, item: { productId: 2, quantity: 1 } })).resolves.toMatchObject({ success: true, paymentFlow: "sepay_vietinbank", hasPhysicalItems: false });
  });

  it("sends one paid-order confirmation through SePay with order details and never on pending", async () => {
    const resend = mockResend();
    const guestToken = `d${Date.now().toString(16)}${"e".repeat(32)}`.slice(0, 48);
    const caller = appRouter.createCaller(createGuestContext(guestToken));
    const checkout = await caller.store.quickCheckout({ acceptedTerms: true, email: "paid.guest@gmail.com", item: { productId: 1, quantity: 1 } });

    expect(resend.fetchMock).not.toHaveBeenCalled();
    await expect(confirmSePayPayment({ providerTransactionId: `email-sepay-${checkout.orderId}`, transferAmount: checkout.totalAmount, transferContent: `SEVQR ${checkout.orderCode}`, gateway: "VietinBank", paymentReference: `EMAIL-SEPAY-${checkout.orderId}` })).resolves.toEqual({ success: true });
    expect(resend.fetchMock).toHaveBeenCalledTimes(1);

    const requestBody = JSON.parse(String(resend.fetchMock.mock.calls[0]?.[1]?.body));
    expect(requestBody.to).toEqual(["paid.guest@gmail.com"]);
    expect(requestBody.subject).toContain(checkout.orderCode);
    expect(requestBody.html).toContain(checkout.orderCode);
    expect(requestBody.html).toContain("Bộ Font Số Áo Đấu Premier League");
    expect(requestBody.html).toContain("https://drive.google.com/file/d/direct-qr-resource/view");
    expect(requestBody.html).toContain("logodhlstores_c8e433ed.png");
    expect(requestBody.html).toContain("link tải hết hạn sau 7 ngày");
    expect(requestBody.text).toContain("LINK TẢI DIGITAL");
    expect(requestBody.text).toContain("https://drive.google.com/file/d/direct-qr-resource/view");
    expect(requestBody.text).toContain("Link tải hết hạn sau 7 ngày");
    expect(requestBody.text).toContain("TỔNG THANH TOÁN: 250.000 đ");

    const guest = await getOrCreateGuestUser(guestToken);
    await expect(resendOrderPaidEmail(guest.id, checkout.orderId)).resolves.toEqual({ success: true });
    expect(resend.fetchMock).toHaveBeenCalledTimes(2);

    await expect(confirmSePayPayment({ providerTransactionId: `email-sepay-${checkout.orderId}`, transferAmount: checkout.totalAmount, transferContent: `SEVQR ${checkout.orderCode}`, gateway: "VietinBank", paymentReference: `EMAIL-SEPAY-${checkout.orderId}` })).resolves.toMatchObject({ success: true, alreadyProcessed: true });
    expect(resend.fetchMock).toHaveBeenCalledTimes(2);
    resend.restore();
  });

  it("includes physical shipping summary and does not duplicate a manual confirmation email", async () => {
    const resend = mockResend();
    const suffix = `email-manual-${Date.now().toString(36)}`;
    const product = await createProduct({ name: `Áo xác nhận email ${suffix}`, slug: `ao-xac-nhan-email-${suffix}`, description: "Fixture email", price: "120000", categoryId: 11, image: "generated:email-manual", stock: 3, featured: false, isActive: true });
    const caller = appRouter.createCaller(createMockContext());
    const checkout = await caller.store.checkout({ acceptedTerms: true, totalAmount: 0, email: "manual.guest@example.com", items: [{ productId: product!.id, quantity: 1, price: 0 }], shipping: { name: "Nguyễn Khách Email", phone: "0901234567", address: "123 Đường Email, Huế", note: "Gọi trước khi giao" } });

    await expect(confirmManualPayment(checkout.orderId, 1)).resolves.toMatchObject({ success: true, paymentStatus: "paid" });
    expect(resend.fetchMock).toHaveBeenCalledTimes(1);
    const requestBody = JSON.parse(String(resend.fetchMock.mock.calls[0]?.[1]?.body));
    expect(requestBody.html).toContain("Nguyễn Khách Email");
    expect(requestBody.html).toContain("123 Đường Email, Huế");
    expect(requestBody.text).toContain("Gọi trước khi giao");

    await expect(confirmManualPayment(checkout.orderId, 1)).resolves.toMatchObject({ success: true, alreadyProcessed: true });
    expect(resend.fetchMock).toHaveBeenCalledTimes(1);
    resend.restore();
  });

  it("keeps payment successful when Resend fails, clears the claim, and retries safely on a repeated webhook", async () => {
    const resend = mockResend(500);
    const guestToken = `f${Date.now().toString(16)}${"1".repeat(32)}`.slice(0, 48);
    const caller = appRouter.createCaller(createGuestContext(guestToken));
    const checkout = await caller.store.quickCheckout({ acceptedTerms: true, email: "retry.guest@gmail.com", item: { productId: 1, quantity: 1 } });
    const webhook = { providerTransactionId: `email-retry-${checkout.orderId}`, transferAmount: checkout.totalAmount, transferContent: `SEVQR ${checkout.orderCode}`, gateway: "VietinBank", paymentReference: `EMAIL-RETRY-${checkout.orderId}` };

    await expect(confirmSePayPayment(webhook)).resolves.toEqual({ success: true });
    expect(resend.fetchMock).toHaveBeenCalledTimes(1);
    const guest = await getOrCreateGuestUser(guestToken);
    const failedOrder = (await getOrders(guest.id)).find(item => item.id === checkout.orderId);
    expect(failedOrder).toMatchObject({ paymentStatus: "paid", confirmationEmailClaimedAt: null, confirmationEmailSentAt: null });

    resend.fetchMock.mockImplementationOnce(async (..._args: any[]) => new Response(JSON.stringify({ id: "email-retry-success" }), { status: 200 }));
    await expect(confirmSePayPayment(webhook)).resolves.toMatchObject({ success: true, alreadyProcessed: true });
    expect(resend.fetchMock).toHaveBeenCalledTimes(2);
    const retriedOrder = (await getOrders(guest.id)).find(item => item.id === checkout.orderId);
    expect(retriedOrder?.confirmationEmailSentAt).toBeInstanceOf(Date);
    resend.restore();
  });

  it("updates a paid digital order Gmail and records resend history without leaking ownership", async () => {
    const resend = mockResend();
    const guestToken = `${Date.now().toString(16)}${"a".repeat(40)}`.slice(0, 48);
    const caller = appRouter.createCaller(createGuestContext(guestToken));
    const checkout = await caller.store.quickCheckout({ acceptedTerms: true, email: "history.old@gmail.com", item: { productId: 1, quantity: 1 } });
    await confirmSePayPayment({ providerTransactionId: `history-${checkout.orderId}`, transferAmount: checkout.totalAmount, transferContent: `SEVQR ${checkout.orderCode}`, gateway: "VietinBank", paymentReference: `HISTORY-${checkout.orderId}` });
    const guest = await getOrCreateGuestUser(guestToken);

    await expect(updatePaidOrderDownloadEmail(guest.id, checkout.orderId, "history.new@gmail.com")).resolves.toMatchObject({ success: true, email: "history.new@gmail.com" });
    expect(JSON.parse(String(resend.fetchMock.mock.calls.at(-1)?.[1]?.body)).to).toEqual(["history.new@gmail.com"]);
    await expect(getDownloadEmailResendHistory(guest.id, checkout.orderId)).resolves.toHaveLength(1);
    await expect(updatePaidOrderDownloadEmail(guest.id, checkout.orderId, "not-an-email@example.com")).rejects.toThrow("INVALID_GMAIL");
    await expect(getDownloadEmailResendHistory(guest.id + 9999, checkout.orderId)).rejects.toThrow("ORDER_NOT_FOUND");
    resend.restore();
  });

  it("protects the new download-email procedures and exposes the expected UI contracts", async () => {
    const source = await import("node:fs").then(fs => fs.readFileSync("client/src/pages/OrderHistory.tsx", "utf8"));
    expect(source).toContain("trpc.store.downloadEmailResendHistory.useQuery");
    expect(source).toContain("trpc.store.updateDownloadEmail.useMutation");
    expect(source).toContain("Link tải sắp hết hạn");
    const guestCaller = appRouter.createCaller(createGuestContext());
    await expect(guestCaller.store.downloadEmailResendHistory({ orderId: 1 })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });
});
