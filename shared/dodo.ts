// Public identifiers only. Studio membership is explicit, never inferred from names.
export type StudioSku = { sku: string; slug: string };
export type CartIdentity = { id: number; productId: number; quantity: number };
export type StudioRow = CartIdentity & {
  variantId?: number | null;
  product?: {
    id: number; sku?: string | null; slug: string; type: string; isActive?: boolean;
    categoryId: number; categorySlug?: string | null; price: string | number; priceUsd?: string | number | null;
  } | null;
};

export function eligibleStudioCart(rows: StudioRow[], catalog?: readonly StudioSku[]) {
  if (!catalog?.length || !rows.length || rows.length > 20) return false;
  const skus = new Set<string>();
  const ids = new Set<number>();
  for (const { id, productId, product: p, quantity, variantId } of rows) {
    if (!p || p.id !== productId || variantId != null || p.type !== "digital" ||
        p.categorySlug === "si" || p.isActive === false || !p.sku || skus.has(p.sku) ||
        ids.has(id) || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 99 ||
        !(Number(p.price)>0) || !(Number(p.priceUsd)>0) ||
        !catalog.some(c => c.sku === p.sku && c.slug === p.slug)) return false;
    skus.add(p.sku);
    ids.add(id);
  }
  return true;
}

export type DodoState = "starting" | "pending" | "processing" | "failed" | "cancelled" | "review" | "paid" | "expired";
export type DodoReceipt = { state: DodoState; cents: number; files: string[] };
