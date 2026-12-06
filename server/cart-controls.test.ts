import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("cart quantity controls", () => {
  it("keeps the desktop navigation grouped by major department", () => {
    const source = readFileSync(new URL("../client/src/components/StoreLayout.tsx", import.meta.url), "utf8");

    expect(source).toContain("const navGroups = [");
    expect(source).toContain("/products?type=physical");
    expect(source).toContain("/products?type=digital");
    expect(source).toContain('href="/tools"');
    expect(source).toContain("Xem toàn bộ ngành hàng");
    expect(source).toContain("group.children.map(child");
  });

  it("locks quantity controls while a cart update is pending", () => {
    const source = readFileSync(new URL("../client/src/components/StoreLayout.tsx", import.meta.url), "utf8");

    expect(source).toContain("disabled={updateCartMutation.isPending}");
    expect(source).toContain("if (updateCartMutation.isPending) return;");
    expect(source).toContain("disabled:cursor-not-allowed disabled:opacity-40");
  });
});
