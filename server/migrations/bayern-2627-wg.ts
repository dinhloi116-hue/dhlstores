import { eq } from "drizzle-orm";
import { categories, productDownloadLinks, products } from "../../drizzle/schema";
import { getDb } from "../db";

const slug = "font-vector-bayern-munich-2026-2027-home-white-gold";
const gallery = Array.from({length:10},(_,i)=>"https://dhlstores.com/previews/bayern-2627-wg/"+(i+1)+".png");
export async function publishBayern2627() {
  const databaseUrl = process.env.DATABASE_URL;
  if (process.env.NODE_ENV !== "production" || !databaseUrl ||
    new URL(databaseUrl).pathname !== "/dhl_migration_20261211_v3") return;

  const download = process.env.DHL_BAYERN_2627_WG_DOWNLOAD_URL;
  if (!download || !/^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view(?:\?.*)?$/.test(download)) {
    throw new Error("Bayern 2627 download URL is missing or invalid");
  }
  const db = await getDb();
  if (!db) throw new Error("Bayern 2627 requires the production database");

  await db.transaction(async tx => {
    const [category] = await tx.select({ id: categories.id }).from(categories)
      .where(eq(categories.slug, "font-chu-the-thao")).for("update");
    if (!category) throw new Error("Football nameset category not found");

    const [current] = await tx.select({ id: products.id }).from(products).where(eq(products.slug, slug));
    if (current) return;

    const [inserted] = await tx.insert(products).values({
      slug,
      name: "Font vector Bayern Munich 2026–2027 Home White Gold | ĐHL SPORTS",
      nameEn: "Bayern Munich 2026–2027 Home White Gold Vector Font | ĐHL SPORTS",
      description: "Bộ font vector tên số Bayern Munich 2026–2027 Home White Gold của ĐHL SPORTS là bộ thiết kế kỹ thuật số tái dựng theo ảnh nameset trắng viền vàng, phù hợp với phong cách áo sân nhà nền đỏ của Bayern. Tông trắng ngà kết hợp đường viền vàng mảnh tạo độ tương phản rõ ràng khi bố trí tên và số trên áo bóng đá. Bộ file dành cho người thiết kế nameset, cửa hàng build áo, đơn vị gia công in chuyển nhiệt và người sưu tầm tài nguyên đồ họa bóng đá.\n\nBỘ TÊN SỐ WHITE GOLD GỒM NHỮNG GÌ?\n• Đủ 10 chữ số áo từ 0 đến 9, chiều cao ngoài 25 cm; từng số giữ tỷ lệ chiều rộng và góc vát riêng.\n• Đủ 10 chữ số quần từ 0 đến 9, chiều cao 100 mm, thuận tiện khi bố trí số trên quần thi đấu.\n• Bảng chữ cái A–Z, bộ chữ tiếng Việt có dấu, Đ, Ơ, Ư và các dấu rời; thân chữ vector cao 50 mm.\n• 11 mẫu ghép tên số tham khảo: GNABRY 7, SAIBARI 34, DAVIES 19, MINJAE 3, OLISE 17, PAVLOVIĆ 45, LUIS DÍAZ 14, N.JACKSON 11, MUSIALA 10, KANE 9 và KIMMICH 6. Các mẫu minh họa cách sắp xếp tên thẳng và số áo, không phải xác nhận danh sách thi đấu chính thức.\n\nĐỊNH DẠNG FILE VÀ KHẢ NĂNG CHỈNH SỬA\nMột gói ZIP chứa đúng 5 file: 1 SVG tổng hợp, 1 PDF vector, 1 EPS vector và 2 font TTF EN/VI. Trong SVG, chữ, số, viền và logo được tổ chức theo nhóm để dễ chọn, sao chép, đổi màu và điều chỉnh kích thước. Đường viền vàng được dựng bằng hình vector có diện tích thực, không phụ thuộc vào thuộc tính độ dày nét. Thiết kế không nhúng ảnh bitmap, không có nền, thuận tiện khi đưa vào quy trình dàn trang sản xuất.\n\nHAI FONT TTF TIẾNG ANH VÀ TIẾNG VIỆT\nFont EN hỗ trợ gõ tên bằng chữ Latin; font VI bổ sung các ký tự tiếng Việt cần thiết để cá nhân hóa tên người mặc. Cả hai font đều có chữ số, ánh xạ chữ thường sang chữ hoa và tên cài đặt mang hậu tố dhlstores.com. TTF là bản đơn sắc để nhập nội dung nhanh; muốn giữ hiệu ứng trắng viền vàng và logo chân số, hãy sử dụng SVG/PDF/EPS thay vì chỉ gõ bằng TTF.\n\nHƯỚNG DẪN SỬ DỤNG\nGiải nén ZIP, chọn định dạng phù hợp với phần mềm đồ họa. Khi thiết kế áo theo yêu cầu, chọn chữ và số trong SVG, ghép tên, căn khoảng cách rồi kiểm tra kích thước bằng đơn vị mm hoặc cm. Khi cần gõ nhanh, có thể cài TTF EN hoặc VI và chuyển chữ thành đường cong trước khi xử lý tiếp. Điều chỉnh độ rộng tổng thể của tên theo vùng in thực tế; kiểm tra tỷ lệ số, vị trí logo, màu nền áo và khoảng cách giữa các ký tự. Nên in mẫu kiểm tra màu và khả năng tương thích phần mềm trước khi sản xuất hàng loạt.\n\nLƯU Ý KHI MUA FILE\nĐây là bộ tài nguyên thiết kế tái dựng, không phải áo đấu, decal đã in hay nameset vật lý. Không phải file chính hãng được xác nhận bởi câu lạc bộ. Một số chi tiết được suy dựng từ ảnh; màu hiển thị RGB có thể khác màu thành phẩm khi in PET hoặc chuyển nhiệt. Khả năng sử dụng thương mại, thông số ép và màu in cần được xác minh riêng. Bộ file chưa được kiểm thử trực tiếp trên CorelDRAW hoặc Windows.\n\nGIÁ BÁN TRỌN BỘ: 99.000đ hoặc 4 USD. Mã sản phẩm BAYERN-2627-HOME-WG. Xem hình ảnh chi tiết, bảng chữ và bộ số tại dhlstores.com. Bạn nhận đủ 5 file trong một gói tải về duy nhất.",
      descriptionEn: "The Bayern Munich 2026–2027 Home White Gold nameset vector pack by ĐHL SPORTS is a digitally reconstructed design resource inspired by reference photographs of white lettering and numbers with gold outlines. The warm white and fine gold border complement the red home-shirt colour scheme. This collection is intended for football shirt customisation, nameset layout, digital artwork preparation and graphic design projects.\n\nWHAT IS INCLUDED?\n• Shirt numbers 0–9 at an outer height of 250 mm, with individual digit proportions and distinctive angled corners.\n• Shorts numbers 0–9 at an outer height of 100 mm, ready for layout alongside the shirt artwork.\n• Uppercase A–Z lettering, Vietnamese characters, including Đ, Ơ and Ư, plus separate accent marks. The vector letter body height is 50 mm.\n• Eleven illustrative nameset layouts based on supplier reference images: GNABRY 7, SAIBARI 34, DAVIES 19, MINJAE 3, OLISE 17, PAVLOVIĆ 45, LUIS DÍAZ 14, N.JACKSON 11, MUSIALA 10, KANE 9 and KIMMICH 6. These are layout examples rather than a verified official season roster.\n\nEDITABLE VECTOR FILES\nThe single ZIP contains exactly five files: one complete SVG, one vector PDF, one vector EPS and two TrueType fonts for English and Vietnamese. The SVG contains organised groups of lettering, digits, outlines and crests so that individual elements can be selected, copied and resized. The gold border is constructed as filled vector geometry rather than an editable stroke-width effect. The artwork has no embedded bitmap or background, making it suitable for further layout preparation in compatible vector design software.\n\nENGLISH AND VIETNAMESE TTF FONTS\nThe EN font supports Latin lettering and the VI font extends the character set for Vietnamese personal names. Both contain digits, uppercase mapping for lowercase input, and internal font names carrying the dhlstores.com suffix. They are monochrome fonts for fast text entry. To reproduce the white-and-gold artwork or the crest on the shirt digits, use the supplied vector elements. The TTF files do not reproduce multiple colours or the crest automatically.\n\nWORKFLOW SUGGESTIONS\nExtract the ZIP and select the file format supported by your design software. Assemble individual vector letters and digits for the required name and number, adjusting spacing and layout without distorting the original shapes. Alternatively, use the TTF fonts for text entry and convert the text to curves before further editing. Check the physical print area, final measurements, contrast against the garment and crest placement before production. Test the output in your own software and printing workflow, including colour conversion and material compatibility, before committing to a full print run.\n\nIMPORTANT NOTES\nThis is a digital design pack, not a physical jersey, printed transfer or official licensed nameset. The season label and example layouts are based on supplier references; some details are reconstructed. RGB colours may differ from printed colours. CorelDRAW, Windows installation, PET printing and commercial usage rights have not been independently verified.\n\nFULL PACK PRICE: VND 99,000 or USD 4. Product code: BAYERN-2627-HOME-WG. View the design previews at dhlstores.com.",
      specs: "Gói ZIP gồm 3 file vector SVG, PDF, EPS và 2 font TTF tiếng Anh, tiếng Việt. Chỉ giao file kỹ thuật số.",
      specsEn: "ZIP with SVG, PDF, EPS and two TTF fonts for English and Vietnamese. Digital download only.",
      price: "99000",
      priceUsd: "4",
      type: "digital",
      categoryId: category.id,
      image: gallery[0],
      gallery: JSON.stringify(gallery),
      fileSize: "327 KB",
      stock: 9999,
    });
    // Only the paid-download flow reads this table.
    await tx.insert(productDownloadLinks).values({ productId: Number(inserted.insertId), driveUrl: download });
  });
}
