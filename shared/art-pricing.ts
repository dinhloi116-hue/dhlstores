export const DESIGN_VND = 25000;
export const DESIGN_CENTS = 150;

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
  const grouped = new Map<number,{ids:Set<number>; count:number; amount:number}>();
  for (const line of lines) {
    if (!line.digital || !line.artCount || !line.productId) continue;
    const group = grouped.get(line.productId) ?? {ids:new Set<number>(), count:line.artCount, amount:0};
    if (line.variantId) group.ids.add(line.variantId);
    group.amount += line.amount;
    grouped.set(line.productId, group);
  }
  return Array.from(grouped, ([productId, group]) => {
    const percent = designPercent(group.ids.size, group.count);
    return { productId, percent, selected:group.ids.size, count:group.count, saving:group.amount*percent/100 };
  });
}
