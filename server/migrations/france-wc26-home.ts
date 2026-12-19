import { eq } from "drizzle-orm";
import { categories, productDownloadLinks, products } from "../../drizzle/schema";
import { getDb } from "../db";
import { franceSlug as slug } from "../../shared/france-wc26-listing";

const gallery = Array.from({length:10},(_,i)=>"https://dhlstores.com/previews/france-wc26-home/"+(i+1)+".png");
export async function publishFranceHome() {
  const databaseUrl = process.env.DATABASE_URL;
  if (process.env.NODE_ENV !== "production" || !databaseUrl ||
    new URL(databaseUrl).pathname !== "/dhl_migration_20261211_v3") return;

  const download = process.env.DHL_FRANCE_2026_HOME_WC_DOWNLOAD_URL;
  if (!download || !/^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view(?:\?.*)?$/.test(download)) {
    throw new Error("France Home 2026 download URL is missing or invalid");
  }
  const db = await getDb();
  if (!db) throw new Error("France Home 2026 requires the production database");

  await db.transaction(async tx => {
    const [category] = await tx.select({ id: categories.id }).from(categories)
      .where(eq(categories.slug, "font-chu-the-thao")).for("update");
    if (!category) throw new Error("Football nameset category not found");

    const [current] = await tx.select({ id: products.id }).from(products).where(eq(products.slug, slug));
    if (current) return;

    const [inserted] = await tx.insert(products).values({
      slug,
      name: "Font áo đấu tuyển Pháp World Cup 2026 sân nhà – Trắng bóng đồng, Việt hóa",
      nameEn: "France 2026 World Cup Home Jersey Font and Namesets – White Copper",
      description: "Bạn muốn đặt MBAPPE 10 lên bản mẫu áo sân nhà tuyển Pháp hay thay bằng tên tiếng Việt của khách? Bộ font áo đấu Pháp World Cup 2026 Home White Copper có sẵn cả hai cách làm. Bạn có thể chọn một trong 16 bộ tên số đã ghép hoặc gõ tên riêng bằng phông Việt hóa rồi căn theo mẫu.\n\nMặt trắng, bóng đồng trên nền áo xanh\n\nChữ in hoa và chữ số cùng nghiêng 8° về bên phải. Các góc vát tạo nét gọn ở đầu và chân số. Trên số 8, đường bóng màu đồng chạy dọc cạnh phải và theo sát hai khoảng trống bên trong. Nhìn gần chân số, bạn sẽ thấy huy hiệu FFF hai sao cao 17,5 mm. Bộ số quần dùng cùng dáng số và bỏ huy hiệu để giữ nét rõ ở kích thước nhỏ.\n\nNền xanh trong ảnh giúp bạn hình dung rõ độ tương phản trên áo. Khi mở tệp vector, hãy đặt một lớp màu tối bên dưới để nhìn rõ phần trắng. Bạn có thể thay màu nền này theo ảnh áo của khách và ẩn nó trước khi xuất bản in.\n\n16 mẫu tên số để chọn hoặc chỉnh sửa\n\nCó 14 mẫu theo tên in trên áo trong danh sách World Cup, từ KONE 6, DEMBELE 7, MBAPPE 10 đến CHERKI 24 và AKLIOUCHE 25. Tên cầu thủ giữ kiểu viết hoa không dấu. Hai mẫu T.HERNANDEZ 19 và L.HERNANDEZ 21 giữ dấu chấm sau chữ cái đầu. ZAIRE-EMERY 18 giữ gạch nối.\n\nHai mẫu bổ sung theo ảnh tham khảo là CAMAVINGA 6 và EKITIKE 22. Nếu khách chọn số 6 hoặc 22, hãy đối chiếu cả tên. Hai mẫu tương ứng trong nhóm World Cup là KONE 6 và MATETA 22.\n\nNăm tệp trong một gói ZIP\n\nSVG, PDF và EPS giữ mặt trắng, bóng đồng và huy hiệu ở chân số lưng. Trong SVG, bạn có thể chọn riêng nhóm tên, từng chữ số và các phần màu. Bảng vector gồm hai dãy số 0–9 cho áo và quần, 122 ký tự cùng 12 dấu rời.\n\nHai phông TTF dùng để gõ tên và số đơn sắc. Bản EN có chữ Latin và các ký tự quốc tế. Bản VI có thêm Đ và đủ dấu cho 12 nhóm nguyên âm tiếng Việt. Phím chữ thường cũng cho ra chữ hoa. Khi cần bóng đồng và huy hiệu, hãy lấy các chi tiết màu từ bản vector.\n\nCăn tên và số theo cỡ người lớn\n\nTrong tệp gốc, số lưng cao 25 cm, số quần cao 10 cm và thân chữ in hoa cao 54 mm. Khoảng cách từ chân chữ đến đỉnh số là 25 mm. Với tên có dấu, hãy đo phần thân chữ trước rồi kiểm tra khoảng trống quanh các dấu.\n\nĐể làm mẫu riêng cho khách, hãy sao chép một nhóm sang trang mới. Chọn phông VI để gõ tên như NGUYỄN hoặc ĐỨC, kiểm tra dấu và căn giữa theo cả cụm số. Với tên dài, thử thu khoảng cách giữa các chữ trước khi đổi kích thước. Giữ đúng tỷ lệ ngang dọc để góc nghiêng và độ dày nét được đồng đều.\n\nTrước khi gửi bản duyệt, hãy giữ một bản còn sửa được chữ. Ở bản gửi đi, chuyển tên thành đường vector để máy nhận vẫn hiển thị đúng khi chưa cài phông.\n\nThông tin đặt mua\n\nGiá trọn bộ tại Việt Nam là 99.000đ. Giá quốc tế là 4 USD. Mã sản phẩm FRANCE-2026-HOME-WC. Sau khi thanh toán thành công, bạn có thể tải trọn bộ trong một tệp ZIP. Gói tải không bao gồm áo, bộ ép nhiệt hay dịch vụ in.\n\nHai phông đã được kiểm tra bằng các dòng gõ thử. Màu sắc trên màn hình có thể khác khi in. Bộ này chưa được in thử trên PET hoặc kiểm chứng với từng phần mềm và cấu hình CMYK. Hãy thử một mẫu nhỏ trên vật liệu thực tế và xác nhận quyền sử dụng biểu trưng trước khi sản xuất.",
      descriptionEn: "Start with MBAPPE 10 for a France home shirt mockup, or type a name like NGUYỄN for a personalised order. The France 2026 World Cup Home Jersey Font in White Copper gives you 16 assembled namesets, separate sets of back and shorts numbers, and two typefaces for custom lettering.\n\nWhite lettering with a copper shadow\n\nThe letters and numbers lean 8° to the right. Angled corners cut across the top and bottom of the digits. On the number 8, you can follow the copper edge down the right side and around the two openings. A 17.5 mm FFF crest with two stars sits near the foot of each back digit. The smaller shorts numbers keep the same angular shape and omit the crest.\n\nThe blue background in the gallery shows how the white lettering reads on a dark shirt. When you open the vector artwork, place a dark layer underneath to see the white shapes clearly. Swap in a shirt photo for a customer proof and hide that layer before exporting the artwork.\n\n16 namesets, including two extra options\n\nFourteen layouts follow the shirt names on France’s World Cup list. They include KONE 6, DEMBELE 7, MBAPPE 10, CHERKI 24 and AKLIOUCHE 25. The player names use unaccented capitals. T.HERNANDEZ 19 and L.HERNANDEZ 21 keep the full stop after the initial, and ZAIRE-EMERY 18 keeps the hyphen.\n\nThe final gallery image also shows two reference designs, CAMAVINGA 6 and EKITIKE 22. These are extra options. For the World Cup versions of those numbers, choose KONE 6 and MATETA 22.\n\nFive files in one ZIP\n\nThe SVG, PDF and EPS preserve the white faces, copper shadows and back-number crests. Open the SVG to work with individual names, digits and colour shapes. The vector sheet includes two sets of digits from 0 to 9, 122 characters and 12 separate diacritics.\n\nUse the two single-colour TTF fonts to type custom names and numbers. The EN font covers Latin capitals and selected international characters. The VI font adds Đ and all six tone forms for each of the 12 Vietnamese vowels. Lowercase keys also produce capitals. Use the vector artwork for the copper shadows and crests.\n\nHow to size a custom layout\n\nThe adult artwork uses 25 cm back numbers, 10 cm shorts numbers and a 54 mm capital height. The gap between the bottom of the lettering and the top of the number is 25 mm. Measure the capital height without accents, then check the clearance above and below accented letters.\n\nCopy a layout to a new page and centre the name over the full number. For longer names, adjust letter spacing first. Keep the proportions locked when resizing. Save an editable copy, then convert the type to outlines for a proof that will display on a computer without the fonts installed.\n\nOrdering and production notes\n\nThe complete download costs US$4 internationally or 99,000 VND in Vietnam. Product code FRANCE-2026-HOME-WC. Download all five files in one ZIP after payment. This is a digital product. Shirts, physical transfers and printing services are excluded.\n\nBoth fonts have been checked with sample text. Colours can vary on screen and in print. PET film output, CMYK colour matching and compatibility with every design application remain unverified. Test a small sample on your material and confirm your rights to use the crest before production.",
      specs: "Chọn nhanh một trong 16 mẫu tên số hoặc gõ tên riêng có dấu. Gói tải gồm SVG, PDF, EPS và hai phông TTF EN, VI. Bản vector giữ mặt trắng, bóng đồng và huy hiệu FFF dưới chân số lưng. Số lưng 25 cm, số quần 10 cm. Mã FRANCE-2026-HOME-WC.",
      specsEn: "Choose from 16 France namesets or type a custom name with Vietnamese accents. One ZIP includes SVG, PDF, EPS and two TTF fonts. The vector artwork preserves the white lettering, copper shadows and FFF crests on the back numbers. Back numbers 25 cm, shorts numbers 10 cm. SKU FRANCE-2026-HOME-WC.",
      price: "99000",
      priceUsd: "4",
      type: "digital",
      fileSize: "375 KB",
      stock: 9999,
      categoryId: category.id,
      image: gallery[0],
      gallery: JSON.stringify(gallery),
    });
    // Only the paid-download flow reads this table.
    await tx.insert(productDownloadLinks).values({ productId: Number(inserted.insertId), driveUrl: download });
  });
}
