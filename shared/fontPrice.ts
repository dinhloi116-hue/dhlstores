export const FONT_USD = 4;
export const VND_PER_USD = 25_000;

type ProductPrice = {type:string;categoryId:number;slug?:string;priceUsd?:number|string|null};

// Respect the USD price entered in the editor. The one unrevised Barcelona
// listing retains its published legacy rate. Unpriced fonts default to $4.
export function usesLegacyFontPrice(p?:ProductPrice|null) {
  return p?.type==="digital" && p.categoryId===1 &&
    (p.slug==="barcelona-uefa-home-2026-27-font-viet-hoa" || !(Number(p.priceUsd)>0));
}

export function orderUnitVnd(p:ProductPrice|null|undefined,base:number,international?:boolean) {
  if (!international) return base;
  if (usesLegacyFontPrice(p)) return FONT_USD * VND_PER_USD;
  if (p?.type==="digital" && Number(p.priceUsd)>0) return Math.round(Number(p.priceUsd)*VND_PER_USD);
  return base*2;
}

// VietQR amounts are VND regardless of UI language. Preserve the store's
// existing international pricing for physical items and mixed-cart shipping.
export function bankUnitVnd(p:ProductPrice|null|undefined,base:number,english:boolean) {
  return orderUnitVnd(p,base,english && p?.type==="physical");
}
