import { shopStorage } from "@/lib/shopStorage";
export type Language = 'vi' | 'en';

export const translations = {
  vi: {
    brandSubtitle: "Physical & Digital Hub",
    announcement: "Miễn phí giao hàng trong nước từ 3 sản phẩm — Tải file số & font chữ tự động 24/7 ngay sau khi thanh toán",
    home: "Trang chủ",
    allProducts: "Tất cả sản phẩm",
    physical: "Áo bóng đá",
    digital: "Sản phẩm số",
    cart: "Giỏ hàng",
    login: "Đăng nhập",
    logout: "Đăng xuất",
    account: "Đơn hàng & Tải tệp",
    admin: "Quản trị",
    heroTitle1: "Nghệ thuật & Đam mê",
    heroTitle2: "Trong từng sản phẩm",
    heroDesc: "Chào mừng đến với DHL Stores. Nơi hội tụ những mẫu áo bóng đá thiết kế đỉnh cao cùng bộ sưu tập file in hình ảnh 4K và font số độc quyền cho giới mộ điệu.",
    exploreShop: "Khám phá cửa hàng",
    downloadDigital: "Tải file số ngay",
    categoriesTitle: "Danh mục cốt lõi",
    categoriesSub: "Sản phẩm vật lý & Kỹ thuật số",
    categoriesDesc: "Lựa chọn danh mục yêu thích của bạn để bắt đầu mua sắm.",
    physicalTitle: "Áo Bóng Đá Chính Hãng",
    physicalDesc: "Các mẫu áo đấu thiết kế riêng mùa giải mới nhất, chất liệu thun mè cao cấp, thoáng khí và bền bỉ.",
    physicalBtn: "Khám phá ngay áo đấu",
    imageTitle: "File In Hình Ảnh 4K",
    imageDesc: "Bộ sưu tập poster, artwork cầu thủ độ phân giải cực cao sẵn sàng in ấn quảng cáo, tranh canvas.",
    imageBtn: "Xem kho file in",
    fontTitle: "File Font Số Độc Quyền",
    fontDesc: "Font chữ và số áo đấu thể thao chuẩn quốc tế OTF/TTF, hỗ trợ trọn đời cho designer và nhà in.",
    fontBtn: "Khám phá kho font",
    featuredTitle: "Sản phẩm tiêu biểu",
    featuredSub: "Được săn đón nhiều nhất tại DHL Stores",
    viewAll: "Xem tất cả sản phẩm",
    details: "Xem chi tiết",
    addToCart: "Thêm vào giỏ hàng",
    buyingGuide: "Cam kết chất lượng",
    whyChoose: "Tại sao khách hàng chọn DHL Stores?",
    instantDownload: "Tải File Số Tức Thì",
    instantDownloadDesc: "Ngay khi đơn hàng hoàn tất thanh toán, hệ thống mở khóa quyền tải xuống file 4K & font chữ 24/7.",
    sportJersey: "Áo Đấu Chuẩn Thể Thao",
    sportJerseyDesc: "Áo bóng đá chính hãng kiểm định kỹ lưỡng, chất liệu thun lạnh thoáng mát, đường may tỉ mỉ.",
    secureSupport: "Bảo Mật & Hỗ Trợ Tận Tâm",
    secureSupportDesc: "Đội ngũ chăm sóc khách hàng luôn sẵn sàng hỗ trợ kỹ thuật file thiết kế và tư vấn size áo đấu chi tiết.",
    searchPlaceholder: "Tìm kiếm áo đấu, file in 4K, font số...",
    sortBy: "Sắp xếp theo",
    defaultSort: "Mặc định",
    priceAsc: "Giá: Thấp đến Cao",
    priceDesc: "Giá: Cao đến Thấp",
    nameSort: "Tên sản phẩm (A-Z)",
    allCategories: "Tất cả danh mục",
    cartTitle: "Giỏ hàng của bạn",
    subtotal: "Tạm tính",
    checkoutBtn: "Tiến hành thanh toán",
    emptyCart: "Giỏ hàng đang trống",
    emptyCartDesc: "Hãy khám phá các áo đấu và sản phẩm số tuyệt vời của DHL Stores nhé!",
    checkoutTitle: "Thanh Toán Đơn Hàng",
    shippingInfo: "Thông Tin Giao Hàng Vật Lý",
    shippingDesc: "Giỏ hàng có chứa sản phẩm vật lý (Áo bóng đá), vui lòng điền địa chỉ chính xác.",
    fullName: "Họ và tên người nhận (*)",
    phone: "Số điện thoại liên hệ (*)",
    address: "Địa chỉ nhận hàng chi tiết (*)",
    note: "Ghi chú đơn hàng (Tùy chọn)",
    paymentMethod: "Phương Thức Thanh Toán",
    onlinePayment: "Thanh toán trực tuyến giả lập an toàn (Demo Checkout)",
    onlinePaymentDesc: "Xác nhận thanh toán ngay lập tức không cần thẻ ngân hàng thật.",
    orderSummary: "Tóm Tắt Đơn Hàng",
    shippingFee: "Phí vận chuyển",
    free: "Miễn phí",
    totalPayment: "Tổng thanh toán",
    confirmCheckout: "Xác nhận & Thanh toán",
    orderHistory: "Lịch sử đơn hàng & Tải sản phẩm số",
    downloadFile: "Tải xuống tệp số",
    adminDashboard: "Quản Trị Cửa Hàng DHL Stores",
    totalRevenue: "Tổng Doanh Thu",
    totalOrders: "Tổng Đơn Hàng",
    orderStatus: "Trạng thái",
    updateStatus: "Cập nhật trạng thái",
  },
  en: {
    brandSubtitle: "Physical & Digital Hub",
    announcement: "Free domestic shipping from 3 items — Instant 24/7 automated digital & font downloads right after checkout",
    home: "Home",
    allProducts: "All Products",
    physical: "Football Jerseys",
    digital: "Digital Products",
    cart: "Cart",
    login: "Sign In",
    logout: "Sign Out",
    account: "Orders & Downloads",
    admin: "Admin",
    heroTitle1: "Art & Passion",
    heroTitle2: "In Every Product",
    heroDesc: "Welcome to DHL Stores. The ultimate destination for premium football jerseys, 4K high-resolution artwork posters, and exclusive athletic typography fonts.",
    exploreShop: "Explore Shop",
    downloadDigital: "Download Digital Files",
    categoriesTitle: "Core Categories",
    categoriesSub: "Physical & Digital Collection",
    categoriesDesc: "Select your favorite category to start shopping instantly.",
    physicalTitle: "Official Football Jerseys",
    physicalDesc: "Latest season custom-designed jerseys made from premium breathable and durable performance fabric.",
    physicalBtn: "Explore Jerseys",
    imageTitle: "4K Print Artwork Files",
    imageDesc: "Exclusive high-resolution vector posters and legendary player artworks ready for canvas printing.",
    imageBtn: "Browse Print Files",
    fontTitle: "Exclusive Sport Fonts",
    fontDesc: "OTF/TTF professional athletic typography fonts for name and number printing, lifetime support for designers.",
    fontBtn: "Explore Font Library",
    featuredTitle: "Featured Products",
    featuredSub: "Most Popular Items at DHL Stores",
    viewAll: "View All Products",
    details: "View Details",
    addToCart: "Add to Cart",
    buyingGuide: "Quality Guarantee",
    whyChoose: "Why Choose DHL Stores?",
    instantDownload: "Instant Digital Delivery",
    instantDownloadDesc: "As soon as checkout completes, instantly unlock 24/7 high-speed downloads for 4K files and fonts.",
    sportJersey: "Pro Athletic Jerseys",
    sportJerseyDesc: "Authentic football jerseys rigorously inspected, lightweight cooling fabric, and meticulous stitching.",
    secureSupport: "Secure & Dedicated Support",
    secureSupportDesc: "Our dedicated support team is always ready to assist with design files and jersey sizing details.",
    searchPlaceholder: "Search jerseys, 4K files, fonts...",
    sortBy: "Sort by",
    defaultSort: "Default",
    priceAsc: "Price: Low to High",
    priceDesc: "Price: High to Low",
    nameSort: "Name (A-Z)",
    allCategories: "All Categories",
    cartTitle: "Your Shopping Cart",
    subtotal: "Subtotal",
    checkoutBtn: "Proceed to Checkout",
    emptyCart: "Your cart is empty",
    emptyCartDesc: "Explore our amazing jerseys and digital assets at DHL Stores!",
    checkoutTitle: "Order Checkout",
    shippingInfo: "Physical Shipping Information",
    shippingDesc: "Your cart contains physical items (Jerseys), please provide your exact delivery address.",
    fullName: "Recipient Full Name (*)",
    phone: "Contact Phone Number (*)",
    address: "Detailed Delivery Address (*)",
    note: "Order Notes (Optional)",
    paymentMethod: "Payment Method",
    onlinePayment: "Secure Simulated Online Checkout",
    onlinePaymentDesc: "Instant confirmation without requiring a physical credit card.",
    orderSummary: "Order Summary",
    shippingFee: "Shipping Fee",
    free: "Free",
    totalPayment: "Total Payment",
    confirmCheckout: "Confirm & Pay",
    orderHistory: "Order History & Digital Downloads",
    downloadFile: "Download Digital File",
    adminDashboard: "DHL Stores Admin Dashboard",
    totalRevenue: "Total Revenue",
    totalOrders: "Total Orders",
    orderStatus: "Status",
    updateStatus: "Update Status",
  }
};

const sessionKey="dhl_link_language";
function valid(value:unknown):value is Language { return value==="vi" || value==="en"; }

// A language explicitly requested in a shared link applies to this tab, including
// checkout and the payment return. It does not change the recipient's saved setting.
function linkLanguage(): Language | undefined {
  if (typeof window==="undefined") return;
  const requested=new URLSearchParams(window.location.search).get("lang");
  if (valid(requested)) {
    try { window.sessionStorage.setItem(sessionKey,requested); } catch {}
    return requested;
  }
  try {
    const saved=window.sessionStorage.getItem(sessionKey);
    if (valid(saved)) return saved;
  } catch {}
}
let tabLanguage=linkLanguage();

export function getClientLanguage(): Language {
  if (typeof window === "undefined") return "vi";
  if (tabLanguage) return tabLanguage;
  const saved=shopStorage.getItem("dhl_lang_selected");
  if (valid(saved)) return saved;

  const region=document.querySelector('meta[name="dhl-region"]')?.getAttribute("content");
  if (region==="international") return "en";
  // Some Messenger webviews expose the app's preferred language in FBLC.
  const appLocale=window.navigator.userAgent?.match(/\bFBLC\/([a-z]{2,3})(?:[-_;\]]|$)/i)?.[1];
  const language=appLocale || window.navigator.languages?.[0] || window.navigator.language;
  if (language) return /^vi(?:$|[-_])/i.test(language) ? "vi" : "en";
  return region==="vn" ? "vi" : "en";
}

export function setSelectedLanguage(language: Language) {
  if (typeof window === "undefined") return;
  tabLanguage=undefined;
  try { window.sessionStorage.removeItem(sessionKey); } catch {}
  const url=new URL(window.location.href);
  if (url.searchParams.has("lang")) {
    url.searchParams.delete("lang");
    window.history.replaceState(window.history.state,"",url.href);
  }
  shopStorage.setItem("dhl_lang_selected", language);
  shopStorage.setItem("dhl_lang", language);
  window.dispatchEvent(new Event("dhlstores-language-detected"));
}
