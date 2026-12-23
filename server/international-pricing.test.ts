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

it("keeps the EPL 2017–2023 five-color pack at its own USD price without changing EPL 2023–2027", () => {
  const pack = { categoryId: 1, type: "digital", slug: "font-premier-league-2017-2023-5-mau", priceUsd: "4.99" };
  const price = isFootballFont(pack) ? FONT_USD : pack.priceUsd;
  expect(formatLocalizedPrice(99_000, "en", price)).toBe("$4.99");
  expect(orderUnitVnd(pack, 99_000, true)).toBe(124_750);
  expect(orderUnitVnd(pack, 99_000, false)).toBe(99_000);
  expect(orderUnitVnd({ ...pack, slug: "font-vector-epl-2023-2027-full-5-colors" }, 99_000, true)).toBe(100_000);
});
