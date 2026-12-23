export const FONT_USD = 4;
export const VND_PER_USD = 25_000;
export function isFootballFont(p?: {type: string; categoryId: number; slug?: string; priceUsd?: number | string | null} | null) {
  // These products use their own catalog USD price instead of the default football-font rate.
  return p?.type === "digital" && p.categoryId === 1
    && p.slug !== "nameset-toluca-2026-2027-special-a-vega-9-vector"
    && p.slug !== "font-premier-league-2017-2023-5-mau";
}
export function orderUnitVnd(p: Parameters<typeof isFootballFont>[0], base: number, international?: boolean) {
  if (!international) return base;
  if (p?.type === "digital" && !isFootballFont(p) && Number(p.priceUsd) > 0) return Math.round(Number(p.priceUsd) * VND_PER_USD);
  return isFootballFont(p) ? FONT_USD * VND_PER_USD : base * 2;
}
