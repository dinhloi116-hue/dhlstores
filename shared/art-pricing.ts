export const DESIGN_VND = 25000;
export const DESIGN_CENTS = 150;

export const printSet="LG-VOL01";
export function fullPrintSet(sku:string|null|undefined,selected:number,count:number) {
  return sku===printSet && selected===6 && count===6;
}
export const printPrices={vnd:69000,usd:3.99};

export function designPercent(selected: number, available: number) {
  if (selected < 2 || available < 2) return 0;
  return selected === available ? 30 : 10;
}

export type PriceLine = {
  amount:number; quantity:number; digital:boolean; sku?:string|null;
  productId?:number; variantId?:number|null; artCount?:number;
};

// Group by the parent product. A second copy of the same file is never a second design.
export function designSavings(lines: PriceLine[]) {
  const grouped = new Map<number,{ids:Set<number>; count:number; amount:number; sku?:string|null}>();
  for (const line of lines) {
    if (!line.digital || !line.artCount || !line.productId) continue;
    const group = grouped.get(line.productId) ?? {ids:new Set<number>(), count:line.artCount, amount:0, sku:line.sku};
    if (line.variantId) group.ids.add(line.variantId);
    group.amount += line.amount;
    grouped.set(line.productId, group);
  }
  return Array.from(grouped, ([productId, group]) => {
    if(fullPrintSet(group.sku,group.ids.size,group.count)) {
      // Local cart, display dollars or PayPal settlement units, respectively.
      const total=group.amount===6*DESIGN_VND ? printPrices.vnd : group.amount*printPrices.usd/(6*DESIGN_CENTS/100);
      return {productId,percent:0,selected:6,count:6,saving:Math.max(0,group.amount-total),special:true};
    }
    const percent = designPercent(group.ids.size, group.count);
    return { productId, special:false, percent, selected:group.ids.size, count:group.count, saving:group.amount*percent/100 };
  });
}
