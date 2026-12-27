import { and, eq, inArray } from "drizzle-orm";
import { products, siteSettings } from "../../drizzle/schema";
import { CATALOG_SKU_SETTING, readCatalogSkuRegistry, resolveProductSku } from "../../shared/catalog-sku";
import { getDb } from "../db";

// One-time retail price update. The EPL 2007–17 sheet code DHL-EPL-0717-V31
// corresponds to the existing public listing DHL-P-780001. Do not change its ID.
export const releases: ReadonlyArray<readonly [string, string, number, number, number]> = [
  ["ITALY-2026-AWAY", "font-italy-2026-world-cup-away-svg-ttf", 99000, 4.99, 99000],
  ["PSG-2627-UCL-THIRD", "font-psg-2026-2027-ucl-third-svg-ttf", 99000, 4.99, 99000],
  ["REAL-2018-CHAMPIONS13", "real-madrid-champions-13-2018-vector", 49000, 2.99, 50000],
  ["BVB-2627-UCL-YELLOW", "font-borussia-dortmund-2026-2027-ucl-yellow-svg-ttf", 99000, 4.99, 99000],
  ["PSG-2627-AWAY2", "font-psg-2026-2027-away-2-svg", 99000, 4.99, 99000],
  ["TOLUCA-2627-SPECIAL-AVEGA9", "nameset-toluca-2026-2027-special-a-vega-9-vector", 29000, 1.99, 50000],
  ["MILAN-0607-HOME-GOLD", "font-ac-milan-2006-2007-home-gold-svg-ttf", 99000, 4.99, 99000],
  ["EPL-2327-FULL5", "font-vector-epl-2023-2027-full-5-colors", 149000, 6.99, 99000],
  ["BAYERN-2627-HOME-WG", "font-vector-bayern-munich-2026-2027-home-white-gold", 99000, 4.99, 99000],
  ["BAYERN-2627-AWAY-NR", "font-bayern-munich-2026-2027-away-navy-red", 99000, 4.99, 99000],
  ["FRANCE-2026-HOME-WC", "font-ao-dau-phap-world-cup-2026-san-nha-viet-hoa", 99000, 4.99, 99000],
  ["ARGENTINA-2026-HOME-NW", "font-ao-dau-argentina-world-cup-2026-san-nha-viet-hoa", 99000, 4.99, 99000],
  ["ARGENTINA-2026-SPECIAL-BG", "font-ao-dau-argentina-2026-vang-dong-khong-logo", 99000, 4.99, 99000],
  ["CHIVAS-2627-DDM", "font-chivas-guadalajara-2026-2027-dia-de-muertos", 99000, 4.99, 99000],
  ["ASROMA-2627-HOME", "font-so-ao-as-roma-2026-27-home", 99000, 4.99, 99000],
  ["MANCITY-2627-CUP", "font-so-ao-man-city-2026-27-cup-home-away", 149000, 6.99, 99000],
  ["MANUTD-0708-UCL-HOME-SW", "font-manchester-united-2007-08-ucl-home-silver-white", 99000, 4.99, 99000],
  ["DHL-PSG-HOME-2026-2027-LIGUE1", "font-nameset-psg-home-2026-2027-ligue-1", 99000, 4.99, 99000],
  ["DHL-P-780001", "font-premier-league-2007-2017-viet-hoa-nameset", 149000, 6.99, 99000],
  ["DHL-EPL-1723-WHITE", "font-premier-league-2017-2023-white", 99000, 4.99, 99000],
  ["DHL-EPL-1723-FULL5", "font-premier-league-2017-2023-5-mau", 149000, 6.99, 99000],
  ["DHL-WC18-RUS-PATCH", "patch-world-cup-2018-nga-phap-vector", 79000, 3.99, 99000],
  ["DHL-WC22-QAT-PATCH", "patch-world-cup-2022-qatar-argentina-vector", 79000, 3.99, 99000],
  ["DHL-WC26-PATCH", "patch-world-cup-2026-36-mau-vector", 199000, 8.99, 99000],
  ["DHL-WC14-BRA-PATCH", "patch-world-cup-2014-brazil-duc-vector", 79000, 3.99, 99000],
  ["DHL-VN-2627-PATCH", "patch-v-league-cup-quoc-gia-viet-nam-2026-2027", 79000, 3.99, 99000],
  ["DHL-WC10-RSA-PATCH", "patch-world-cup-2010-nam-phi-tay-ban-nha-vector", 79000, 3.99, 99000],
  ["DHL-WC06-GER-PATCH", "patch-world-cup-2006-duc-khien-y", 79000, 3.99, 99000],
  ["DHL-WC02-KOR-JPN-PATCH", "patch-world-cup-2002-han-quoc-nhat-ban", 49000, 2.99, 99000],
  ["DHL-WC98-FRA-PATCH", "patch-world-cup-1998-phap-chu-ep-nguc", 199000, 8.99, 99000],
  ["DHL-WC94-USA-PATCH", "patch-world-cup-1994-my", 79000, 3.99, 99000],
  ["GERMANY-2627-LEGENDS", "germany-legends-2026-27-8-mau-ten-so", 79000, 3.99, 99000],
  ["BARCA-2627-UEFA-AWAY-KOBE", "font-barcelona-kobe-2026-27-uefa-san-khach", 99000, 4.99, 99000],
  ["FRANCE-EURO24-HOME-WHITE", "font-phap-euro-2024-san-nha-trang", 99000, 4.99, 99000],
  ["FRANCE-WC18-HOME-WHITE", "font-phap-world-cup-2018-san-nha-trang", 99000, 4.99, 99000],
  ["CHELSEA-1718-THIRD-CUP-AQUA", "font-chelsea-2017-18-third-cup-aqua", 99000, 4.99, 99000],
  ["FRANCE-EURO20-HOME-WHITE", "font-phap-euro-2020-san-nha-trang", 99000, 4.99, 99000],
  ["DHL-EU04-POR-PATCH", "patch-euro-2004-bo-dao-nha-uefa-fair-play", 49000, 2.99, 99000],
  ["FRANCE-WC18-AWAY-NAVY", "font-phap-world-cup-2018-san-khach-navy", 99000, 4.99, 99000],
  ["FRANCE-EURO20-AWAY-BLUE", "font-phap-euro-2020-san-khach-xanh", 99000, 4.99, 99000],
  ["FRANCE-EURO24-AWAY-BLUE", "font-phap-euro-2024-san-khach-xanh", 99000, 4.99, 99000],
  ["FRANCE-WC22-HOME-GOLD", "font-phap-world-cup-2022-san-nha-vang", 99000, 4.99, 99000],
  ["FRANCE-WC22-AWAY-BLUE", "font-phap-world-cup-2022-san-khach-xanh", 99000, 4.99, 99000],
  ["FRANCE-EURO16-HOME-WHITE", "font-phap-euro-2016-san-nha-trang", 99000, 4.99, 99000],
  ["FRANCE-EURO16-AWAY-NAVY", "font-phap-euro-2016-san-khach-xanh-navy", 99000, 4.99, 99000],
  ["FRANCE-2026-AWAY-COPPER", "font-ao-dau-phap-world-cup-2026-san-khach-viet-hoa", 99000, 4.99, 99000],
  ["DHL-BUNDESLIGA-MEISTER-PATCH", "bundesliga-meister-2001-2026-champions-patch-svg", 199000, 8.99, 99000],
];

const marker = "digital_retail_prices_20261227_v1";

// Some older descriptions contain the price as part of the sales copy.
// Remove redundant price-only lines, retaining all other product information.
export function cleanPriceCopy(value: string | null) {
  if (!value) return value;
  return value.split("\n").filter(line => !(
    /(?:[0-9][., ]?000\s*(?:VND|VNĐ|₫|đ)|USD\s*\d|\$\s*\d|\d\s*USD)/i.test(line) &&
    /^(?:giá|giá bán|giá vn|giá việt nam|giá quốc tế|price|full pack|vietnam price|international price|USD|\$|[0-9]+[., ]?000)/i.test(line.trim()) &&
    line.length < 110 && !/https?:|SKU|\b(?:file|TTF|SVG|PDF|EPS|OTF)\b/i.test(line)
  )).join("\n");
}

export async function updateDigitalRetailPrices() {
  const url = process.env.DATABASE_URL;
  if (process.env.NODE_ENV !== "production" || !url ||
      new URL(url).pathname !== "/dhl_migration_20261211_v3") return;
  const db = await getDb();
  if (!db) throw new Error("Catalog database unavailable");
  await db.transaction(async tx => {
    const [settings] = await tx.select({ value: siteSettings.settingValue }).from(siteSettings)
      .where(eq(siteSettings.settingKey, CATALOG_SKU_SETTING)).for("update");
    const [done] = await tx.select({id: siteSettings.id}).from(siteSettings)
      .where(eq(siteSettings.settingKey, marker)).limit(1);
    if (done) return;
    const registry = readCatalogSkuRegistry(settings?.value);
    const rows = await tx.select({
      id: products.id, slug: products.slug, price: products.price, priceUsd: products.priceUsd,
      description: products.description, descriptionEn: products.descriptionEn,
    }).from(products).where(and(eq(products.type,"digital"),eq(products.isActive,true),
      inArray(products.slug, releases.map(r=>r[1])))).for("update");
    if (rows.length !== 47 || releases.length !== 47) throw new Error("Expected 47 digital listings");
    const plan = releases.map(([sku,slug,vnd,usd,old]) => {
      const p = rows.find(row=>row.slug===slug);
      if (!p || resolveProductSku(p,registry)!==sku || Number(p.price)!==old)
        throw new Error("Review changed listing " + sku);
      return { p, vnd, usd };
    });
    await tx.insert(siteSettings).values({settingKey:marker,settingValue:"1"});
    for (const {p,vnd,usd} of plan) {
      const description = cleanPriceCopy(p.description);
      const descriptionEn = cleanPriceCopy(p.descriptionEn);
      if (Number(p.price)===vnd && Number(p.priceUsd)===usd &&
          p.description===description && p.descriptionEn===descriptionEn) continue;
      await tx.update(products).set({
        price:String(vnd),priceUsd:usd.toFixed(2),description,descriptionEn
      }).where(eq(products.id,p.id));
    }
  });
}
