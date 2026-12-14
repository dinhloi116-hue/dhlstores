import { eq } from "drizzle-orm";
import { categories, productVariants, productDownloadLinks, products } from "../../drizzle/schema";
import { getDb } from "../db";

const slug = "font-psg-2026-2027-ucl-third-svg-ttf";
const gallery = Array.from({ length: 6 }, (_, index) =>
  `https://dhlstores.com/previews/psg-ucl-third/0${index}.webp`);

export async function publishPsgUclThird() {
  const databaseUrl = process.env.DATABASE_URL;
  if (process.env.NODE_ENV !== "production" || !databaseUrl ||
      new URL(databaseUrl).pathname !== "/dhl_migration_20261211_v3") return;

  const download = process.env.DHL_PSG_UCL_THIRD_DOWNLOAD_URL;
  if (!download) return;
  if (!/^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view(?:\?.*)?$/.test(download)) {
    throw new Error("Invalid PSG download URL");
  }

  const db = await getDb();
  if (!db) throw new Error("PSG catalog update requires the production database");
  await db.transaction(async tx => {
    const [category] = await tx.select({ id: categories.id }).from(categories)
      .where(eq(categories.slug, "font-chu-the-thao")).for("update");
    if (!category) throw new Error("Football nameset category not found");
    const [current] = await tx.select({ id: products.id }).from(products).where(eq(products.slug, slug));
    const physicalSlug = "nameset-psg-2026-2027-c1-san-khach-2-vang-vien-do-xanh";
    const [existing] = await tx.select({id:products.id}).from(products).where(eq(products.slug, physicalSlug));
    if (existing) return;
    const [physicalCategory] = await tx.select({id:categories.id}).from(categories).where(eq(categories.slug,"nameset-chong-nhiem"));
    if (!physicalCategory) throw new Error("Missing nameset category");
    const previews = Array.from({length:25}, (_,i)=> "https://dhlstores.com/previews/psg-a2/"+i+".webp");
    const [kit] = await tx.insert(products).values({
      ...{
  "name": "Nameset PSG 2026/27 C1 sân khách 2 vàng viền đỏ xanh – Tên số ép áo bóng đá",
  "nameEn": "PSG 2026/27 Champions League Away 2 Yellow Red-Green Nameset – Jersey Heat Transfer",
  "description": "Nhận đặt trước qua Zalo. Số lẻ 40.000đ, tên kèm một chữ số 70.000đ, tên kèm hai chữ số 90.000đ.\n\nNAMESET PSG 2026/27 – C1 SÂN KHÁCH 2 | VÀNG VIỀN ĐỎ XANH\n\nBộ tên số rời dùng để ép lên áo bóng đá, phù hợp nhu cầu hoàn thiện áo sưu tầm, thay tên số cũ hoặc trang trí áo theo phong cách Paris Saint-Germain. Mặt số vàng nổi bật, viền đỏ và xanh tạo tương phản rõ ràng; kiểu chữ và hình số góc cạnh được thể hiện trong ảnh từng phân loại. Phiên bản mùa giải và C1 sân khách 2 là cách nhận diện theo mẫu ảnh sản phẩm, không phải xác nhận bộ font thi đấu chính thức.\n\nPHÂN LOẠI SẢN PHẨM\n• Tên + 1 số: Hakimi 2, Marquinhos 5, Zabarnyi 6, Kvaratskhelia 7, Ferran 9.\n• Tên + 2 số: O. Dembélé 10, Akliouche 11, D. Doué 14, Vitinha 17, Kang In 19, N. Mendes 25, Zaïre-Emery 33, Pacho 51, João Neves 87.\n• Số lẻ: chọn từng chữ số từ 0 đến 9. Số lẻ không bao gồm tên; nếu cần hai chữ số rời, chọn từng số tương ứng.\n\nĐẶC ĐIỂM VÀ QUY CÁCH\nSản phẩm là tên số rời, không phải áo đấu, không bao gồm áo, quần hoặc patch tay áo. Mỗi phân loại có ảnh minh họa riêng; đối chiếu tên, số, màu và kích thước với áo cần ép trước khi lựa chọn. Ảnh đã Việt hóa chú thích và chuẩn hóa tỷ lệ vuông, giữ nguyên chi tiết mẫu. Màu có thể chênh nhẹ tùy màn hình và ánh sáng. Chất liệu, khả năng chống nhiễm màu và thông số ép chưa có xác nhận thực nghiệm cho lô này; không dùng nhiệt độ hoặc thời gian ép mặc định khi chưa kiểm tra.\n\nHƯỚNG DẪN SỬ DỤNG\nKiểm tra bề mặt vải, vị trí và khoảng cách tên số. Ưu tiên thợ ép có kinh nghiệm; thử trên vùng vải tương tự trước khi ép thật, chọn nhiệt độ, áp lực, thời gian và cách bóc màng theo thông số đã xác minh cho vật liệu. Không ép chồng lên logo, đường may hoặc hình in cũ nếu chưa xử lý bề mặt.\n\nBẢO QUẢN\nSau khi ép, làm theo hướng dẫn của vật liệu; giặt mặt trái, hạn chế chà trực tiếp, tránh chất tẩy mạnh và không là trực tiếp trên hình in. Kiểm tra đúng tên, số, số lượng và ảnh phân loại trước khi đặt.\n\nLƯU Ý: Ảnh bìa chỉ tổng hợp một số mẫu đại diện; từng lựa chọn được bán riêng theo phân loại. Tên cầu thủ và số áo theo nhãn mẫu sản phẩm; không cam kết danh sách thi đấu hiện tại hay sản phẩm được cấp phép chính thức.",
  "descriptionEn": "Preorder via Zalo. Single digit 40,000 VND, name with one digit 70,000 VND, name with two digits 90,000 VND.\n\nPSG 2026/27 CHAMPIONS LEAGUE AWAY 2 – YELLOW WITH RED AND GREEN OUTLINE\n\nIndividual heat-transfer name and number designs for football shirts, suitable for jersey customization and collections. The yellow lettering and angular number shapes feature red and green edging, shown in the separate variant photos. Season and away version are supplier-style design identifiers, not a verification of official match use.\n\nOPTIONS\nFive single-digit name-and-number designs: Hakimi 2, Marquinhos 5, Zabarnyi 6, Kvaratskhelia 7, Ferran 9. Nine double-digit designs: O. Dembélé 10, Akliouche 11, D. Doué 14, Vitinha 17, Kang In 19, N. Mendes 25, Zaïre-Emery 33, Pacho 51, João Neves 87. Individual digits 0–9 are available separately. A single digit does not include a name.\n\nWHAT IS INCLUDED\nOnly the name-and-number set or single digit selected. Shirt, shorts and sleeve badges are not included. Refer to the exact variant photo and ruler for dimensions. Material, dye migration resistance and pressing settings have not been verified for this batch. Colours may vary slightly with lighting and display settings.\n\nAPPLICATION AND CARE\nCheck fabric compatibility and placement. Use a professional heat press with verified temperature, pressure, time and peeling instructions; test on similar fabric first. After pressing, follow material-specific care instructions, wash inside out, avoid harsh detergents and direct ironing over the print.\n\nThe cover is a representative collage, not a bundle of all designs. Names and numbers follow the product labels, not a claim about current team roster or official licensing.",
  "specs": "Một bộ tên + số hoặc một số lẻ theo phân loại; không kèm áo/patch",
  "specsEn": "Selected nameset or single digit; no shirt or patches"
},
      slug: physicalSlug, type:"physical", categoryId:physicalCategory.id, price:"40000",
      stock:0, orderOnly:true, image:previews[0], gallery:JSON.stringify(previews)
    });
    const options = [
  {
    "sku": "PSG-2627-A2-UCL-YRG-HAKIMI2",
    "attributes": "Mẫu: Hakimi 2",
    "priceAdjustment": "30000",
  },
  {
    "sku": "PSG-2627-A2-UCL-YRG-MARQUINHOS5",
    "attributes": "Mẫu: Marquinhos 5",
    "priceAdjustment": "30000",
  },
  {
    "sku": "PSG-2627-A2-UCL-YRG-ZABARNYI6",
    "attributes": "Mẫu: Zabarnyi 6",
    "priceAdjustment": "30000",
  },
  {
    "sku": "PSG-2627-A2-UCL-YRG-KVARATSKHELIA7",
    "attributes": "Mẫu: Kvaratskhelia 7",
    "priceAdjustment": "30000",
  },
  {
    "sku": "PSG-2627-A2-UCL-YRG-FERRAN9",
    "attributes": "Mẫu: Ferran 9",
    "priceAdjustment": "30000",
  },
  {
    "sku": "PSG-2627-A2-UCL-YRG-ODEMBELE10",
    "attributes": "Mẫu: O. Dembélé 10",
    "priceAdjustment": "50000",
  },
  {
    "sku": "PSG-2627-A2-UCL-YRG-AKLIOUCHE11",
    "attributes": "Mẫu: Akliouche 11",
    "priceAdjustment": "50000",
  },
  {
    "sku": "PSG-2627-A2-UCL-YRG-DDOUE14",
    "attributes": "Mẫu: D. Doué 14",
    "priceAdjustment": "50000",
  },
  {
    "sku": "PSG-2627-A2-UCL-YRG-VITINHA17",
    "attributes": "Mẫu: Vitinha 17",
    "priceAdjustment": "50000",
  },
  {
    "sku": "PSG-2627-A2-UCL-YRG-KANGIN19",
    "attributes": "Mẫu: Kang In 19",
    "priceAdjustment": "50000",
  },
  {
    "sku": "PSG-2627-A2-UCL-YRG-NMENDES25",
    "attributes": "Mẫu: N. Mendes 25",
    "priceAdjustment": "50000",
  },
  {
    "sku": "PSG-2627-A2-UCL-YRG-ZAIREEMERY33",
    "attributes": "Mẫu: Zaïre-Emery 33",
    "priceAdjustment": "50000",
  },
  {
    "sku": "PSG-2627-A2-UCL-YRG-PACHO51",
    "attributes": "Mẫu: Pacho 51",
    "priceAdjustment": "50000",
  },
  {
    "sku": "PSG-2627-A2-UCL-YRG-JOAONEVES87",
    "attributes": "Mẫu: João Neves 87",
    "priceAdjustment": "50000",
  },
  {
    "sku": "PSG-2627-A2-UCL-YRG-NUM0",
    "attributes": "Mẫu: Số lẻ 0",
    "priceAdjustment": "0",
  },
  {
    "sku": "PSG-2627-A2-UCL-YRG-NUM1",
    "attributes": "Mẫu: Số lẻ 1",
    "priceAdjustment": "0",
  },
  {
    "sku": "PSG-2627-A2-UCL-YRG-NUM2",
    "attributes": "Mẫu: Số lẻ 2",
    "priceAdjustment": "0",
  },
  {
    "sku": "PSG-2627-A2-UCL-YRG-NUM3",
    "attributes": "Mẫu: Số lẻ 3",
    "priceAdjustment": "0",
  },
  {
    "sku": "PSG-2627-A2-UCL-YRG-NUM4",
    "attributes": "Mẫu: Số lẻ 4",
    "priceAdjustment": "0",
  },
  {
    "sku": "PSG-2627-A2-UCL-YRG-NUM5",
    "attributes": "Mẫu: Số lẻ 5",
    "priceAdjustment": "0",
  },
  {
    "sku": "PSG-2627-A2-UCL-YRG-NUM6",
    "attributes": "Mẫu: Số lẻ 6",
    "priceAdjustment": "0",
  },
  {
    "sku": "PSG-2627-A2-UCL-YRG-NUM7",
    "attributes": "Mẫu: Số lẻ 7",
    "priceAdjustment": "0",
  },
  {
    "sku": "PSG-2627-A2-UCL-YRG-NUM8",
    "attributes": "Mẫu: Số lẻ 8",
    "priceAdjustment": "0",
  },
  {
    "sku": "PSG-2627-A2-UCL-YRG-NUM9",
    "attributes": "Mẫu: Số lẻ 9",
    "priceAdjustment": "0",
  }
];
    await tx.insert(productVariants).values(options.map((option,i)=>({
      ...option, productId:Number(kit.insertId), image:previews[i+1], sortOrder:i, stock:0
    })));

    const font = {
      slug,
      name: "Font PSG 2026–2027 UCL Third – SVG, PDF, EPS, TTF",
      nameEn: "PSG 2026–2027 UCL Third Nameset Font – SVG, PDF, EPS, TTF",
      description: "Bộ file tên số PSG 2026–2027 UCL Third màu vàng, viền đỏ và xanh lá. Gồm bộ số 0–9, chữ A–Z, chữ tiếng Việt có dấu và 28 mẫu tên số cầu thủ ghép sẵn. Sản phẩm kỹ thuật số, không kèm áo hoặc decal vật lý. Thiết kế tái tạo từ mẫu tham khảo.\n\nCách chọn file theo nhu cầu\nĐể ghép tên riêng có dấu, cài bản TTF tiếng Việt rồi gõ thử tên và kiểm tra khoảng cách giữa các chữ. Dùng SVG, PDF hoặc EPS để giữ họa tiết trong lòng số và hai lớp viền màu. Chọn bản có logo hoặc bản không logo trước khi dàn trang.\n\nChuẩn bị in PET, DTF hoặc decal chuyển nhiệt\nMở bản vector trong CorelDRAW, Illustrator hoặc Inkscape. Khóa tỷ lệ khi đổi chiều cao số từ kích thước gốc 25 cm. Đo khoảng trống trên lưng áo, căn tên theo tâm cụm số và in thử một đoạn viền để kiểm tra màu trước khi chạy cả bộ.",
      descriptionEn: "PSG 2026–2027 UCL Third digital nameset artwork in yellow with red and green outlines. Includes numerals 0–9, the English and Vietnamese alphabets, and 28 ready-made player layouts. A recreated digital design; no physical jersey or transfer is included.\n\nInstall the Vietnamese TTF for accented names. Use SVG, PDF or EPS to retain the coloured outlines and interior pattern. Choose the logo or logo-free artwork before scaling. In CorelDRAW, Illustrator or Inkscape, lock proportions, fit the numbers to the shirt back and centre the name over the number group. Test a small section of the outline before printing the full transfer.",
      specs: "Một ZIP gồm 8 file: SVG, PDF và EPS có logo và không logo, TTF tiếng Anh và TTF tiếng Việt. Số vector gốc cao 25 cm. Dùng TTF đơn sắc để nhập chữ và dùng vector để giữ màu, viền và họa tiết. Kiểm tra kích thước và màu trước khi in.",
      specsEn: "One ZIP with eight files: SVG, PDF and EPS with and without the logo, plus English and Vietnamese TTF fonts. The original vector numbers are 25 cm tall. Use the monochrome TTF for typing and the vector files to preserve colours and details.",
      price: "99000",
      priceUsd: "4",
      type: "digital" as const,
      categoryId: category.id,
      image: gallery[0],
      gallery: JSON.stringify(gallery),
      fileSize: "0.76 MB",
      stock: 9999,
    };
    let productId = current?.id;
    if (current) {
      await tx.update(products).set({...font,isActive:true}).where(eq(products.id,current.id));
    } else {
      const [added] = await tx.insert(products).values(font);
      productId = Number(added.insertId);
    }
    await tx.insert(productDownloadLinks).values({productId,driveUrl:download})
      .onDuplicateKeyUpdate({set:{driveUrl:download}});
  });
}
