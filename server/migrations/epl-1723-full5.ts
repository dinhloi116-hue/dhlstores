import { eq } from "drizzle-orm";
import { categories, productDownloadLinks, products } from "../../drizzle/schema";
import { getDb } from "../db";
import { epl1723Slug as slug } from "../../shared/epl-1723-full5-listing";

const gallery = Array.from({ length: 18 }, (_, i) =>
  `https://dhlstores.com/previews/epl-1723-full5/${i + 1}.${i === 0 ? "jpg" : "webp"}`
);

export async function publishEpl1723Full5() {
  const databaseUrl = process.env.DATABASE_URL;
  if (process.env.NODE_ENV !== "production" || !databaseUrl ||
      new URL(databaseUrl).pathname !== "/dhl_migration_20261211_v3") return;
  const download = process.env.DHL_EPL_1723_FULL5_DOWNLOAD_URL?.trim();
  if (!download || !/^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view(?:\?.*)?$/.test(download)) {
    throw new Error("EPL 2017-2023 Full 5 Colors download URL is missing or invalid");
  }
  const db = await getDb();
  if (!db) throw new Error("EPL 2017-2023 Full 5 Colors requires the production database");
  await db.transaction(async tx => {
    const [category] = await tx.select({id: categories.id}).from(categories)
      .where(eq(categories.slug, "font-chu-the-thao")).for("update");
    if (!category) throw new Error("Football nameset category not found");
    const [current] = await tx.select({id: products.id}).from(products).where(eq(products.slug, slug));
    if (current) return;
    const [inserted] = await tx.insert(products).values({
      slug,
      isActive: true,
      name: "Font áo Premier League 2017–2023 trọn bộ 5 màu – 100 mẫu tên số",
      nameEn: "Premier League 2017–2023 Jersey Font – All 5 Colors and 100 Player Namesets",
      description: "Font áo đấu Premier League 2017–2023 trọn bộ 5 màu\n\nBạn đang chọn giữa số đen và xanh navy cho một chiếc áo sáng màu? Mở ảnh 08 để so sánh hai phiên bản trên cùng dáng số 8. Bạn sẽ thấy màu mặt số, đường viền và biểu tượng sư tử ở chân số. Khi đã chọn được màu, hãy mở tệp SVG cùng tên để lấy cả bộ chữ, số lưng, số quần và 100 mẫu tên cầu thủ.\n\nNăm phối màu trong một gói\n\nWhite có mặt trắng, viền đen và sư tử đen. Black, Navy, Red và Yellow lần lượt có mặt đen, xanh navy, đỏ và vàng sáng, cùng viền trắng và sư tử trắng. Mỗi màu nằm trong một tệp riêng nên bạn có thể mở hai phiên bản cạnh nhau, đặt thử trên màu áo và so độ tương phản. Mã HEX và RGB trong bảng màu dùng để tham khảo trên màn hình. Màu vật liệu thực tế có thể khác.\n\nTừ SAKA 7 đến DE BRUYNE 17\n\nBộ sưu tập có 100 mẫu tên số của 29 câu lạc bộ qua sáu mùa Ngoại hạng Anh từ 2017/18 đến 2022/23. Trong đó, 73 mẫu thuộc mùa 2022/23 và 27 mẫu đến từ các mùa trước. Cùng 100 bố cục được dựng đủ năm màu. Bạn có thể lấy M.SALAH 11, VIRGIL 4, HAALAND 9, SON 7 hay RONALDO 7 ở bất kỳ phối nào, kể cả khi ảnh giới thiệu chỉ minh họa một màu.\n\nSố lưng cao 230 mm, số quần cao 90 mm, đo cả viền. Mỗi bộ số có đủ từ 0 đến 9. Thân chữ hoa cao khoảng 60 mm trước khi tính dấu và đuôi chữ Q. Các tên mẫu được xếp theo cung bằng cách xoay từng chữ. Điểm thấp nhất của tên cách đỉnh số 22 mm. Hai chữ số liền nhau cách nhau 10 mm.\n\nBảng chữ gồm A–Z, Đ, các nguyên âm tiếng Việt và tám dấu rời. Khi ghép tên dài, nhớ chừa khoảng trống cho dấu phía trên gần đường may cổ. Với chữ Ợ hay Ỵ, hãy đo từ chân dấu nặng để giữ khoảng hở giữa tên với số.\n\nChọn tệp theo công việc\n\nGiải nén ZIP để nhận 17 tệp. Mỗi màu có một SVG, một PDF và một EPS. Dùng SVG để chọn từng nhóm tên, đổi màu mặt số hoặc ẩn riêng sư tử. Mở PDF để xem bố cục và kiểm tra đường viền. Chọn EPS khi phần mềm thiết kế của bạn hỗ trợ định dạng này.\n\nHai font TTF dùng chung cho năm màu. Chọn EN để gõ tên tiếng Anh hoặc VI cho tên có dấu như ĐẶNG, NGUYỄN và TRƯƠNG. Gõ phím thường vẫn ra chữ in hoa. TTF đơn sắc cho phép bạn chọn màu chữ trong phần mềm. Muốn có cả viền, biểu tượng và tên cong như mẫu, hãy lấy nhóm vector tương ứng.\n\nCăn tên theo vùng ép\n\nMẫu SAKA 7 rộng khoảng 200 mm còn DE BRUYNE 17 rộng 402 mm dù số lưng cùng cao 230 mm. Nếu cần giữ chiều cao số, chỉ thu phần tên rồi căn lại theo tâm số. Sao chép nhóm cần dùng sang trang mới, bỏ dòng dhlstores.com ở đầu trang và in nháp ở tỷ lệ 100%.\n\nPhạm vi tham khảo\n\nNăm mẫu HAALAND 9, GREALISH 10, DE BRUYNE 17, MAHREZ 26 và FODEN 47 có ảnh đối chiếu tên in. Cách ghi 95 tên còn lại dựa trên danh sách cầu thủ. Màu và cung chữ minh họa chưa được xác minh theo từng trận. Số 2 quần được thu từ số áo. Chữ Đ và dấu Việt được dựng bổ sung.\n\nĐây là sản phẩm số, không kèm áo, quần hoặc miếng ép. Chưa thử trên CorelDRAW, RIP hay phim PET. Hãy đối chiếu màu trên vật liệu và kiểm tra quyền sử dụng biểu tượng trước khi sản xuất thương mại.\n\nMã sản phẩm DHL-EPL-1723-FULL5\nGiá trọn bộ 99.000đ tại Việt Nam · 4,99 USD quốc tế",
      descriptionEn: "Premier League 2017–2023 jersey font in five colors\n\nDeciding between black and navy for a light shirt? Open image 08 to see both options on the same number 8. Compare the fill, outline and lion at the base of the digit. Then open the matching SVG for the full alphabet, shirt and shorts digits and all 100 player namesets.\n\nFive colorways in one download\n\nWhite has a black outline and a black lion. Black, Navy, Red and Yellow have white outlines and white lions. Each color has its own file, so you can open two versions side by side and check the contrast against your shirt. The HEX and RGB values in the color guide are digital references. Printed colors may vary with the material.\n\nFrom SAKA 7 to DE BRUYNE 17\n\nExplore 100 player namesets from 29 clubs across six Premier League seasons, from 2017/18 through 2022/23. The collection covers 73 layouts from 2022/23 and 27 from earlier seasons. You get the same 100 layouts in every color. Pick M.SALAH 11, VIRGIL 4, HAALAND 9, SON 7 or RONALDO 7 in any of the five, even when the gallery shows a player in only one color.\n\nShirt digits measure 230 mm high and shorts digits 90 mm, including the outline. Each set runs from 0 to 9. Capital letters stand about 60 mm tall before accents and the tail of Q. Each letter rotates along an arc to preserve its shape. The lowest point of the name sits 22 mm above the number. Double digits have a 10 mm gap.\n\nChoosing the right file\n\nUnzip the download to find 17 files. Each color comes as an SVG, a PDF and an EPS. Open the SVG to select a player, recolor the digit face or hide a lion. Use the PDF to review the layout and check outlines. Choose EPS if your design software supports it.\n\nTwo TTF fonts serve all five colors. Select EN for English names or VI for Vietnamese names such as ĐẶNG, NGUYỄN and TRƯƠNG. Lowercase input displays as capitals. Choose a fill color in your app for the single-color font. Use the vector artwork to retain the outline, emblem and curved name arrangement.\n\nFitting the design to a shirt\n\nSAKA 7 measures about 200 mm across. DE BRUYNE 17 spans 402 mm at the same 230 mm digit height. To keep the digits at their original height, resize just the name and center it over the number. Copy your selection to a new page, leave out the dhlstores.com heading and print a sample at 100% on a test sheet.\n\nReference notes\n\nShirt photos informed the lettering for HAALAND 9, GREALISH 10, DE BRUYNE 17, MAHREZ 26 and FODEN 47. The other 95 spellings are based on squad lists. Colors and arcs are illustrative. Individual match use remains unverified. Shorts digit 2 is scaled from the shirt version. Đ and the Vietnamese marks are custom additions.\n\nDigital files only. No shirts, shorts or physical transfers are included. The files have not been tested in CorelDRAW, through a RIP or on PET film. Check colors on your material and confirm emblem usage rights before commercial production.\n\nSKU DHL-EPL-1723-FULL5\nFull pack USD 4.99 internationally · Vietnam price 99,000₫",
      specs: "DHL-EPL-1723-FULL5 • ZIP 15,98 MB • 17 tệp\nChọn mặt trắng viền đen hoặc một trong bốn màu viền trắng. Mỗi phối có 100 mẫu tên số, bảng chữ, số lưng 23 cm và số quần 9 cm. Gói tải gồm 5 SVG, 5 PDF, 5 EPS và hai font TTF dùng chung cho tiếng Anh và tiếng Việt.",
      specsEn: "DHL-EPL-1723-FULL5 • 15.98 MB ZIP • 17 files\nGet 100 player layouts in white, black, navy, red and yellow. Each color includes 230 mm shirt digits, 90 mm shorts digits and a vector alphabet. The download contains five SVG, five PDF and five EPS files plus two shared TTF fonts for English and Vietnamese.",
      price: "99000",
      priceUsd: "4.99",
      type: "digital",
      fileSize: "15.98 MB",
      stock: 9999,
      categoryId: category.id, image: gallery[0], gallery: JSON.stringify(gallery),
    });
    await tx.insert(productDownloadLinks).values({productId: Number(inserted.insertId), driveUrl: download});
  });
}
