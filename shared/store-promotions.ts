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

export function digitalRate(count: number) {
  return count >= 5 ? 0.20 : count >= 2 ? 0.10 : 0;
}

export function digitalTotal(amount: number, count: number, decimals = 2) {
  return Number((amount * (1 - digitalRate(count))).toFixed(decimals));
}

export function digitalOffer(vi: boolean) {
  return vi ? "File số · Mua từ 2 giảm 10% · Từ 5 giảm 20%" : "Digital products · 10% off 2+ · 20% off 5+";
}

// Count sale units, not the number of files inside a download.
export function orderSavings(lines: { digital: boolean; quantity: number; amount: number }[], decimals = 2) {
  let count = 0, digitalCount = 0, digital = 0, physical = 0;
  for (const line of lines) {
    count += line.quantity;
    if (line.digital) {
      digitalCount += line.quantity;
      digital += line.amount;
    } else physical += line.amount;
  }
  const rate = digitalRate(digitalCount);
  const physicalDiscount = physical * getStorePromotion(count).discountRate;
  const digitalDiscount = digital - digitalTotal(digital, digitalCount, decimals);
  return { digitalCount, rate, amount: Number((digitalDiscount + physicalDiscount).toFixed(decimals)) };
}
