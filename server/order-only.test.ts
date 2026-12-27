import { beforeAll, describe, expect, it, vi } from "vitest";
import * as db from "./db";

vi.mock("./order-confirmation-email", () => ({ sendOrderConfirmationEmail: vi.fn() }));

describe("Order-only fulfillment", () => {
  const user = 71234;
  const shipping = { name: "Test", address: "Test", phone: "0000000000" };
  let draft: db.CatalogProductInput;
  let special: number;
  let regular: number;
  let file: number;
  beforeAll(async () => {
    const categories = await db.getCategories();
    draft = {
      name: "Preorder test", slug: "preorder-test-item", price: "150000",
      categoryId: categories.find(c => c.type === "physical" && c.slug !== "si")!.id,
      image: "generated:catalog-cover", stock: 0, orderOnly: true, featured: false, isActive: true,
    };
    special = (await db.createProduct(draft)).id;
    regular = (await db.createProduct({...draft, name: "Regular test", slug: "regular-test-item", orderOnly: false})).id;
    file = (await db.createProduct({...draft, name: "Download test", slug: "download-test-item",
      categoryId: categories.find(c => c.type === "digital")!.id})).id;
  });

  it("resolves the mode on the server for single and batch cart edits", async () => {
    await db.addToCart(user, special, 1);
    await db.addManyToCart(user, special, [{ quantity: 2 }], "in_stock");
    const items = await db.getCartItems(user);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ quantity: 3, fulfillmentMode: "preorder" });
    await db.updateCartItem(user, items[0].id, 4, "in_stock");
    expect((await db.getCartItems(user))[0]).toMatchObject({ quantity: 4, fulfillmentMode: "preorder" });
  });

  it("stores the flag and price per line in a mixed order without decrementing storefront stock", async () => {
    const result = await db.createOrder(user, { shipping, totalAmount: 0, items: [
      { productId: special, quantity: 1, price: 1 },
      { productId: regular, quantity: 1, price: 1 },
      { productId: file, quantity: 1, price: 1 },
    ] });
    expect(result).toMatchObject({hasPreorderItems: true, preorderDiscountAmount: 0, preorderEstimatedDays: "7–10 ngày"});
    const saved = (await db.getOrders(user)).find(o => o.id === result.orderId)!;
    expect(saved.hasPreorderItems).toBe(true);
    expect(saved.items.map(i => i.fulfillmentMode)).toEqual(["preorder","in_stock","in_stock"]);
    expect(Number(saved.items[0].price)).toBe(150000);
    expect((await db.getProductById(special))?.stock).toBe(0);
  });

  it("keeps sizes separate and records a preorder on direct checkout", async () => {
    const product = await db.createProduct({
      ...draft, slug: "preorder-test-sizes",
      initialVariants: ["M", "L"].map(size => ({ size, attributes: "Size: " + size, stock: 0, priceAdjustment: "0" })),
    });
    const variants = await db.getProductVariants(product.id);
    expect(variants).toHaveLength(2);
    const id = user + 2;
    await db.addManyToCart(id, product.id, variants.map(v => ({variantId: v.id, quantity: 1})));
    const items = await db.getCartItems(id);
    expect(items.map(i => i.variantId).sort()).toEqual(variants.map(v => v.id).sort());
    expect(items.every(i => i.fulfillmentMode === "preorder")).toBe(true);
    const order = await db.createOrder(id, {
      totalAmount: 0, shipping, clearCart: false,
      items: [{ productId: product.id, variantId: variants[0].id, quantity: 1, price: 0, fulfillmentMode: "preorder" }],
    });
    expect(order.hasPreorderItems).toBe(true);
    expect(await db.getCartItems(id)).toHaveLength(2);
    expect((await db.getProductVariants(product.id)).map(v => v.stock)).toEqual([0,0]);
  });

  it("does not accept a preorder override for digital products", async () => {
    await expect(db.addToCart(user, file, 1, undefined, undefined, "preorder")).rejects.toThrow();
    const result = await db.createOrder(user, { totalAmount: 0, items: [{ productId: file, quantity: 1, price: 0 }] });
    expect(result.hasPreorderItems).toBe(false);
  });

  it("refreshes the cart after an admin changes availability and prevents stale checkout", async () => {
    const id = user + 1;
    const current = await db.createProduct({...draft, slug: "changed-preorder", orderOnly: false});
    await db.addToCart(id, current.id, 1);
    await db.updateProduct(current.id, {...draft, slug: "changed-preorder", orderOnly: true});
    expect((await db.getCartItems(id))[0].fulfillmentMode).toBe("preorder");
    await expect(db.createOrder(id, {totalAmount: 0, shipping, items: [
      {productId: current.id, quantity: 1, price: 150000, fulfillmentMode: "in_stock"}
    ]})).rejects.toThrow(/đặt trước/);
    expect(await db.getOrders(id)).toHaveLength(0);
  });
});
