import { eq } from "drizzle-orm";
import { categories, productDownloadLinks, products } from "../../drizzle/schema";
import { getDb } from "../db";

const slug = "font-ao-dau-argentina-world-cup-2026-san-nha-viet-hoa";
const gallery = Array.from({length:11},(_,i)=>"https://dhlstores.com/previews/argentina-2026-home-nw/"+(i+1)+".png");
export async function publishArgentina2026Home() {
  const databaseUrl = process.env.DATABASE_URL;
  if (process.env.NODE_ENV !== "production" || !databaseUrl ||
    new URL(databaseUrl).pathname !== "/dhl_migration_20261211_v3") return;

  const download = process.env.DHL_ARGENTINA_2026_HOME_NW_DOWNLOAD_URL;
  if (!download || !/^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view(?:\?.*)?$/.test(download)) {
    throw new Error("Argentina 2026 download URL is missing or invalid");
  }
  const db = await getDb();
  if (!db) throw new Error("Argentina 2026 requires the production database");

  await db.transaction(async tx => {
    const [category] = await tx.select({ id: categories.id }).from(categories)
      .where(eq(categories.slug, "font-chu-the-thao")).for("update");
    if (!category) throw new Error("Football nameset category not found");

    const [current] = await tx.select({ id: products.id }).from(products).where(eq(products.slug, slug));
    if (current) return;

    const [inserted] = await tx.insert(products).values({
      slug,
      name: "Font áo đấu Argentina World Cup 2026 sân nhà – Navy viền trắng, Việt hóa | ĐHL SPORTS",
      nameEn: "Argentina 2026 World Cup Home Jersey Font and Namesets – Navy White | ĐHL SPORTS",
      description: "Để lên mẫu áo MESSI 10, bạn có thể lấy ngay cụm tên và số đã căn sẵn trong bộ font áo đấu Argentina World Cup 2026 sân nhà. Nếu khách muốn thay MESSI bằng tên riêng, hãy chọn phông Việt hóa để gõ cả họ tên có dấu. Bộ Navy White có sẵn số lưng, số quần và 14 mẫu ghép để bạn dựng bản xem trước cho từng đơn.\n\nChữ xanh navy, viền trắng và huy hiệu AFA\n\nTrên nền áo sọc xanh da trời và trắng, đường viền sáng giúp tách phần thân số màu navy khỏi các dải màu. Nét cắt xiên ở giữa số 0, số 1 và số 8 là chi tiết dễ nhận ra khi xem gần. Phía dưới mỗi số lưng có huy hiệu AFA ba sao màu tối. Bạn có thể chọn riêng nhóm huy hiệu trong SVG để chỉnh vị trí hoặc ẩn khi cần.\n\nPhần đầu của mười số lưng có tổng cộng 4.502 lỗ nhỏ xuyên nền. Khi đặt vector lên một dải áo, màu bên dưới sẽ hiện qua từng lỗ. Vị trí và khoảng trống giữa các cụm lỗ thay đổi theo hình từng số. Dãy số quần 0–9 dùng mặt trơn, không đục lỗ và không gắn huy hiệu.\n\nSố 6 được dựng theo ảnh WebP tham khảo. Nếu đơn có số này, bạn nên so kỹ lại các cụm lỗ với mẫu áo thực tế trước khi in hàng loạt.\n\nChọn đúng cỡ trước khi ghép tên\n\nỞ tỷ lệ gốc dành cho người lớn, thân số lưng cao 25 cm và thân số quần cao 11 cm. Tính cả viền trắng, chiều cao tương ứng khoảng 25,38 cm và 11,17 cm. Thân chữ in hoa cao 5 cm, chưa tính dấu và viền. Khi xưởng yêu cầu kích thước phủ bì, hãy đo cả cụm sau khi chọn đủ các lớp màu.\n\n14 mẫu tên số trong cùng một tệp\n\nBạn có thể chọn MESSI 10, J.ÁLVAREZ 9, DI MARÍA 11, L.MARTÍNEZ 22, DE PAUL 7 hoặc PAREDES 5. Hai mẫu E.FERNÁNDEZ mang số 8 và 24. Các lựa chọn còn lại gồm MAC ALLISTER 20, DYBALA 21, MARADONA 10, GARNACHO 17, NICO PAZ 18 và MASTANTUONO 30.\n\nĐây là các mẫu minh họa thuộc nhiều thế hệ. Hãy đối chiếu tên và số khách đặt, nhất là khi chọn giữa hai mẫu số 10 hoặc hai mẫu E.FERNÁNDEZ.\n\nNăm tệp trong gói tải\n\nGói ZIP gồm SVG, PDF, EPS và hai phông TTF EN, VI. Dùng SVG để tách tên, số, viền và huy hiệu. PDF thuận tiện để xem lại bố cục, còn EPS dành cho phần mềm đồ họa có hỗ trợ định dạng này. Cả ba bản vector đều giữ phối màu navy và trắng.\n\nHai phông TTF dùng để gõ chữ và số đơn sắc. Bản EN có chữ Latin, chữ số và một số ký tự có dấu dùng trong tên cầu thủ. Bản VI có thêm Đ và đủ dấu tiếng Việt. Phím thường cũng hiển thị chữ hoa. Để có viền trắng và huy hiệu như ảnh, hãy dùng bản vector.\n\nCách làm một mẫu tên riêng\n\nSao chép cụm số cần dùng sang trang mới. Gõ tên bằng phông VI, kiểm tra dấu trên các chữ như Ễ, Ữ, Ợ rồi căn tên theo tâm cả cụm số. Với tên dài, hãy thử điều chỉnh khoảng cách chữ trước khi thu nhỏ. Lưu một bản còn sửa được chữ rồi chuyển bản gửi duyệt thành đường vector.\n\nGiá và lưu ý khi đặt mua\n\nGiá trọn bộ tại Việt Nam là 99.000đ, giá quốc tế là 4 USD. Nhắn ĐHL SPORTS mã ARGENTINA-2026-HOME-NW để mua tệp số. Gói này không bao gồm áo, bộ ép nhiệt hay dịch vụ in.\n\nMàu trên màn hình có thể khác màu thành phẩm. Bộ này chưa được in thử trên PET hay đối chiếu màu CMYK. Hãy thử một mẫu nhỏ trên vật liệu thực và kiểm tra quyền sử dụng huy hiệu trước khi sản xuất.",
      descriptionEn: "Start with the assembled MESSI 10 layout or put a customer’s own name above the number. The Argentina 2026 World Cup Home Jersey Font in Navy White includes 14 sample namesets, two sets of digits and two fonts for custom lettering. The Vietnamese edition lets you type a name such as NGUYỄN with its accents in place.\n\nNavy lettering, white edges and a three-star crest\n\nA white outline separates the dark navy numbers from the sky-blue and white stripes in the previews. Look closely at the angled cuts in the 0, 1 and 8. Near the foot of each back digit, a dark three-star AFA crest sits inside the navy shape. Each crest has its own group in the SVG, so you can move it or hide it when preparing a layout.\n\nThe ten back digits contain 4,502 small perforations in total. Place a coloured layer under the artwork to see the background through the holes. The spacing and gaps between clusters vary with each digit. The separate shorts set uses solid digits from 0 to 9 without crests or perforations.\n\nThe 6 was reconstructed from a reference image. For an order that includes this digit, compare the hole pattern with a physical sample before running a batch.\n\nChoosing the right size\n\nAt the supplied adult scale, the navy part of a back number is 25 cm high. A shorts number measures 11 cm. The white outline brings the overall heights to approximately 25.38 cm and 11.17 cm. Capital letters measure 5 cm before accents and outlines. If your print shop specifies an overall height, select all colour layers before measuring.\n\n14 sample namesets\n\nThe first group includes MESSI 10, J.ÁLVAREZ 9, DI MARÍA 11, L.MARTÍNEZ 22, DE PAUL 7 and PAREDES 5. E.FERNÁNDEZ comes with both 8 and 24. The other layouts are MAC ALLISTER 20, DYBALA 21, MARADONA 10, GARNACHO 17, NICO PAZ 18 and MASTANTUONO 30.\n\nThe examples span several generations of players. Confirm the name and number on the order, especially when choosing between the two number 10 designs or the two E.FERNÁNDEZ layouts.\n\nFive files in one ZIP\n\nOpen the SVG to work with names, digits, outlines and crests separately. Use the PDF to review the full sheet or import the EPS into a compatible graphics application. All three vector formats retain the navy and white artwork.\n\nUse the two single-colour TTF fonts for custom names and numbers. The EN edition covers Latin capitals, digits and selected accents used in the player names. The VI edition adds Đ and Vietnamese vowel and tone combinations. Lowercase keys also produce capitals. Use the vector files for the white outlines and AFA crests.\n\nPreparing a personalised proof\n\nCopy the number to a fresh page. Type the name, check the accents and centre it over the complete number. For longer names, adjust the spacing before scaling the lettering. Keep an editable copy and convert the type to outlines on the proof you send.\n\nPrice and production notes\n\nThe full download costs US$4 internationally or 99,000 VND in Vietnam. Message ĐHL SPORTS with SKU ARGENTINA-2026-HOME-NW to order. This digital product excludes shirts, physical transfers and printing services.\n\nScreen colours can differ from print. PET film output and CMYK colour matching remain untested. Run a small sample on your material and confirm your rights to use the crest before production.",
      specs: "Chọn một trong 14 mẫu tên số hoặc gõ tên riêng có dấu. Bộ Argentina sân nhà gồm số lưng 25 cm đục lỗ, số quần trơn 11 cm và chữ cao 5 cm. Một gói ZIP chứa SVG, PDF, EPS và hai phông TTF EN, VI.",
      specsEn: "Choose from 14 Argentina sample layouts or type a custom name. The set includes perforated 25 cm back digits, solid 11 cm shorts digits and 5 cm capitals. One ZIP contains SVG, PDF, EPS and two TTF fonts for English and Vietnamese lettering.",
      price: "99000",
      priceUsd: "4",
      type: "digital",
      categoryId: category.id,
      image: gallery[0],
      gallery: JSON.stringify(gallery),
      fileSize: "2.88 MB",
      stock: 9999,
    });
    // Only the paid-download flow reads this table.
    await tx.insert(productDownloadLinks).values({ productId: Number(inserted.insertId), driveUrl: download });
  });
}
