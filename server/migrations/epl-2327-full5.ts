import { eq } from "drizzle-orm";
import { categories, productDownloadLinks, products } from "../../drizzle/schema";
import { getDb } from "../db";

const slug = "font-vector-epl-2023-2027-full-5-colors";
const gallery = Array.from({length:13},(_,i)=>"https://dhlstores.com/previews/epl-2327-full5/"+(i+1)+".png");
export async function publishEplFull5() {
  const databaseUrl = process.env.DATABASE_URL;
  if (process.env.NODE_ENV !== "production" || !databaseUrl ||
    new URL(databaseUrl).pathname !== "/dhl_migration_20261211_v3") return;

  const download = process.env.DHL_EPL_2327_FULL5_DOWNLOAD_URL;
  if (!download || !/^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view(?:\?.*)?$/.test(download)) {
    throw new Error("EPL Full 5 download URL is missing or invalid");
  }
  const db = await getDb();
  if (!db) throw new Error("EPL Full 5 requires the production database");

  await db.transaction(async tx => {
    const [category] = await tx.select({ id: categories.id }).from(categories)
      .where(eq(categories.slug, "font-chu-the-thao")).for("update");
    if (!category) throw new Error("Football nameset category not found");

    const [current] = await tx.select({ id: products.id }).from(products).where(eq(products.slug, slug));
    if (current) return;

    const [inserted] = await tx.insert(products).values({
      slug,
      name: "Bộ font Premier League 2023–2027 – EPL Full 5 Colors | ĐHL SPORTS",
      nameEn: "Premier League 2023–2027 Font – EPL Full 5 Colors | DHL SPORTS",
      description: "Trọn bộ tên số Premier League với 5 màu trắng, đen, xanh navy, đỏ và vàng. Mỗi màu có đủ số áo 0–9 cao 250 mm, số quần cao 100 mm, bảng chữ A–Z, chữ tiếng Việt, dấu rời và 12 mẫu tên số minh họa. Thiết kế tham khảo kiểu chữ mùa 2023/24.",
      descriptionEn: "Five Premier League colourways in one pack. White, black, navy, red and yellow each include shirt digits 0–9 at 250 mm, shorts digits at 100 mm, A–Z, Vietnamese lettering, separate accents and 12 sample namesets. Based on the lettering style introduced in 2023/24.",
      specs: "ZIP gồm 17 file. Mỗi màu có 1 SVG, 1 PDF và 1 EPS vector có logo chân số. Kèm 2 font TTF đơn sắc EN và VI để gõ tên. Dùng bản vector để giữ đúng màu và logo. Màu RGB chưa in thử CMYK. Chỉ giao file kỹ thuật số, không kèm áo hay decal vật lý.",
      specsEn: "One ZIP with 17 files. Each colour includes one SVG, PDF and EPS vector with the logo at the base of the numbers. Two monochrome TTF fonts (EN and VI) are included for typing names. Use the vectors for colour and logos. RGB colours have not been proofed in CMYK. Digital download only.",
      price: "99000",
      priceUsd: "4",
      type: "digital",
      categoryId: category.id,
      image: gallery[0],
      gallery: JSON.stringify(gallery),
      fileSize: "3.21 MB",
      stock: 9999,
    });
    // Only the paid-download flow reads this table.
    await tx.insert(productDownloadLinks).values({ productId: Number(inserted.insertId), driveUrl: download });
  });
}
