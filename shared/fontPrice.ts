export const FONT_USD = 4;
export const VND_PER_USD = 25_000;
export function isFootballFont(p?: {type: string; categoryId: number; slug?: string} | null) {
  return p?.type === "digital" && p.categoryId === 1 && p.slug !== "nameset-toluca-2026-2027-special-a-vega-9-vector";
}
export function orderUnitVnd(p: Parameters<typeof isFootballFont>[0], base: number, international?: boolean) {
  if (!international) return base;
  if (p?.slug === "nameset-toluca-2026-2027-special-a-vega-9-vector") return 3 * VND_PER_USD;
  return isFootballFont(p) ? FONT_USD * VND_PER_USD : base * 2;
}
