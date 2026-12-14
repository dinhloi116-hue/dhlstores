import { eq } from "drizzle-orm";
import { categories, productDownloadLinks, products } from "../../drizzle/schema";
import { getDb } from "../db";

const slug = "font-psg-2026-2027-ucl-third-svg-ttf";
const gallery = Array.from({ length: 6 }, (_, index) =>
  `https://dhlstores.com/previews/psg-ucl-third/0${index}.webp`);

export async function publishPsgUclThird() {
  const databaseUrl = process.env.DATABASE_URL;
  if (process.env.NODE_ENV !== "production" || !databaseUrl ||
      new URL(databaseUrl).pathname !== "/dhl_migration_20261211_v3") return;

  const download = process.env.DHL_PSG_UCL_THIRD_DOWNLOAD_URL;
  if (!download) return;
  if (!/^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view(?:\?.*)?$/.test(download)) {
    throw new Error("Invalid PSG download URL");
  }

  const db = await getDb();
  if (!db) throw new Error("PSG catalog update requires the production database");
  await db.transaction(async tx => {
    const [category] = await tx.select({ id: categories.id }).from(categories)
      .where(eq(categories.slug, "ten-so-ao-bong-da")).for("update");
    if (!category) throw new Error("Football nameset category not found");
    const [current] = await tx.select({ id: products.id }).from(products).where(eq(products.slug, slug));
    if (current) return;

    const [inserted] = await tx.insert(products).values({
      slug,
      name: "Font PSG 2026–2027 UCL Third – SVG, PDF, EPS, TTF",
      nameEn: "PSG 2026–2027 UCL Third Nameset Font – SVG, PDF, EPS, TTF",
      description: "Bộ file tên số PSG 2026–2027 UCL Third màu vàng, viền đỏ và xanh lá. Gồm bộ số 0–9, chữ A–Z, chữ tiếng Việt có dấu và 28 mẫu tên số cầu thủ ghép sẵn. Sản phẩm kỹ thuật số, không kèm áo hoặc decal vật lý. Thiết kế tái tạo từ mẫu tham khảo.",
      descriptionEn: "PSG 2026–2027 UCL Third digital nameset artwork in yellow with red and green outlines. Includes numerals 0–9, the English and Vietnamese alphabets, and 28 ready-made player layouts. A recreated digital design; no physical jersey or transfer is included.",
      specs: "Một ZIP gồm 8 file: SVG, PDF và EPS có logo và không logo, TTF tiếng Anh và TTF tiếng Việt. Số vector gốc cao 25 cm. Dùng TTF đơn sắc để nhập chữ và dùng vector để giữ màu, viền và họa tiết. Kiểm tra kích thước và màu trước khi in.",
      specsEn: "One ZIP with eight files: SVG, PDF and EPS with and without the logo, plus English and Vietnamese TTF fonts. The original vector numbers are 25 cm tall. Use the monochrome TTF for typing and the vector files to preserve colours and details.",
      price: "99000",
      priceUsd: "4",
      type: "digital",
      categoryId: category.id,
      image: gallery[0],
      gallery: JSON.stringify(gallery),
      fileSize: "0.76 MB",
      stock: 9999,
    });
    await tx.insert(productDownloadLinks).values({ productId: Number(inserted.insertId), driveUrl: download });
  });
}
