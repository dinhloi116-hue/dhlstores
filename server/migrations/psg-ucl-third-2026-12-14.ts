import { and, eq } from "drizzle-orm";
import { products } from "../../drizzle/schema";
import { getDb } from "../db";

export async function publishPsgUclThird() {
  const url = process.env.DATABASE_URL;
  if (process.env.NODE_ENV !== "production" || !url ||
      new URL(url).pathname !== "/dhl_migration_20261211_v3") return;
  const db = await getDb();
  if (!db) return;
  await db.update(products).set({isActive:false}).where(and(
    eq(products.slug,"font-psg-2026-2027-ucl-third-svg-ttf"),
    eq(products.type,"digital"), eq(products.isActive,true)
  ));
}
