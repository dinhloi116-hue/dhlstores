/** Product-level catalogue codes, distinct from physical Sapo variant SKUs. */
export const CATALOG_SKU_SETTING = 'catalog_product_sku_registry_v1';
export const CATALOG_SKU_PATTERN = /^[A-Z0-9]+(?:-[A-Z0-9]+)*$/;

// Verified codes from the existing pricing sheet and published catalogue. Keep these codes stable.
export const VERIFIED_PRODUCT_SKUS: Readonly<Record<string, string>> = Object.freeze({
  'halloween-cute-png-bundle-20-mau': 'DHL-DIGITAL-HW-CUTE-20',
  'file-huy-hieu-copa-america-2024-campeon-svg-png-cdr': 'DHL-DIGI-COPA2024-CAMPEON-01',
  'font-nameset-psg-home-2026-2027-ligue-1': 'DHL-PSG-HOME-2026-2027-LIGUE1',
  'font-psg-2026-2027-ucl-third-svg-ttf': 'PSG-2627-UCL-THIRD',
  'font-borussia-dortmund-2026-2027-ucl-yellow-svg-ttf': 'BVB-2627-UCL-YELLOW',
  'real-madrid-champions-13-2018-vector': 'REAL-2018-CHAMPIONS13',
  'font-psg-2026-2027-away-2-svg': 'PSG-2627-AWAY2',
  'nameset-toluca-2026-2027-special-a-vega-9-vector': 'TOLUCA-2627-SPECIAL-AVEGA9',
  'font-ac-milan-2006-2007-home-gold-svg-ttf': 'MILAN-0607-HOME-GOLD',
  'font-vector-epl-2023-2027-full-5-colors': 'EPL-2327-FULL5',
  'font-vector-bayern-munich-2026-2027-home-white-gold': 'BAYERN-2627-HOME-WG',
  'font-bayern-munich-2026-2027-away-navy-red': 'BAYERN-2627-AWAY-NR',
  'font-ao-dau-phap-world-cup-2026-san-nha-viet-hoa': 'FRANCE-2026-HOME-WC',
  'font-ao-dau-argentina-world-cup-2026-san-nha-viet-hoa': 'ARGENTINA-2026-HOME-NW',
  'font-chivas-guadalajara-2026-2027-dia-de-muertos': 'CHIVAS-2627-DDM',
  'font-so-ao-as-roma-2026-27-home': 'ASROMA-2627-HOME',
  'font-so-ao-man-city-2026-27-cup-home-away': 'MANCITY-2627-CUP',
  'font-manchester-united-2007-08-ucl-home-silver-white': 'MANUTD-0708-UCL-HOME-SW',
  'font-premier-league-2017-2023-5-mau': 'DHL-EPL-1723-FULL5',
});
export type CatalogSkuRow = { id: number; slug: string; };
export type CatalogSkuRegistry = Record<string, string>;
export function normalizeProductSku(value: string): string {
  return value.trim().toUpperCase();
}
export function validProductSku(value: string): boolean {
  return value.length >= 3 && value.length <= 64 && CATALOG_SKU_PATTERN.test(value);
}
export function fallbackProductSku(id: number): string { return `DHL-P-${id}`; }
export function defaultProductSku(row: CatalogSkuRow): string {
  return Object.hasOwn(VERIFIED_PRODUCT_SKUS, row.slug) ? VERIFIED_PRODUCT_SKUS[row.slug] : fallbackProductSku(row.id);
}
export function readCatalogSkuRegistry(raw: string | null | undefined): CatalogSkuRegistry {
  if (!raw) return {};
  const parsed: unknown = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Dữ liệu SKU không hợp lệ');
  return Object.fromEntries(Object.entries(parsed).filter(([id, value]) => /^\d+$/.test(id) && typeof value === 'string' && validProductSku(value))) as CatalogSkuRegistry;
}
export function resolveProductSku(row: CatalogSkuRow, registry: CatalogSkuRegistry): string {
  return registry[String(row.id)] || defaultProductSku(row);
}
export function reconcileCatalogSkus(rows: CatalogSkuRow[], registry: CatalogSkuRegistry): CatalogSkuRegistry {
  // Do not discard retired IDs: an established code must not be silently reused.
  const result = { ...registry };
  for (const row of [...rows].sort((a,b) => a.id-b.id)) {
    if (!result[String(row.id)]) {
      const preferred = defaultProductSku(row);
      result[String(row.id)] = Object.entries(result).some(([id, sku]) => id !== String(row.id) && sku === preferred)
        ? fallbackProductSku(row.id) : preferred;
    }
  }
  return result;
}
export function assertAvailableProductSku(value: string, registry: CatalogSkuRegistry, productId?: number): string {
  const sku = normalizeProductSku(value);
  if (!validProductSku(sku)) throw new Error('SKU sản phẩm: 3–64 ký tự A–Z, 0–9, dấu gạch ngang giữa các nhóm.');
  if (/^DHL-P-\d+$/.test(sku) && sku !== (productId === undefined ? '' : fallbackProductSku(productId))) throw new Error('Mã DHL-P-số dành cho hệ thống tự sinh.');
  if (Object.entries(registry).some(([id, code]) => id !== String(productId) && code === sku)) throw new Error(`SKU sản phẩm ${sku} đã tồn tại.`);
  return sku;
}
export function normalizeCatalogGallery(cover: string, gallery: readonly string[] = []): string[] {
  // Cover is authoritative; retain order and avoid duplicates. Do not rewrite URLs.
  return Array.from(new Set([cover, ...gallery].filter(Boolean)));
}

/** Display only. Order prices and inventory continue to use the selected variant ID. */
export function catalogPriceRange(base: string | number, variants: ReadonlyArray<{
  priceAdjustment?: string | number | null; isActive?: boolean;
}>) {
  const price = Number(base);
  if (!Number.isFinite(price) || price <= 0) return undefined;
  let min = Infinity;
  let max = 0;
  for (const variant of variants) {
    if (variant.isActive === false) continue;
    const value = price + Number(variant.priceAdjustment || 0);
    if (!Number.isFinite(value) || value <= 0) continue;
    min = Math.min(min, value);
    max = Math.max(max, value);
  }
  return max ? { min, max } : undefined;
}

export type VariantSkuIdentity = { id?: number; productId: number; sku?: string | null; size?: string | null; color?: string | null; attributes?: string | null };
function printingOption(attributes: string | null | undefined) {
  const lines = (attributes || '').split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const printing = lines.filter(line => /^(?:kiểu(?:\s+in)?|style|print style)\s*:/i.test(line));
  if (printing.length !== 1) return undefined;
  const value = printing[0].split(':').slice(1).join(':').trim().toLowerCase();
  const kind = /^(?:không in|no printing)\b/i.test(value) ? 'no' : /^(?:có in|with printing)\b/i.test(value) ? 'yes' : undefined;
  return kind ? { kind, other: lines.filter(line => line !== printing[0]).sort().join('\n') } : undefined;
}
/** Explicit separate printing choices share a stock SKU; do not create a third alias. */
export function isIntentionalPrintingAlias(left: VariantSkuIdentity, right: VariantSkuIdentity): boolean {
  const a = printingOption(left.attributes); const b = printingOption(right.attributes);
  return Boolean(left.sku && left.sku === right.sku && left.productId === right.productId && (left.size || '') === (right.size || '') && (left.color || '') === (right.color || '') && a && b && a.kind !== b.kind && a.other === b.other);
}
export function hasVariantSkuConflict(candidate: VariantSkuIdentity, existing: VariantSkuIdentity[]): boolean {
  if (!candidate.sku) return false;
  const hits = existing.filter(row => (candidate.id === undefined || candidate.id !== row.id) && row.sku?.trim().toUpperCase() === candidate.sku!.trim().toUpperCase());
  return hits.length > 0 && !(hits.length === 1 && isIntentionalPrintingAlias(candidate, hits[0]));
}
