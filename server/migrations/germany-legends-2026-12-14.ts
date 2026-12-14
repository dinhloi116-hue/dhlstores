import { eq } from "drizzle-orm";
import { categories, productDownloadLinks, products } from "../../drizzle/schema";
import { getDb } from "../db";

const slug = "ten-so-tuyen-duc-huyen-thoai-2026-2027-svg";
const names = "Neuer 1, Beckenbauer 5, Lingor 10, Matthäus 10, Müller 13, Lahm 16, Klinsmann 18, Kroos 18";
const gallery = Array.from({ length: 9 }, (_, index) => `https://dhlstores.com/previews/germany-legends/0${index}.webp`);

export async function publishGermanyLegends() {
  const databaseUrl = process.env.DATABASE_URL;
  if (process.env.NODE_ENV !== "production" || !databaseUrl ||
    new URL(databaseUrl).pathname !== "/dhl_migration_20261211_v3") return;

  const download = process.env.DHL_GERMANY_LEGENDS_DOWNLOAD_URL;
  if (!download || !/^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view(?:\?.*)?$/.test(download)) {
    throw new Error("Germany Legends download URL is missing or invalid");
  }
  const db = await getDb();
  if (!db) throw new Error("Germany Legends requires the production database");

  await db.transaction(async tx => {
    const [category] = await tx.select({ id: categories.id }).from(categories)
      .where(eq(categories.slug, "ten-so-ao-bong-da")).for("update");
    if (!category) throw new Error("Football nameset category not found");

    const [current] = await tx.select({ id: products.id }).from(products).where(eq(products.slug, slug));
    if (current) return;

    const [inserted] = await tx.insert(products).values({
      slug,
      name: "Bộ tên số Đức Huyền thoại 2026–2027 – 8 mẫu SVG, PDF, EPS, PNG",
      nameEn: "Germany Legends Football Nameset 2026–2027 – 8 SVG Designs",
      description: `Bộ tên số tuyển Đức Huyền thoại gồm 8 mẫu trắng viền vàng, kết hợp tên, số lớn lồng hình cầu thủ và số nhỏ đồng bộ. Gồm ${names}. Đây là file thiết kế sưu tầm, không phải mẫu thi đấu chính thức.`,
      descriptionEn: `Eight collector-style Germany football nameset designs in white and gold. Each pairs outlined lettering with an illustrated large number and a matching small number. Includes ${names}.`,
      specs: "Một file ZIP chứa cùng bảng 8 mẫu dưới dạng SVG, PDF vector, EPS vector và PNG nền trong suốt (8177 × 6423 px). Tên đã chuyển thành vector. Không kèm font TTF/OTF, bộ chữ A–Z, bộ số 0–9 đầy đủ hay áo vật lý. Kiểm tra tỷ lệ và chi tiết trước khi in hoặc cắt decal.",
      specsEn: "One ZIP with all eight designs in SVG, vector PDF, vector EPS and transparent PNG (8177 × 6423 px). Lettering is outlined. Does not include installable fonts, a full alphabet or numeral set, or a physical jersey.",
      price: "99000",
      priceUsd: "4",
      type: "digital",
      categoryId: category.id,
      image: gallery[0],
      gallery: JSON.stringify(gallery),
      fileSize: "3.6 MB",
      stock: 9999,
    });
    // Only the paid-download flow reads this table.
    await tx.insert(productDownloadLinks).values({ productId: Number(inserted.insertId), driveUrl: download });
  });
}
