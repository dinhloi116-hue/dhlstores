import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const card = readFileSync(new URL("../client/src/components/ProductCard.tsx", import.meta.url), "utf8");

describe("catalog hover image preview", () => {
  it("shares gallery cycling on mouse hover with 600ms cadence and resets on leave", () => {
    expect(card).toContain("productCardGallery(product)");
    expect(card).toContain('event.pointerType !== "mouse"');
    expect(card).toContain("setInterval");
    expect(card).toContain("(current + 1) % galleryLength");
    expect(card).toContain("600");
    expect(card).toContain("onPointerLeave={() => { setHovered(false); setIndex(0); }}");
    expect(card).toContain("clearInterval");
  });

  it("respects reduced motion and does not issue a gallery request", () => {
    expect(card).toContain("prefers-reduced-motion: reduce");
    expect(card).not.toContain("trpc.store.productGallery");
    expect(card).toContain("motion-safe:animate-[dhl-card-image-in_220ms_ease-out]");
  });
});
