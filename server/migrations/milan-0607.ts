import { eq } from "drizzle-orm";
import { categories, productDownloadLinks, products } from "../../drizzle/schema";
import { getDb } from "../db";

const slug = "font-ac-milan-2006-2007-home-gold-svg-ttf";
const gallery = Array.from({length:14},(_,i)=>"https://dhlstores.com/previews/milan-0607/"+(i+1)+".png");
export async function publishMilan0607() {
  const databaseUrl = process.env.DATABASE_URL;
  if (process.env.NODE_ENV !== "production" || !databaseUrl ||
    new URL(databaseUrl).pathname !== "/dhl_migration_20261211_v3") return;

  const download = process.env.DHL_AC_MILAN_0607_DOWNLOAD_URL;
  if (!download || !/^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view(?:\?.*)?$/.test(download)) {
    throw new Error("AC Milan 0607 download URL is missing or invalid");
  }
  const db = await getDb();
  if (!db) throw new Error("AC Milan 0607 requires the production database");

  await db.transaction(async tx => {
    const [category] = await tx.select({ id: categories.id }).from(categories)
      .where(eq(categories.slug, "font-chu-the-thao")).for("update");
    if (!category) throw new Error("Football nameset category not found");

    const [current] = await tx.select({ id: products.id }).from(products).where(eq(products.slug, slug));
    if (current) return;

    const [inserted] = await tx.insert(products).values({
      slug,
      name: "Bộ font số áo AC Milan 2006–2007 Home Gold – DHL Sport",
      nameEn: "AC Milan 2006–2007 Home Gold Jersey Font – DHL Sport",
      description: "Bộ chữ và số áo sân nhà AC Milan mùa 2006/07, màu vàng đồng viền đen. Chọn một trong 42 nameset dựng sẵn hoặc gõ tên riêng bằng font tiếng Anh và tiếng Việt. Bộ vector có số áo, số quần 0–9, chữ A–Z, 67 ký tự tiếng Việt bổ sung và 12 dấu rời. Đây là bản tái dựng theo ảnh. Cách ghi tên từng cầu thủ chưa được xác minh đầy đủ.",
      descriptionEn: "Recreated AC Milan 2006/07 home lettering in bronze gold with a dark outline. Choose from 42 ready-made player namesets or type custom names with the English and Vietnamese fonts. The vectors include shirt and shorts numbers 0–9, A–Z, 67 additional Vietnamese characters and 12 separate accents. Individual player spellings on match shirts have not all been verified.",
      specs: "ZIP gồm 2 SVG, 2 PDF và 2 EPS có và không logo, kèm 2 TTF đơn sắc EN và VI. Số áo cao 250 mm kể cả viền 5 mm, số quần cao 100 mm, thân chữ cao 70 mm. Dùng SVG để giữ màu, viền, logo và sao. Khi dàn in, có thể xóa nhóm website-dhlstores-com. Màu RGB #B59A5D và #272B30 chưa in thử CMYK. Chỉ giao file số.",
      specsEn: "ZIP includes SVG, PDF and EPS with and without the crest, plus two monochrome TTF fonts (EN and VI). Shirt numbers measure 250 mm including a 5 mm outline, shorts numbers 100 mm and capitals 70 mm. Use SVG for colours, outlines, crest and star. Remove the website-dhlstores-com group if needed before printing. RGB colours #B59A5D and #272B30 have not been proofed in CMYK. Digital download only.",
      price: "99000",
      priceUsd: "4",
      type: "digital",
      categoryId: category.id,
      image: gallery[0],
      gallery: JSON.stringify(gallery),
      fileSize: "6.51 MB",
      stock: 9999,
    });
    // Only the paid-download flow reads this table.
    await tx.insert(productDownloadLinks).values({ productId: Number(inserted.insertId), driveUrl: download });
  });
}
