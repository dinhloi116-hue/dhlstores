import { and, eq } from "drizzle-orm";
import { categories, products, productVariants } from "../../drizzle/schema";
import { getDb } from "../db";

const updates = [
  ["01", "mu-do-aig-retro-dai-tay", 250000, { M: 1 }],
  ["02", "atletico-madrid-do-trang", 250000, { XL: 1 }],
  ["04", "manchester-city-haaland-9", 190000, { XL: 1 }],
  ["05", "liverpool-szoboszlai-8", 190000, { XL: 1 }],
  ["06", "barcelona-xanh-do-player", 150000, { XXL: 1 }],
  ["07", "argentina-messi-10", 150000, { S: 9, L: 3 }],
  ["08", "barcelona-bo-ao-quan", 140000, { S: 1, M: 1 }],
  ["09", "mu-den-vang-player", 150000, { S: 1, XL: 1, XXL: 1 }],
  ["10", "liverpool-wirtz-7", 160000, { L: 1 }],
  ["12", "celtic-soc-xanh-trang", 150000, { L: 1 }],
  ["13", "brazil-neymar-jr-10", 160000, { XL: 1 }],
  ["14", "mexico-raul-9", 160000, { M: 1 }],
] as const;

// Insert in this order so the newest batch is shown first on the clearance page.
const additions = [
  ["15", "thanh-ly-man-city-bo-den-vang", "Man City bộ áo quần đen vàng", "Fan", "S", 140000],
  ["16", "thanh-ly-real-madrid-arda-guler-15", "Real Madrid xanh cổ vịt Arda Güler 15", "Player", "XL", 150000],
  ["17", "thanh-ly-argentina-messi-10-co-patch", "Argentina Messi 10 có patch", "Player", "XL", 190000],
  ["19", "thanh-ly-chelsea-xanh-25-26", "Chelsea xanh 25/26", "Player", "M", 150000],
  ["20", "thanh-ly-viet-nam-bo-do", "Việt Nam bộ áo quần đỏ", "Fan", "XXL", 140000],
] as const;

export async function applyClearanceDecember13() {
  const databaseUrl = process.env.DATABASE_URL;
  if (process.env.NODE_ENV !== "production" || !databaseUrl ||
    new URL(databaseUrl).pathname !== "/dhl_migration_20261211_v3") return;

  const db = await getDb();
  if (!db) throw new Error("Clearance update requires the production database");

  await db.transaction(async tx => {
    const [category] = await tx.select({ id: categories.id }).from(categories)
      .where(eq(categories.slug, "do-thanh-ly")).for("update");
    if (!category) throw new Error("Clearance category not found");

    const existing = await tx.select({ id: products.id, slug: products.slug })
      .from(products).where(eq(products.categoryId, category.id));
    const bySlug = new Map(existing.map(item => [item.slug, item.id]));
    const insertedCount = additions.filter(([, slug]) => bySlug.has(slug)).length;
    // All five new rows are committed with the inventory updates in the same transaction.
    if (insertedCount === additions.length) return;
    if (insertedCount) throw new Error("Clearance update found a partially matching batch");

    for (const [code, slug, price, quantities] of updates) {
      const productId = bySlug.get(slug);
      if (!productId) throw new Error(`Clearance product missing: ${slug}`);
      const stockBySize = new Map(Object.entries(quantities));
      await tx.update(products).set({
        price: String(price),
        stock: Array.from(stockBySize.values()).reduce((sum, quantity) => sum + quantity, 0),
        isActive: true,
      }).where(eq(products.id, productId));

      const variants = await tx.select().from(productVariants)
        .where(eq(productVariants.productId, productId));
      variants.sort((a, b) => Number(b.isActive) - Number(a.isActive) || a.id - b.id);
      for (const variant of variants) {
        const size = variant.size?.trim().toUpperCase() ?? "";
        const stock = stockBySize.get(size) ?? 0;
        stockBySize.delete(size);
        await tx.update(productVariants).set({ stock, isActive: stock > 0 })
          .where(eq(productVariants.id, variant.id));
      }
      for (const [size, stock] of Array.from(stockBySize)) {
        await tx.insert(productVariants).values({ productId, size, stock, sku: `TL-${code}-${size}` });
      }
    }

    await tx.update(products).set({ isActive: false, stock: 0 })
      .where(and(eq(products.categoryId, category.id), eq(products.slug, "barcelona-lamine-yamal-10")));

    for (const [code, slug, name, kind, size, price] of additions) {
      const image = `https://dhlstores.com/clearance/2026-12-13/${code}.webp`;
      const [inserted] = await tx.insert(products).values({
        name, slug, image, price: String(price), type: "physical",
        categoryId: category.id, stock: 1,
        description: `${kind} · Size ${size}. Hàng thanh lý mới, chưa sử dụng.`,
      });
      await tx.insert(productVariants).values({
        productId: Number(inserted.insertId), size, stock: 1, image, sku: `TL-${code}-${size}`,
      });
    }
  });
}
