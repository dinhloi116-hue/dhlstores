import { expect, it } from "vitest";
import { centVnd, digitalBase } from "../shared/digital-payment";
import { bankUnitVnd, orderUnitVnd, usesLegacyFontPrice } from "../shared/fontPrice";

const font = {
  type: "digital", categoryId: 1, slug: "barcelona-uefa-home-2026-27-font-viet-hoa",
  price: "65000", priceUsd: "3.99",
};

it("uses the catalog price on the English listing and in digital checkout", () => {
  expect(usesLegacyFontPrice(font)).toBe(false);
  expect(digitalBase([{ product: font, quantity: 1 }]) / centVnd).toBe(399);
  expect(orderUnitVnd(font, 65000, false)).toBe(65000);
  expect(bankUnitVnd(font, 65000, true)).toBe(65000);
});

it("respects future catalog edits and only falls back for unpriced fonts", () => {
  expect(orderUnitVnd({ ...font, priceUsd: "6.99" }, 65000, true)).toBe(174750);
  expect(usesLegacyFontPrice({ ...font, priceUsd: null })).toBe(true);
});
