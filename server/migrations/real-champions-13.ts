import { eq } from "drizzle-orm";
import { categories, productDownloadLinks, products } from "../../drizzle/schema";
import { getDb } from "../db";

const slug = "real-madrid-champions-13-2018-vector";
const gallery = Array.from({length:5},(_,i)=>"https://dhlstores.com/previews/real-champions-13/"+(i+1)+".png");
export async function publishReal13() {
  const databaseUrl = process.env.DATABASE_URL;
  if (process.env.NODE_ENV !== "production" || !databaseUrl ||
    new URL(databaseUrl).pathname !== "/dhl_migration_20261211_v3") return;

  const download = process.env.DHL_REAL_CHAMPIONS_13_DOWNLOAD_URL;
  if (!download || !/^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view(?:\?.*)?$/.test(download)) {
    throw new Error("Real Champions 13 download URL is missing or invalid");
  }
  const db = await getDb();
  if (!db) throw new Error("Real Champions 13 requires the production database");

  await db.transaction(async tx => {
    const [category] = await tx.select({ id: categories.id }).from(categories)
      .where(eq(categories.slug, "ten-so-ao-bong-da")).for("update");
    if (!category) throw new Error("Football nameset category not found");

    const [current] = await tx.select({ id: products.id }).from(products).where(eq(products.slug, slug));
    if (current) return;

    const [inserted] = await tx.insert(products).values({
      slug,
      name: "File vector Real Madrid Champions 13 – 2018 DHL Sport",
      nameEn: "Real Madrid Champions 13 – 2018 Commemorative Vector Artwork | DHL Sport",
      description: "Mẫu tên số kỷ niệm chức vô địch châu Âu lần thứ 13 của Real Madrid năm 2018. Chữ CHAMPIONS đi cùng số 13 xanh cổ vịt đổ bóng đen, 13 ngôi sao xám và các năm vô địch từ 1956 đến 2018. Bộ vector tái dựng có hai phiên bản để chọn khi in, có logo trắng ở chân số hoặc không logo.",
      descriptionEn: "A reconstruction of the 2018 design celebrating Real Madrid’s 13th European title. Teal numerals with black shadows sit beneath the CHAMPIONS lettering, with 13 grey stars and the title years from 1956 to 2018. Choose the version with white crests at the base of the numbers or the crest-free version.",
      specs: "Tải 1 ZIP gồm 2 SVG, 2 PDF vector và 2 EPS vector. Số 13 cao 250 mm tính cả bóng. SVG nền trong suốt, màu RGB, có thể chỉnh kích thước theo tỷ lệ. Kiểm tra màu và kích thước trên phần mềm in trước khi sản xuất. Chỉ giao file thiết kế cố định, không kèm bảng chữ, bộ số 0–9, font TTF, áo hay decal vật lý.",
      specsEn: "One ZIP contains 2 SVG, 2 vector PDF and 2 vector EPS files. The number 13 measures 250 mm including its shadow. Transparent SVG background and RGB colours. Check scale and colour before printing. Fixed digital artwork only. No complete alphabet, digit set, TTF font, jersey or physical transfer included.",
      price: "50000",
      priceUsd: "3",
      type: "digital",
      categoryId: category.id,
      image: gallery[0],
      gallery: JSON.stringify(gallery),
      fileSize: "139 KB",
      stock: 9999,
    });
    // Only the paid-download flow reads this table.
    await tx.insert(productDownloadLinks).values({ productId: Number(inserted.insertId), driveUrl: download });
  });
}
