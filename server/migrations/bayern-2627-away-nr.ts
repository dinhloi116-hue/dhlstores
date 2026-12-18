import { eq } from "drizzle-orm";
import { categories, productDownloadLinks, products } from "../../drizzle/schema";
import { getDb } from "../db";

const slug = "font-bayern-munich-2026-2027-away-navy-red";
const gallery = Array.from({length:10},(_,i)=>"https://dhlstores.com/previews/bayern-2627-away-nr/"+(i+1)+".png");
export async function publishBayernAway2627() {
  const databaseUrl = process.env.DATABASE_URL;
  if (process.env.NODE_ENV !== "production" || !databaseUrl ||
    new URL(databaseUrl).pathname !== "/dhl_migration_20261211_v3") return;

  const download = process.env.DHL_BAYERN_2627_AWAY_NR_DOWNLOAD_URL;
  if (!download || !/^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view(?:\?.*)?$/.test(download)) {
    throw new Error("Bayern Away 2627 download URL is missing or invalid");
  }
  const db = await getDb();
  if (!db) throw new Error("Bayern Away 2627 requires the production database");

  await db.transaction(async tx => {
    const [category] = await tx.select({ id: categories.id }).from(categories)
      .where(eq(categories.slug, "font-chu-the-thao")).for("update");
    if (!category) throw new Error("Football nameset category not found");

    const [current] = await tx.select({ id: products.id }).from(products).where(eq(products.slug, slug));
    if (current) return;

    const [inserted] = await tx.insert(products).values({
      slug,
      name: "Font tên số áo Bayern Munich 2026–2027 Away Navy Red | ĐHL SPORTS",
      nameEn: "Bayern Munich 2026–2027 Away Navy Red Shirt Font and Numbers | ĐHL SPORTS",
      description: "Font Bayern Munich 2026–2027 Away Navy Red\n\nỞ mẫu KANE 9, tên nằm gọn dưới một chữ số. Sang mẫu LUIS DÍAZ 14, bạn cần căn giữa hai từ trên cặp số có bề ngang khác nhau. Bộ font Bayern Munich 2026–2027 Away Navy Red của ĐHL SPORTS có sẵn cả hai mẫu để bạn đối chiếu khi dàn tên theo yêu cầu riêng.\n\nSố áo và số quần\n\nBộ số lưng 0–9 có thân xanh navy, góc vát, đường chỉ mảnh chạy bên trong và bóng đỏ lệch xuống bên phải. Huy hiệu nằm ở chân số. Khi ghép số 10 hay 11, bạn có thể căn theo bề ngang riêng của số 1 để hai chữ số đứng gần nhau vừa đủ mà vẫn giữ được khoảng hở giữa các lớp bóng.\n\nSố lưng cao 25 cm tính cả bóng đỏ. Bộ số quần 0–9 cao 10 cm, dùng thân trắng và bóng đỏ. Hãy đặt một nền tối tạm thời phía sau để nhìn rõ phần trắng khi dàn trên trang giấy trắng. Tắt nền thử trước khi xuất file cho xưởng.\n\nGõ tên tiếng Việt và tên quốc tế\n\nBảng chữ vector có 120 ký tự và 12 dấu rời. Thân chữ hoa cao 5 cm, chưa tính phần dấu nhô ra. Khi gõ NGUYỄN hay ĐẶNG, hãy chừa chỗ cho dấu phía trên lẫn dấu nặng phía dưới. Căn theo đường chân chữ sẽ giúp các tên cùng hàng đều hơn so với căn theo mép ngoài của toàn bộ dấu.\n\nHai font TrueType đều hiển thị kiểu chữ in hoa. Bản EN dùng cho tên quốc tế, có chữ Í để gõ DÍAZ. Bản VI bổ sung chữ Đ và các nguyên âm tiếng Việt đủ thanh. Bạn có thể dùng chữ thường khi nhập danh sách và xem kết quả ở dạng chữ hoa. Hai font cho nét đơn sắc. Để giữ đường chỉ, bóng đỏ và huy hiệu như ảnh mẫu, hãy lấy số từ bản vector màu.\n\n11 mẫu tên và số\n\nBộ mẫu gồm KIMMICH 6, GNABRY 7, KANE 9, MUSIALA 10, N.JACKSON 11, LUIS DÍAZ 14, OLISE 17, DAVIES 19, LAIMER 27, SAIBARI 34 và KARL 42. Đây là các bố cục minh họa theo tư liệu thiết kế. Bạn có thể dùng mẫu có độ dài tên gần với đơn hàng để thử khoảng cách trước khi ghép cả đội.\n\nCách dùng 5 tệp trong ZIP\n\nGiải nén để lấy một SVG, một PDF, một EPS và hai font TTF EN, VI. Ba bản vector giữ cùng bố cục và màu. Chọn một bản để chỉnh sửa, giữ riêng bản gốc và sao chép nhóm tên, số cần dùng sang trang mới. Nếu chỉ cần đổi tên, hãy cài font phù hợp, gõ tên mới rồi căn giữa theo cụm số.\n\nVới đơn đặt áo theo đội, thử trước tên dài nhất, tên ngắn nhất và một tên có dấu kép. In thử trên giấy ở tỷ lệ 100% rồi đặt lên lưng áo để xem khoảng cách từ tên đến cổ áo. Khi đã chọn được vị trí, dùng cùng một đường căn cho các mẫu còn lại.\n\nKhi đổi kích thước, khóa tỷ lệ cả nhóm để đường chỉ và bóng đi cùng thân số. Đo lại chiều cao bằng milimét sau khi nhập file. Giữ một bản chữ còn sửa được và chuyển chữ thành đường nét trên bản gửi xưởng. Trước khi làm cả lô, hãy kiểm tra một mẫu ở kích thước thật trên vật liệu dự kiến.\n\nGiá và lưu ý\n\nMã sản phẩm BAYERN-2627-AWAY-NR. Giá trong nước 99.000đ, giá quốc tế 4 USD. Đây là bộ tệp kỹ thuật số. Gói này không bao gồm áo, bộ ép nhiệt vật lý hoặc dịch vụ in. Bộ tệp chưa được thử trực tiếp trong CorelDRAW hay in trên màng PET. Màu hiển thị có thể khác thành phẩm. Hãy liên hệ ĐHL SPORTS để xác nhận phạm vi sử dụng và khả năng tương thích với phần mềm của bạn trước khi mua.",
      descriptionEn: "Bayern Munich 2026–2027 Away Navy Red font\n\nIn the KANE 9 layout, a short name sits neatly below a single digit. LUIS DÍAZ 14 calls for a different approach. The two words sit above a narrow 1 and a much wider 4. Both arrangements are in the Bayern Munich 2026–2027 Away Navy Red set from ĐHL SPORTS, so you can try each layout with a custom name before you set up a full team sheet.\n\nShirt and shorts numbers\n\nThe back numbers run from 0 to 9. Each navy digit has clipped corners, a fine inset line and a red shadow that falls to the lower right. A small crest sits at the foot of the number. Compare 10 and 11 side by side to see how much space the narrow 1 needs. When pairing digits, check the gap between the red shadows as well as the navy shapes.\n\nThe back numbers measure 25 cm high including the shadow. A separate set of white digits with red shadows measures 10 cm high for shorts. On a white artboard, add a temporary dark background to see the white shapes clearly. Hide it before exporting your production artwork.\n\nEnglish and Vietnamese lettering\n\nThe vector sheet includes 120 characters and 12 separate accent marks. Capitals measure 5 cm high before accents. Leave room above NGUYỄN for the stacked marks and below ĐẶNG for the dot. Align names on the baseline to keep the lettering level across a row of players.\n\nBoth TrueType fonts display capitals even when you type in lowercase. The EN font includes the accented Í in DÍAZ. Choose VI for Vietnamese names with Đ, vowel marks and tones. The fonts produce single-colour lettering and numbers. Use the colour vectors for the inset lines, shadows and crests shown in the previews.\n\nEleven sample layouts\n\nThe set includes KIMMICH 6, GNABRY 7, KANE 9, MUSIALA 10, N.JACKSON 11, LUIS DÍAZ 14, OLISE 17, DAVIES 19, LAIMER 27, SAIBARI 34 and KARL 42. These examples follow the supplied design references. For a custom order, start with the example closest to your lettering width and number combination.\n\nUsing the five files in the ZIP\n\nExtract the SVG, PDF, EPS and two TTF fonts. Each vector format contains the same colour artwork. Keep the original intact and copy the number group you need into a new document. To change the name, install the appropriate font, type the new text and centre it on the complete number.\n\nTry your longest and shortest names and one with stacked accents. Print a paper proof at 100% and place it on the shirt to check the distance from the collar. Lock the aspect ratio when resizing the whole group. Check the height in millimetres after import and keep an editable copy before converting your text to outlines for the print shop.\n\nPrice and format\n\nSKU BAYERN-2627-AWAY-NR. International price USD 4. Vietnam price 99,000 VND. This is a digital product. Shirts, physical transfers and printing services are excluded. The files have not been tested directly in CorelDRAW or printed on PET film. Screen and print colours may differ. Contact ĐHL SPORTS to check software requirements and permitted uses before buying.",
      specs: "Gõ tên tiếng Việt với đầy đủ dấu, ghép số lưng navy bóng đỏ và đặt cạnh bộ số quần trắng để duyệt cả bộ áo. Gói 5 tệp gồm SVG, PDF, EPS, TTF EN và TTF VI với 11 mẫu tên số trong các bản vector.",
      specsEn: "Type custom names in English or Vietnamese and pair them with navy back numbers and white shorts numbers. Each colour vector sheet includes 11 layouts. The ZIP contains SVG, PDF, EPS and two single-colour TrueType fonts.",
      price: "99000",
      priceUsd: "4",
      type: "digital",
      categoryId: category.id,
      image: gallery[0],
      gallery: JSON.stringify(gallery),
      fileSize: "399 KB",
      stock: 9999,
    });
    // Only the paid-download flow reads this table.
    await tx.insert(productDownloadLinks).values({ productId: Number(inserted.insertId), driveUrl: download });
  });
}
