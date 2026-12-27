// Only verified retail downloads. Prices are the seller's Gumroad list prices in USD cents.
// A category, a partial title or a similar season is never enough to identify the file.
export const gumroadBase = "https://dinhloi8.gumroad.com/l/";
export type GumroadProduct = {
  id: number; sku?: string | null; slug: string; type: string; categorySlug?: string | null; isActive?: boolean | null;
};
type Listing = { sku: string; slug: string; code: string; cents: number };
export type GumroadOffer = { url: string; cents: number };
type Settings = Record<string, string | null | undefined>;
export const verifiedListings: readonly Listing[] = [
  { sku: "MANCITY-2627-CUP", slug: "font-so-ao-man-city-2026-27-cup-home-away", code: "fyhoqk", cents: 499 },
  { sku: "ASROMA-2627-HOME", slug: "font-so-ao-as-roma-2026-27-home", code: "vofvm", cents: 499 },
  { sku: "ARGENTINA-2026-HOME-NW", slug: "font-ao-dau-argentina-world-cup-2026-san-nha-viet-hoa", code: "wjpwwx", cents: 499 },
  { sku: "FRANCE-2026-HOME-WC", slug: "font-ao-dau-phap-world-cup-2026-san-nha-viet-hoa", code: "clqfew", cents: 499 },
  { sku: "BAYERN-2627-AWAY-NR", slug: "font-bayern-munich-2026-2027-away-navy-red", code: "oxpuum", cents: 499 },
  { sku: "BAYERN-2627-HOME-WG", slug: "font-vector-bayern-munich-2026-2027-home-white-gold", code: "syqnyh", cents: 499 },
  { sku: "EPL-2327-FULL5", slug: "font-vector-epl-2023-2027-full-5-colors", code: "uvipzx", cents: 499 },
  { sku: "MILAN-0607-HOME-GOLD", slug: "font-ac-milan-2006-2007-home-gold-svg-ttf", code: "xukrp", cents: 499 },
  { sku: "TOLUCA-2627-SPECIAL-AVEGA9", slug: "nameset-toluca-2026-2027-special-a-vega-9-vector", code: "rksvxq", cents: 300 },
  { sku: "PSG-2627-AWAY2", slug: "font-psg-2026-2027-away-2-svg", code: "fbmkc", cents: 499 },
  { sku: "BVB-2627-UCL-YELLOW", slug: "font-borussia-dortmund-2026-2027-ucl-yellow-svg-ttf", code: "omgqb", cents: 499 },
  { sku: "REAL-2018-CHAMPIONS13", slug: "real-madrid-champions-13-2018-vector", code: "gfrwxb", cents: 300 },
  { sku: "PSG-2627-UCL-THIRD", slug: "font-psg-2026-2027-ucl-third-svg-ttf", code: "dewiz", cents: 499 },
  { sku: "ITALY-2026-AWAY", slug: "font-italy-2026-world-cup-away-svg-ttf", code: "oowfhf", cents: 499 },
  { sku: "ARGENTINA-2026-SPECIAL-BG", slug: "font-ao-dau-argentina-2026-vang-dong-khong-logo", code: "bqpvki", cents: 499 },
];

const codePattern = /^[a-zA-Z0-9_-]{1,100}$/;
const validPrice = (cents: number) => Number.isSafeInteger(cents) && cents > 0 && cents <= 1_000_000;
export const gumroadKey = (id: number) => "gumroad:" + id;

export function listingCode(link: string) {
  const clean = link.trim().split(/[?#]/)[0].replace(/\/$/, "");
  if (!clean.startsWith(gumroadBase)) return null;
  const code = clean.slice(gumroadBase.length);
  return codePattern.test(code) ? code : null;
}

function parsedListing(value: string | undefined | null): Listing | null {
  if (!value) return null;
  try {
    const row = JSON.parse(value);
    if (typeof row?.sku === "string" && typeof row.slug === "string" &&
        typeof row.code === "string" && codePattern.test(row.code) && validPrice(row.cents)) return row;
  } catch { /* Disabled or invalid. Never fall back to an old URL. */ }
  return null;
}

function retailFile(p: GumroadProduct) {
  return p.type === "digital" && p.categorySlug !== "si" && !!p.sku && !!p.slug;
}

export function gumroadListing(p: GumroadProduct, settings: Settings) {
  if (!retailFile(p)) return null;
  const key = gumroadKey(p.id);
  const row = Object.hasOwn(settings, key)
    ? parsedListing(settings[key])
    : verifiedListings.find(entry => entry.sku === p.sku);
  if (!row || row.sku !== p.sku || row.slug !== p.slug) return null;
  return { url: gumroadBase + row.code, cents: row.cents };
}

export function gumroadCheckout(p: GumroadProduct | null | undefined, quantity: number, settings?: Settings): GumroadOffer | null {
  if (!settings || !p || p.isActive === false || quantity !== 1) return null;
  const offer = gumroadListing(p, settings);
  return offer && { ...offer, url: offer.url + "?wanted=true" };
}

// Reconstruct the URL from a validated code. Do not forward price, redirects or customer data.
export function gumroadSetting(p: GumroadProduct, settings: Settings, link: string, cents: number) {
  if (!retailFile(p)) throw new Error("Chỉ liên kết sản phẩm số bán lẻ có SKU.");
  if (!link.trim()) return "off";
  const code = listingCode(link);
  if (!code || !validPrice(cents)) throw new Error("Kiểm tra link sản phẩm dinhloi8.gumroad.com và giá USD.");
  if (verifiedListings.some(row => row.code === code && row.sku !== p.sku) ||
      Object.keys(settings).some(key => key.startsWith("gumroad:") && key !== gumroadKey(p.id) && parsedListing(settings[key])?.code === code)) {
    throw new Error("Link Gumroad này đã gắn với một sản phẩm khác.");
  }
  return JSON.stringify({ sku: p.sku, slug: p.slug, code, cents });
}
