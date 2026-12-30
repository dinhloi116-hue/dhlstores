import { colourFile } from "./file-editions";
import { designSavings, type PriceLine } from "./art-pricing";
export const STORE_SHIPPING_FEE = 25_000;
export const STORE_ORDER_DISCOUNT_RATE = 0.1;

export function getStorePromotion(physicalQuantity: number) {
  const quantity = Math.max(0, Math.floor(Number(physicalQuantity) || 0));
  return {
    quantity,
    discountRate: quantity >= 2 ? STORE_ORDER_DISCOUNT_RATE : 0,
    shippingFee: quantity >= 3 ? 0 : quantity >= 1 ? STORE_SHIPPING_FEE : 0,
    qualifiesForOrderDiscount: quantity >= 2,
    qualifiesForFreeShipping: quantity >= 3,
  };
}

const volumeTiers = [[2,10],[5,20],[10,30],[20,40]] as const;

export function digitalRate(count: number) {
  let percent = 0;
  for (const [threshold,off] of volumeTiers) if (count >= threshold) percent = off;
  return percent / 100;
}

export function digitalTotal(amount: number, count: number, decimals = 2) {
  return Number((amount * (1 - digitalRate(count))).toFixed(decimals));
}

export function digitalOffer(vi: boolean) {
  return (vi ? "File số trừ hình bán lẻ · " : "Digital files except individual designs · ") +
    volumeTiers.map(([n,off]) => vi ? `${n}+ giảm ${off}%` : `${n}+ save ${off}%`).join(" · ");
}

// The EURO 24 home and away pair is a VND offer on the two existing files.
// Compare it with volume savings, never discount a pair twice. With 5+ units
// the 20–40% rate already beats the pair offer. USD orders use volume only.
export const euroPair = ["FRANCE-EURO24-HOME-WHITE", "FRANCE-EURO24-AWAY-BLUE"];
export function orderSavings(lines: PriceLine[], decimals = 2) {
  let count = 0, digitalCount = 0, digital = 0, physical = 0;
  const designGroups = designSavings(lines.filter(l=>!colourFile(l.sku)));
  const designs = designGroups.reduce((sum,g)=>sum+g.saving,0);
  const units = [0,0];
  for (const line of lines) {
    if (line.digital && line.artCount && !colourFile(line.sku)) continue;
    count += line.quantity;
    if (line.digital) {
      digitalCount += line.quantity;
      digital += line.amount;
      const index=euroPair.indexOf(line.sku ?? "");
      if (index>=0 && line.amount===99000*line.quantity) units[index]+=line.quantity;
    } else physical += line.amount;
  }
  const rate = digitalRate(digitalCount);
  const physicalDiscount = physical * getStorePromotion(count).discountRate;
  const volumeTotal = digitalTotal(digital,digitalCount,decimals);
  const pairs = Math.min(...units);
  const pairSaving = pairs ? Math.max(0,volumeTotal - (digitalTotal(digital-198000*pairs,digitalCount,decimals)+159000*pairs)) : 0;
  return { digitalCount, rate, pairSaving, designGroups, amount: Number((designs+digital-volumeTotal+pairSaving+physicalDiscount).toFixed(decimals)) };
}
