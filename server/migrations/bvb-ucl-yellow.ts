import { eq } from "drizzle-orm";
import { categories, productDownloadLinks, products } from "../../drizzle/schema";
import { getDb } from "../db";

const slug = "font-borussia-dortmund-2026-2027-ucl-yellow-svg-ttf";
const gallery = Array.from({length:12},(_,i)=>"https://dhlstores.com/previews/bvb-ucl-yellow/"+(i+1)+".png");
export async function publishBvbYellow() {
  const databaseUrl = process.env.DATABASE_URL;
  if (process.env.NODE_ENV !== "production" || !databaseUrl ||
    new URL(databaseUrl).pathname !== "/dhl_migration_20261211_v3") return;

  const download = process.env.DHL_BVB_UCL_YELLOW_DOWNLOAD_URL;
  if (!download || !/^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view(?:\?.*)?$/.test(download)) {
    throw new Error("BVB Yellow download URL is missing or invalid");
  }
  const db = await getDb();
  if (!db) throw new Error("BVB Yellow requires the production database");

  await db.transaction(async tx => {
    const [category] = await tx.select({ id: categories.id }).from(categories)
      .where(eq(categories.slug, "font-chu-the-thao")).for("update");
    if (!category) throw new Error("Football nameset category not found");

    const [current] = await tx.select({ id: products.id }).from(products).where(eq(products.slug, slug));
    if (current) return;

    const [inserted] = await tx.insert(products).values({
      slug,
      name: "Bộ font số áo Borussia Dortmund 2026–2027 UCL vàng – DHL Sport",
      nameEn: "Borussia Dortmund 2026–2027 UCL Yellow Jersey Font – DHL Sport",
      description: "Bộ font Dortmund UCL 2026–2027 màu vàng gồm số áo và số quần 0–9, chữ A–Z, chữ tiếng Việt, dấu rời và 29 nameset cầu thủ dựng sẵn. Dùng TTF để gõ tên riêng hoặc chỉnh từng chi tiết trong SVG. Đây là bản tái dựng từ mẫu vật lý, không phải font chính thức của CLB.",
      descriptionEn: "Recreate the yellow Dortmund UCL 2026–2027 lettering with jersey and shorts numbers 0–9, A–Z, Vietnamese letters, separate accents and 29 ready-made player namesets. Type custom names with the TTF fonts or edit the SVG outlines. An unofficial reconstruction based on a physical sample.",
      specs: "ZIP 8 file gồm 2 SVG, 2 PDF, 2 EPS có và không có logo chân số cùng 2 TTF đơn sắc EN và VI. Số áo cao 25 cm, số quần 10 cm, thân chữ hoa 56 mm. Dùng vector để giữ màu vàng #F7D600 và logo. Một số ký tự được suy dựng. Kiểm tra màu, tỷ lệ và phần mềm trước khi in. Chỉ giao file số.",
      specsEn: "Eight files in one ZIP. SVG, PDF and EPS each come with and without the number logo, plus two monochrome TTF fonts for English and Vietnamese. Shirt numbers are 250 mm tall, shorts numbers 100 mm and capitals 56 mm. Use vectors for yellow #F7D600 and logo details. Some glyphs are inferred. Check colour, scale and compatibility before printing. Digital download only.",
      price: "99000",
      priceUsd: "4",
      type: "digital",
      categoryId: category.id,
      image: gallery[0],
      gallery: JSON.stringify(gallery),
      fileSize: "0.32 MB",
      stock: 9999,
    });
    // Only the paid-download flow reads this table.
    await tx.insert(productDownloadLinks).values({ productId: Number(inserted.insertId), driveUrl: download });
  });
}
