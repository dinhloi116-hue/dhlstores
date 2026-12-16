import { eq } from "drizzle-orm";
import { categories, productDownloadLinks, products } from "../../drizzle/schema";
import { getDb } from "../db";

const slug = "font-psg-2026-2027-away-2-svg";
const gallery = Array.from({length:12},(_,i)=>"https://dhlstores.com/previews/psg-away2/"+(i+1)+".png");
export async function publishPsgAway2() {
  const databaseUrl = process.env.DATABASE_URL;
  if (process.env.NODE_ENV !== "production" || !databaseUrl ||
    new URL(databaseUrl).pathname !== "/dhl_migration_20261211_v3") return;

  const download = process.env.DHL_PSG_AWAY2_DOWNLOAD_URL;
  if (!download || !/^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view(?:\?.*)?$/.test(download)) {
    throw new Error("PSG Away 2 download URL is missing or invalid");
  }
  const db = await getDb();
  if (!db) throw new Error("PSG Away 2 requires the production database");

  await db.transaction(async tx => {
    const [category] = await tx.select({ id: categories.id }).from(categories)
      .where(eq(categories.slug, "font-chu-the-thao")).for("update");
    if (!category) throw new Error("Football nameset category not found");

    const [current] = await tx.select({ id: products.id }).from(products).where(eq(products.slug, slug));
    if (current) return;

    const [inserted] = await tx.insert(products).values({
      slug,
      name: "Font PSG 2026–2027 Away 2 – SVG, PDF, EPS, TTF | DHL Sport",
      nameEn: "PSG 2026–2027 Away 2 Jersey Font – SVG, PDF, EPS, TTF | DHL Sport",
      description: "Bộ font PSG Away 2 mùa 2026–2027 nổi bật với số vàng, viền đỏ và họa tiết xanh. Dùng TTF tiếng Anh hoặc tiếng Việt để gõ tên riêng, hoặc chọn SVG nhiều lớp để giữ màu và chi tiết chân số. Có sẵn 29 nameset gồm 24 cầu thủ đội một, 4 cầu thủ UEFA List B và mẫu bổ sung KANG IN 19.",
      descriptionEn: "PSG Away 2 lettering for 2026–2027 features yellow numbers with red outlines and blue detailing. Type custom names with English and Vietnamese TTF fonts or edit layered SVG files for full colour. Includes 29 namesets covering 24 first-team players, four UEFA List B players and an additional KANG IN 19 design.",
      specs: "ZIP gồm 2 SVG, 2 PDF vector, 2 EPS vector có và không logo chân số cùng 2 TTF đơn sắc EN và VI. Số áo 0–9 cao 250 mm, số quần 90 mm, thân chữ A–Z cao 55 mm, có dấu tiếng Việt. Bản tái dựng theo ảnh, một số chữ và tên được suy dựng. Kiểm tra kích thước, màu RGB và phần mềm trước khi in. Chỉ giao file số, không kèm áo hay decal.",
      specsEn: "The ZIP contains SVG, PDF and EPS vectors with and without the number crest plus two monochrome TTF fonts. Jersey numbers are 250 mm tall, shorts numbers 90 mm and A–Z capitals 55 mm. Vietnamese accents included. Unofficial reconstruction with some inferred glyphs and names. Check RGB colours, scale and software compatibility before printing. Digital files only.",
      price: "99000",
      priceUsd: "4",
      type: "digital",
      categoryId: category.id,
      image: gallery[0],
      gallery: JSON.stringify(gallery),
      fileSize: "12.48 MB",
      stock: 9999,
    });
    // Only the paid-download flow reads this table.
    await tx.insert(productDownloadLinks).values({ productId: Number(inserted.insertId), driveUrl: download });
  });
}
