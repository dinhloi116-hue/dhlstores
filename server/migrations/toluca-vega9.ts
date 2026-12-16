import { eq } from "drizzle-orm";
import { categories, productDownloadLinks, products } from "../../drizzle/schema";
import { getDb } from "../db";

const slug = "nameset-toluca-2026-2027-special-a-vega-9-vector";
const gallery = Array.from({length:5},(_,i)=>"https://dhlstores.com/previews/toluca-vega9/"+(i+1)+".png");
export async function publishTolucaVega() {
  const databaseUrl = process.env.DATABASE_URL;
  if (process.env.NODE_ENV !== "production" || !databaseUrl ||
    new URL(databaseUrl).pathname !== "/dhl_migration_20261211_v3") return;

  const download = process.env.DHL_TOLUCA_VEGA_DOWNLOAD_URL;
  if (!download || !/^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view(?:\?.*)?$/.test(download)) {
    throw new Error("Toluca Vega 9 download URL is missing or invalid");
  }
  const db = await getDb();
  if (!db) throw new Error("Toluca Vega 9 requires the production database");

  await db.transaction(async tx => {
    const [category] = await tx.select({ id: categories.id }).from(categories)
      .where(eq(categories.slug, "font-chu-the-thao")).for("update");
    if (!category) throw new Error("Football nameset category not found");

    const [current] = await tx.select({ id: products.id }).from(products).where(eq(products.slug, slug));
    if (current) return;

    const [inserted] = await tx.insert(products).values({
      slug,
      name: "Nameset Toluca 2026–2027 Special A.VEGA 9 – File vector DHL Sport",
      nameEn: "Toluca 2026–2027 Special A.VEGA 9 Nameset – Vector Artwork | DHL Sport",
      description: "Mẫu A.VEGA 9 phiên bản Toluca Special nổi bật với 12 sao đỏ, pháo hoa và ruy băng xanh – trắng – đỏ. Bên trong số 9 viền xanh là các họa tiết Mexico nét mảnh màu xám. Tên A.VEGA được tách riêng để dễ chỉnh sửa. Hai phiên bản giữ cùng bố cục, một bản có logo đỏ ở chân số và một bản không logo.",
      descriptionEn: "The Toluca Special A.VEGA 9 design features 12 red stars, fireworks and a green, white and red ribbon. Fine grey Mexican motifs fill the green-outlined number. The A.VEGA lettering is separately editable. Choose the version with a red monogram at the base of the number or the matching version without it.",
      specs: "ZIP gồm 2 SVG nền trong suốt, 2 PDF vector và 2 EPS vector. Kích thước ước tính theo ảnh mẫu (rộng × cao) của số 9 là 125 × 230 mm, tên A.VEGA là 196 × 25 mm. Khi dàn in, xóa nhóm dhlstores.com nằm ngoài hình và kiểm tra lại tỷ lệ, màu sắc. Đây là mẫu vector tái dựng cố định, không kèm bộ chữ A–Z, bộ số 0–9, TTF hay sản phẩm vật lý.",
      specsEn: "ZIP with two transparent SVGs, two vector PDFs and two vector EPS files. Approximate dimensions estimated from reference photos (width × height) are 125 × 230 mm for the number and 196 × 25 mm for the name. Remove the separate dhlstores.com group outside the artwork and check scale and colours before printing. Fixed digital reconstruction only. No full alphabet, numeral set, TTF or physical item included.",
      price: "50000",
      priceUsd: "3",
      type: "digital",
      categoryId: category.id,
      image: gallery[0],
      gallery: JSON.stringify(gallery),
      fileSize: "509 KB",
      stock: 9999,
    });
    // Only the paid-download flow reads this table.
    await tx.insert(productDownloadLinks).values({ productId: Number(inserted.insertId), driveUrl: download });
  });
}
