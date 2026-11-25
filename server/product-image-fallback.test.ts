import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const imageSource = readFileSync(new URL("../client/src/lib/image.ts", import.meta.url), "utf8");
const homeSource = readFileSync(new URL("../client/src/pages/Home.tsx", import.meta.url), "utf8");
const productsSource = readFileSync(new URL("../client/src/pages/Products.tsx", import.meta.url), "utf8");

describe("product image fallback", () => {
  it("creates a visible DHL placeholder without embedding remote credentials", () => {
    expect(imageSource).toContain("getProductImagePlaceholder");
    expect(imageSource).toContain("data:image/svg+xml;charset=UTF-8");
    expect(imageSource).toContain("IMAGE UPDATING");
  });

  it("keeps failed home and catalog images visible as a placeholder", () => {
    for (const source of [homeSource, productsSource]) {
      expect(source).toContain("getProductImagePlaceholder");
      expect(source).toContain("event.currentTarget.onerror = null");
      expect(source).not.toContain("event.currentTarget.style.display = \"none\"");
      expect(source).not.toContain("event.currentTarget.style.display = 'none'");
    }
  });
});
