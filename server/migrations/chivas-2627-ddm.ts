import { eq } from "drizzle-orm";
import { categories, productDownloadLinks, products } from "../../drizzle/schema";
import { getDb } from "../db";

import { chivasSlug as slug } from "../../shared/chivas-2627-ddm-listing";
const gallery = Array.from({length:10},(_,i)=>"https://dhlstores.com/previews/chivas-2627-ddm/"+(i+1)+".png");
export async function publishChivas2627Ddm() {
  const databaseUrl = process.env.DATABASE_URL;
  if (process.env.NODE_ENV !== "production" || !databaseUrl ||
    new URL(databaseUrl).pathname !== "/dhl_migration_20261211_v3") return;

  const download = process.env.DHL_CHIVAS_2627_DDM_DOWNLOAD_URL;
  if (!download || !/^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view(?:\?.*)?$/.test(download)) {
    throw new Error("Chivas 2026-27 download URL is missing or invalid");
  }
  const db = await getDb();
  if (!db) throw new Error("Chivas 2026-27 requires the production database");

  await db.transaction(async tx => {
    const [category] = await tx.select({ id: categories.id }).from(categories)
      .where(eq(categories.slug, "font-chu-the-thao")).for("update");
    if (!category) throw new Error("Football nameset category not found");

    const [current] = await tx.select({ id: products.id }).from(products).where(eq(products.slug, slug));
    if (current) return;

    const [inserted] = await tx.insert(products).values({
      slug,
      isActive: true,
      name: "Font áo bóng đá Chivas Guadalajara 2026–2027 Día de Muertos | SVG, TTF Việt hóa",
      nameEn: "Chivas Guadalajara 2026–27 Día de Muertos Jersey Font & Namesets",
      description: "Với bộ font Chivas Guadalajara 2026–2027 Día de Muertos, bạn có thể thay LUIS ROMO bằng tên của mình mà vẫn giữ trọn họa tiết nhiều màu trên số 7. Chọn một trong tám mẫu có sẵn hay ghép tên tiếng Việt với bất kỳ số lưng nào từ bảng số 0–9.\n\nHọa tiết bên trong từng con số\n\nTrên nền tím đậm, những dải cờ giấy, những bông hoa, đầu lâu và hình sân bóng chạy dọc theo nét số. Nhìn gần số 0, bạn sẽ thấy huy hiệu Chivas ở góc trên bên phải và đầu lâu màu kem ôm lấy góc dưới. Trên số 7, hình đầu dê có sừng nằm giữa nét chéo, phía dưới là mảng sân bóng màu xanh. Mỗi số có cách sắp xếp họa tiết riêng.\n\nPhần tên dùng chữ in hoa cao, hẹp, có góc vát và viền trắng. Viền này giúp tách nét tím khỏi những sọc đỏ trên áo. Với tên dài như B.GUTIERREZ, dáng chữ hẹp giúp bạn giữ được chiều cao của tên mà vẫn còn khoảng trống hai bên.\n\nNăm tệp trong gói ZIP\n\nBa bản vector SVG, PDF và EPS giữ màu, viền, huy hiệu và họa tiết của mẫu. SVG có các nhóm tên và số riêng để bạn chọn, sao chép và căn lại. PDF cho phép xem toàn bộ bố cục trên một trang. EPS giữ tỷ lệ của hình và lược bỏ phần lề trống.\n\nHai phông TrueType đi kèm dùng để gõ tên và số đơn sắc. Bản EN hỗ trợ các tên như MUÑOZ. Bản VI có chữ Đ và đủ sáu thanh trên 12 nhóm nguyên âm, kể cả Ă, Â, Ê, Ô, Ơ và Ư. Gõ chữ thường hay chữ hoa đều cho dáng chữ in hoa. Để dùng số có họa tiết và huy hiệu như ảnh bìa, hãy chọn số từ bản vector.\n\nTám bộ tên số và kích thước gốc\n\nBộ mẫu gồm D.CAMPILLO 3, LUIS ROMO 7, ALVAREZ 10, B.GUTIERREZ 11, H.CAMBEROS 14, ALVARADO 25, S.SANDOVAL 30 và J.CARRILLO 33. Bảng chữ A–Z và dãy số lưng 0–9 giúp bạn ghép thêm các tên, số khác. Gói này không có bộ số quần riêng.\n\nỞ tỷ lệ 100%, số lưng cao 200 mm. Thân chữ tím cao 47,6 mm, thêm viền trắng 1,2 mm mỗi phía thành 50 mm, chưa tính dấu. Khoảng cách từ tên đến số là 20 mm. Với tên không dấu, cụm tên và số cao tổng cộng 270 mm.\n\nCách ghép tên riêng\n\nVí dụ, để làm mẫu NGUYỄN số 7, hãy mở bản sao SVG và giữ lại số 7 trong nhóm LUIS ROMO. Ghép tên mới từ các chữ vector có viền hoặc cài phông VI để thử độ rộng của tên. Khi dùng TTF, bạn cần đặt chiều cao chữ và số riêng, sau đó thêm viền cho tên nếu muốn khớp mẫu màu.\n\nCăn giữa tên theo bề ngang của số, chừa chỗ cho dấu ngã trên chữ Ễ và kiểm tra khoảng trống phía dưới cổ áo. Khi đổi cỡ, hãy khóa tỷ lệ của cả nhóm để các nét và huy hiệu giữ đúng hình dáng.\n\nTrang PDF có khổ 580 × 2.496 mm. Nếu chỉ cần một bộ, hãy tách bộ đó sang trang mới vừa với khổ in. Chọn kích thước thực khi xuất, vì tùy chọn tự co vừa trang có thể làm số thấp hơn 200 mm.\n\nGiá và lưu ý trước khi đặt\n\nGiá trọn bộ tại Việt Nam là 99.000đ, giá quốc tế là 4 USD. Mã sản phẩm tại ĐHL SPORTS là CHIVAS-2627-DDM. Đây là sản phẩm số, không kèm áo đấu, bộ ép nhiệt hay dịch vụ in.\n\nBộ tệp chưa được thử trong CorelDRAW, Illustrator hoặc trên bản in PET. Màu trên màn hình có thể khác màu trên vật liệu. Hãy đo lại kích thước và in thử một phần họa tiết trước khi in cả bộ. Nếu dùng cho đơn hàng thương mại, hãy trao đổi trước về phạm vi sử dụng.",
      descriptionEn: "Want your own surname above Luis Romo’s illustrated 7? The Chivas Guadalajara 2026–27 Día de Muertos jersey font set lets you swap the name and keep the artwork. Start with one of eight player layouts or build your own using the 0–9 number sheet.\n\nA different illustration in every digit\n\nLook at the bottom left of the 0 and you’ll see a cream skull following the corner of the number. The Chivas crest sits at the opposite end, just above a trail of flowers and cut-paper flags. On the 7, a horned goat skull leads the eye down the diagonal towards a bright green football pitch. Each digit has its own arrangement of these small details against deep purple.\n\nA fine white outline separates the purple lettering from the stripes behind it. The narrow capitals leave room for longer names such as B.GUTIERREZ without sacrificing letter height.\n\nFive files in one ZIP\n\nThe SVG, PDF and EPS artwork preserves the colours, outlines, crests and illustrated patterns. In the SVG, names and numbers sit in separate groups so you can copy and align them independently. The PDF shows the entire collection on one page. The EPS trims the empty margins and keeps the artwork at its original scale.\n\nThe two TrueType fonts let you type in a single colour. The EN font includes letters for names such as MUÑOZ. The VI font adds Đ and all six Vietnamese tones across the twelve vowel forms, including Ă, Â, Ê, Ô, Ơ and Ư. Both upper- and lowercase keys produce capitals. For the patterned numbers on the cover, use the vector artwork.\n\nEight player layouts and original sizes\n\nThe finished layouts are D.CAMPILLO 3, LUIS ROMO 7, ALVAREZ 10, B.GUTIERREZ 11, H.CAMBEROS 14, ALVARADO 25, S.SANDOVAL 30 and J.CARRILLO 33. You can also combine letters A–Z with any back number using digits 0–9. A separate set of shorts numbers is not included.\n\nAt actual size, each back number is 200 mm tall. The purple capitals measure 47.6 mm. A 1.2 mm white border brings the height to 50 mm before accents. With a 20 mm gap, an unaccented name and number measure 270 mm from top to bottom.\n\nPersonalising a shirt\n\nTo build NGUYỄN 7, open a copy of the SVG and keep the 7 from the LUIS ROMO layout. Assemble the name from outlined vector letters or type it in the VI font to check the width. When typing, size the name and number separately and add the white outline to the name to match the artwork.\n\nCentre the name over the number and leave room for the two marks above Ễ. Scale the group proportionally to keep the crest and lettering in shape. The PDF page measures 580 × 2,496 mm. For one player, move the artwork to a page that fits your media and print at actual size. Fit-to-page settings may shrink the number.\n\nPrice and ordering\n\nThe complete digital set costs US$4 internationally or 99,000₫ in Vietnam. Product code at ĐHL SPORTS is CHIVAS-2627-DDM. The purchase covers digital files only. A shirt, heat transfers and printing services are not included.\n\nThe files have not been tested in CorelDRAW, Illustrator or a physical PET transfer workflow. Check the dimensions and print a small colour sample on your chosen material before a full run. Please confirm usage rights before taking on commercial work.",
      specs: "CHIVAS-2627-DDM  •  ZIP 5,57 MB\nSVG, PDF, EPS màu và 2 TTF đơn sắc (EN, VI).\n8 bộ tên số, bảng chữ A–Z, Đ và dấu tiếng Việt.\nSố lưng 0–9 cao 20 cm. Tên cao 5 cm cả viền, chưa tính dấu. Khoảng cách 2 cm.\nChỉ gồm file thiết kế. Không kèm áo hoặc miếng ép.",
      specsEn: "CHIVAS-2627-DDM  •  5.57 MB ZIP\nColour SVG, PDF, EPS and 2 single-colour TTF fonts (EN and VI).\n8 player layouts, A–Z, Đ and Vietnamese accents.\nBack digits 0–9 measure 20 cm. Outlined names measure 5 cm before accents. The gap is 2 cm.\nDigital files only. No jersey or transfers included.",
      price: "99000",
      priceUsd: "4",
      type: "digital",
      categoryId: category.id,
      image: gallery[0],
      gallery: JSON.stringify(gallery),
      fileSize: "5.57 MB",
      stock: 9999,
    });
    // Only the paid-download flow reads this table.
    await tx.insert(productDownloadLinks).values({ productId: Number(inserted.insertId), driveUrl: download });
  });
}
