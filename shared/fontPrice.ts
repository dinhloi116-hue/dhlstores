export const FONT_USD = 4;
export const VND_PER_USD = 25_000;
// Keep legacy listings on their existing rate. For these releases the
// storefront and checkout both use the USD price saved by the catalog editor.
const catalogPricedFonts = new Set([
  "nameset-toluca-2026-2027-special-a-vega-9-vector",
  "font-premier-league-2017-2023-5-mau",
  "font-premier-league-2017-2023-white",
  "font-barcelona-kobe-2026-27-uefa-san-khach",
  "font-phap-euro-2024-san-nha-trang",
  "font-phap-world-cup-2018-san-nha-trang",
  "font-phap-euro-2020-san-nha-trang",
  "font-phap-world-cup-2018-san-khach-navy",
  "font-phap-euro-2020-san-khach-xanh",
  "font-phap-euro-2024-san-khach-xanh",
  "font-phap-world-cup-2022-san-nha-vang",
  "font-phap-world-cup-2022-san-khach-xanh",
  "font-phap-euro-2016-san-nha-trang",
  "font-phap-euro-2016-san-khach-xanh-navy",
  "font-ao-dau-phap-world-cup-2026-san-khach-viet-hoa",
  "font-chelsea-2017-18-third-cup-aqua",
]);
export function isFootballFont(p?: {type: string; categoryId: number; slug?: string; priceUsd?: number | string | null} | null) {
  return p?.type === "digital" && p.categoryId === 1
    && !catalogPricedFonts.has(p.slug ?? "");
}
export function orderUnitVnd(p: Parameters<typeof isFootballFont>[0], base: number, international?: boolean) {
  if (!international) return base;
  if (p?.type === "digital" && !isFootballFont(p) && Number(p.priceUsd) > 0) return Math.round(Number(p.priceUsd) * VND_PER_USD);
  return isFootballFont(p) ? FONT_USD * VND_PER_USD : base * 2;
}
