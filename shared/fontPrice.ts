export const FONT_USD = 4;
export const VND_PER_USD = 25_000;
export function isFootballFont(p?: {type: string; categoryId: number} | null) {
  return p?.type === "digital" && p.categoryId === 1;
}
export function orderUnitVnd(p: Parameters<typeof isFootballFont>[0], base: number, international?: boolean) {
  if (!international) return base;
  return isFootballFont(p) ? FONT_USD * VND_PER_USD : base * 2;
}
