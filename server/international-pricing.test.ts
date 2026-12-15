import { describe, expect, it } from "vitest";
import { formatLocalizedPrice, localizedPriceUsd } from "../client/src/lib/pricing";

describe("international storefront pricing", () => {
  it("doubles a VND physical price when displayed in English USD", () => {
    expect(localizedPriceUsd(329_000, "en")).toBeCloseTo(26.32, 2);
    expect(formatLocalizedPrice(329_000, "en")).toBe("$26.32");
  });

  it("uses a fixed digital USD selling price in English and keeps Vietnam price unchanged", () => {
    expect(localizedPriceUsd(25_000, "en", 1)).toBe(1);
    expect(formatLocalizedPrice(25_000, "vi", 1)).toBe("25.000 ₫");
  });
});

import { FONT_USD, orderUnitVnd, isFootballFont } from "../shared/fontPrice";
it("keeps English football fonts at $4 from cards through checkout", () => {
  const font = {categoryId:1, type:"digital"};
  for(const vnd of [2000,50000,99000]){
    expect(formatLocalizedPrice(vnd,"en",FONT_USD)).toBe("$4.00");
    expect(orderUnitVnd(font,vnd,true)).toBe(100000);
    expect(orderUnitVnd(font,vnd,false)).toBe(vnd);
  }
  expect(isFootballFont({categoryId:1,type:"physical"})).toBe(false);
  expect(orderUnitVnd({categoryId:2,type:"digital"},99000,true)).toBe(198000);
});
