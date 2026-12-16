import { eq } from "drizzle-orm";
import { categories, products, productVariants } from "../../drizzle/schema";
import { getDb } from "../db";

const info = {
  "name": "Nameset BVB Borussia Dortmund 2026/27 sân khách vàng – Tên số ép áo bóng đá",
  "nameEn": "Borussia Dortmund BVB 2026/27 Away Yellow Nameset – Football Heat Transfer",
  "slug": "nameset-bvb-dortmund-2026-2027-san-khach-vang",
  "description": "NAMESET BVB 2026/27 SÂN KHÁCH – MÀU VÀNG\n\nĐHL SPORTS giới thiệu bộ tên số ép nhiệt Borussia Dortmund mùa 2026/27, phiên bản sân khách màu vàng theo mẫu ảnh. Thiết kế số dáng góc cạnh, nét dày, dễ nhận diện; màu vàng nổi bật trên nền áo tối. Đây là phụ kiện dành cho người chơi áo bóng đá, người sưu tầm và các đơn vị in ép muốn hoàn thiện hoặc thay thế tên số trên áo. Sản phẩm là bộ tên số hoặc số rời, không phải áo bóng đá hoàn chỉnh.\n\nPHÂN LOẠI SẢN PHẨM\n• Jobe 7: gồm chữ JOBE và số 7 theo ảnh.\n• Guirassy 9: gồm chữ GUIRASSY và số 9 theo ảnh.\n• Số lớn rời từ 0 đến 9: chọn từng chữ số theo nhu cầu. Nếu cần ghép số hai chữ số, hãy chọn đúng hai số lớn tương ứng; số lẻ không đi kèm chữ tên cầu thủ.\n• Shop không bán số nhỏ. Chỉ chọn bộ tên số hoặc số lớn rời trong danh sách phân loại hiện hành, phù hợp với chiếc áo cần ép.\n\nĐẶC ĐIỂM VÀ CÁCH CHỌN\nẢnh phân loại thể hiện từng mẫu tên, chữ số, màu và hình dáng thực tế. Các số lớn trong bộ ảnh có chi tiết biểu trưng ở chân số; hãy xem ảnh cận để đối chiếu trước khi mua. Thước đặt cạnh sản phẩm giúp tham khảo tỷ lệ và kích thước; màu sắc trên màn hình có thể chênh lệch nhẹ do ánh sáng và thiết bị hiển thị. Nên đối chiếu kiểu font, màu áo, phiên bản mùa giải và vị trí ép mong muốn. Không lựa chọn chỉ dựa vào số áo vì mỗi mùa hoặc phiên bản có thể dùng thiết kế khác nhau.\n\nHƯỚNG DẪN ÉP NHIỆT\n1. Đặt áo trên mặt phẳng sạch, khô và chịu nhiệt. Kiểm tra vùng ép không có nếp gấp, đường may dày hoặc chi tiết dễ biến dạng.\n2. Sắp xếp chữ và số theo bố cục mong muốn, cân chỉnh khoảng cách trước khi ép. Sử dụng giấy lót bảo vệ phù hợp giữa bề mặt hình ép và thiết bị.\n3. Thông số ép mặc định của shop: 150°C trong 10 giây. Sau khi ép, để nguội hoàn toàn rồi mới bóc màng từ từ. Kiểm tra các mép chữ và số sau khi bóc.\n4. Có thể sử dụng bàn là gia dụng; tắt chế độ hơi nước, dùng giấy lót bảo vệ, thử trước trên một miếng vải tương tự và hạn chế di chuyển làm xê dịch tên số. Nhiệt độ thực tế của bàn là và khả năng chịu nhiệt của từng áo khác nhau, vì vậy cần kiểm tra trước khi thao tác lên áo chính.\n\nBẢO QUẢN SAU KHI ÉP\nƯu tiên giặt nhẹ, lộn trái áo, tránh chà trực tiếp lên vùng tên số. Không dùng chất tẩy mạnh, tránh ngâm lâu và hạn chế sấy ở nhiệt độ cao. Phơi ở nơi thoáng mát; không là trực tiếp trên bề mặt hình ép. Khi gấp và cất áo, tránh gập mạnh qua các góc chữ hoặc để vật sắc nhọn cọ xát. Cách bảo quản và chất liệu áo có thể ảnh hưởng đến độ bám và độ bền của hình ép.\n\nLƯU Ý KHI NHẬN HÀNG\nHãy kiểm tra đúng phân loại, mặt ép và tình trạng tên số trước khi bóc hoặc sử dụng. Các ảnh cận, ảnh mặt sau và ảnh tổng hợp chỉ dùng để minh họa đặc điểm của bộ sản phẩm, không phải phân loại riêng. Một sản phẩm tương ứng với lựa chọn trên đơn; không kèm áo, patch hay thiết bị ép. Chọn đúng mẫu giúp việc phối áo và căn chỉnh thuận tiện hơn.\n\nTrước khi ép, đặt thử từng chi tiết trên áo để kiểm tra vị trí và khoảng cách. Nếu áo đã có hình in cũ, hãy đánh giá bề mặt và xử lý phù hợp trước khi đặt bộ tên số mới. Tránh ép chồng lớp cũ.",
  "descriptionEn": "BORUSSIA DORTMUND 2026/27 AWAY YELLOW NAMESET\n\nĐHL SPORTS presents this yellow football heat-transfer nameset in the Borussia Dortmund 2026/27 away style shown in the product photographs. The bold, angular digits are easy to recognize on dark tops. It is a physical heat-transfer accessory, not a complete football shirt or a downloadable design file.\n\nAVAILABLE VARIATIONS\n• Jobe 7: JOBE lettering and number 7, as pictured.\n• Guirassy 9: GUIRASSY lettering and number 9, as pictured.\n• Individual large digits 0–9: select each required digit separately. For a two-digit number, select both matching large digits. An individual digit does not include player lettering.\n• Small digits are not sold. Select any listed name-and-number set or individual large digits to suit your shirt and intended placement before ordering.\n\nFEATURES AND SELECTION\nEach variation photograph shows the corresponding lettering, number shape and yellow appearance. The large digits have the emblem detail visible near the bottom in the photos. Refer to the ruler shown beside each item for an indication of its scale; the exact size has not been independently measured. Screen settings and lighting can affect how yellow appears. Compare the font, color, intended shirt version and placement with your own shirt before choosing. A player's number alone does not guarantee the correct design because different seasons and editions can use different styles.\n\nHEAT APPLICATION\n1. Work on a clean, dry, flat, heat-resistant surface. Ensure the application area is free from folds, thick seams and heat-sensitive elements.\n2. Arrange the lettering and number in the intended position. Check alignment and spacing before heating. Use a suitable protective sheet between the transfer and the heating surface.\n3. The store's default heat-press setting is 150°C for 10 seconds. Allow the transfer to cool completely before slowly peeling the carrier film. Inspect the edges after removal.\n4. A household iron may also be used. Switch off steam, use a protective sheet and test on a similar fabric first. Avoid sliding the iron in a way that shifts the lettering or digits. Actual iron temperatures vary, and garment fabrics have different heat tolerances, so test before applying to the intended shirt.\n\nCARE AFTER APPLICATION\nWash gently with the garment turned inside out. Avoid scrubbing the applied lettering, strong bleach, prolonged soaking and high-temperature drying. Air dry in a well-ventilated area. Do not iron directly over the transfer. When storing the shirt, avoid sharply folding the printed area or rubbing it against sharp objects. Durability and adhesion can depend on the garment fabric, application and subsequent care.\n\nBEFORE USING YOUR ORDER\nCheck the selected variation and condition of the transfer before application. Close-up, reverse-side and collage photographs are supplementary references rather than extra items supplied with each order. A jersey, patches and pressing equipment are not included.",
  "specs": "Một bộ tên + số theo phân loại hoặc một số lớn; không kèm áo/patch",
  "specsEn": "Selected name-and-number set or one large digit; no jersey or patches"
};
const options = [
  {
    "sku": "BVB-2627-AWAY-YELLOW-JOBE7",
    "attributes": "Mẫu: Jobe 7",
    "priceAdjustment": "30000",
    "photo": 8,
    "stock": 10
  },
  {
    "sku": "BVB-2627-AWAY-YELLOW-GUIRASSY9",
    "attributes": "Mẫu: Guirassy 9",
    "priceAdjustment": "30000",
    "photo": 9,
    "stock": 10
  },
  {
    "sku": "BVB-2627-AWAY-YELLOW-NUM0",
    "attributes": "Mẫu: Số lớn 0",
    "priceAdjustment": "0",
    "photo": 19,
    "stock": 10
  },
  {
    "sku": "BVB-2627-AWAY-YELLOW-NUM1",
    "attributes": "Mẫu: Số lớn 1",
    "priceAdjustment": "0",
    "photo": 10,
    "stock": 10
  },
  {
    "sku": "BVB-2627-AWAY-YELLOW-NUM2",
    "attributes": "Mẫu: Số lớn 2",
    "priceAdjustment": "0",
    "photo": 11,
    "stock": 10
  },
  {
    "sku": "BVB-2627-AWAY-YELLOW-NUM3",
    "attributes": "Mẫu: Số lớn 3",
    "priceAdjustment": "0",
    "photo": 12,
    "stock": 10
  },
  {
    "sku": "BVB-2627-AWAY-YELLOW-NUM4",
    "attributes": "Mẫu: Số lớn 4",
    "priceAdjustment": "0",
    "photo": 13,
    "stock": 10
  },
  {
    "sku": "BVB-2627-AWAY-YELLOW-NUM5",
    "attributes": "Mẫu: Số lớn 5",
    "priceAdjustment": "0",
    "photo": 14,
    "stock": 10
  },
  {
    "sku": "BVB-2627-AWAY-YELLOW-NUM6",
    "attributes": "Mẫu: Số lớn 6",
    "priceAdjustment": "0",
    "photo": 15,
    "stock": 10
  },
  {
    "sku": "BVB-2627-AWAY-YELLOW-NUM7",
    "attributes": "Mẫu: Số lớn 7",
    "priceAdjustment": "0",
    "photo": 16,
    "stock": 10
  },
  {
    "sku": "BVB-2627-AWAY-YELLOW-NUM8",
    "attributes": "Mẫu: Số lớn 8",
    "priceAdjustment": "0",
    "photo": 17,
    "stock": 10
  },
  {
    "sku": "BVB-2627-AWAY-YELLOW-NUM9",
    "attributes": "Mẫu: Số lớn 9",
    "priceAdjustment": "0",
    "photo": 18,
    "stock": 10
  }
];
const photoUrl = (n:number) => "https://dhlstores.com/previews/bvb-away/"+n+".webp";
export async function publishBvbAway() {
  const url = process.env.DATABASE_URL;
  if (process.env.NODE_ENV !== "production" || !url || new URL(url).pathname !== "/dhl_migration_20261211_v3") return;
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  await db.transaction(async tx => {
    const [category] = await tx.select({id:categories.id}).from(categories).where(eq(categories.slug,"nameset-chong-nhiem")).for("update");
    if (!category) throw new Error("Missing nameset category");
    const [existing] = await tx.select({id:products.id}).from(products).where(eq(products.slug, info.slug));
    if (existing) return;
    const gallery = [4,5,7,6,...options.map(o=>o.photo)].map(photoUrl);
    const [kit] = await tx.insert(products).values({...info,type:"physical",categoryId:category.id,price:"40000",stock:120,orderOnly:true,isActive:true,image:gallery[0],gallery:JSON.stringify(gallery)});
    await tx.insert(productVariants).values(options.map(({photo,...o},sortOrder)=>({...o,productId:Number(kit.insertId),image:photoUrl(photo),sortOrder})));
  });
}
