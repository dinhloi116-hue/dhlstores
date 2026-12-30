import { amacFootballSlug, designCategories } from "./departments";
import { collections, selectedCollection } from "./digital-collections";
const sections = [
  ["", "Tất cả sản phẩm", "All products", "Khám phá áo bóng đá, tên số, patch tay và tài nguyên thiết kế thể thao.", "Explore jerseys, namesets, sleeve patches and sports design files."],
  ["type=physical", "Áo bóng đá và phụ kiện", "Football shirts and accessories", "Chọn áo đấu, bộ quần áo bóng đá và phụ kiện ép áo.", "Browse football kits, shirts and heat transfers."],
  ["type=digital", "Kho file thiết kế – Font áo đấu, patch SVG và hình in PNG", "Jersey fonts, SVG patches and PNG shirt artwork", "Tìm font áo đấu, tên số, patch vector và hình in áo theo đội, mùa giải hoặc SKU. Xem từng mẫu, chọn lẻ hoặc mua trọn bộ và tải file trong đơn hàng.", "Find jersey fonts, namesets, vector patches and PNG artwork by team, season or SKU. Preview designs and download your purchase from the order page."],
  ["department=football", "Áo bóng đá CLB và đội tuyển", "Club and national football kits", "Tìm áo bóng đá theo đội, mùa giải và mẫu sân nhà, sân khách hoặc retro.", "Find home, away and retro football shirts by club, national team and season."],
  ["department=design", "Quần áo thiết kế", "Custom Teamwear", "Bộ quần áo bóng đá AMAC thiết kế, bóng rổ và bóng chuyền; nhận in theo yêu cầu.", "Custom AMAC football, basketball and volleyball team uniforms."],
  ["department=volleyball", "Áo bóng chuyền", "Volleyball Apparel", "Chọn bộ quần áo bóng chuyền theo mẫu màu và kích cỡ, nhận đặt đồng phục theo đội.", "Browse volleyball jersey and shorts sets by colour and size, including team orders."],
  ["department=training", "Bộ tập dài tay", "Long-sleeve training sets", "Chọn bộ tập bóng đá gồm áo dài tay và quần dài theo đội bóng, mùa giải và kích cỡ.", "Browse long-sleeve football training tops with matching pants by team, season and size."],
  ["department=jackets", "Áo khoác gió bóng đá", "Football windbreakers", "Chọn áo khoác gió theo câu lạc bộ, đội tuyển, màu và size. Xem ảnh từng mẫu và bảng số đo.", "Shop football windbreakers by club, national team, colour and size. View photos and measurements for each design."],
  ["department=fonts", "Font số bóng đá và vector tên áo", "Football jersey fonts and vectors", "Xem bảng số, chữ cái và các bộ font áo đấu Việt hóa theo câu lạc bộ và mùa giải.", "Preview jersey numbers, alphabets and football fonts by team and season."],
  ["department=nameset", "Nameset bóng đá – Tên số ép áo", "Football nameset heat transfers", "Chọn bộ tên và số cầu thủ ép áo bóng đá theo đội và mùa giải.", "Find player name and number transfers by team and season."],
  ["department=patch", "Patch tay áo bóng đá", "Football sleeve patches", "Xem các mẫu huy hiệu và patch giải đấu dùng để ép tay áo bóng đá.", "Browse competition badges and sleeve patches for football shirts."],
  ["department=print", "Áo in hình thể thao", "Printed sports shirts", "Xem mẫu áo in hình thể thao, kích cỡ và giá bán.", "Browse printed sports shirts, sizes and prices."]
];
const amacPath="/products/?department=football&category="+amacFootballSlug;
export const catalogPaths = [
  ...sections.map(([q]) => "/products/" + (q ? "?" + q : "")),
  amacPath,
  ...designCategories.map(c=>"/products/?department=design&category="+c.slug),
  ...Object.values(collections).map(item=>item.href)
];
export function catalogSeo(search: string, english = false) {
  const params = new URLSearchParams(search);
  const design = params.get("department")==="design" && designCategories.find(c=>c.slug===params.get("category"));
  if(design) return {
    title:(english?design.en:design.vi)+" | DHL Stores",
    description:english?"Browse teamwear by colour and size, including custom team orders.":"Chọn mẫu màu, kích cỡ và in đồng phục theo đội.",
    canonical:"https://dhlstores.com/products/?department=design&category="+design.slug,
  };
  if(params.get("department")==="football" && params.get("category")===amacFootballSlug) return {
    title:(english?"AMAC Football Apparel":"Áo bóng đá AMAC")+" | DHL Stores",
    description:english?"Browse AMAC football kits by colour and size, including team orders.":"Chọn áo bóng đá AMAC theo màu, kích cỡ và nhu cầu đồng phục đội bóng.",
    canonical:"https://dhlstores.com"+amacPath,
  };
  const collection=selectedCollection(params);
  if (collection) {
    const entry=collections[collection];
    const football=collection==="fonts-patches";
    return {
      title:(english?entry.en:entry.vi)+" | DHL Stores",
      description:football
        ? english?"Browse downloadable football fonts, player namesets and competition patches by team and season.":"Tìm font áo đấu, bộ tên số và file patch bóng đá theo đội, mùa và giải đấu. Xem từng mẫu trước khi tải về."
        : english?"Preview transparent PNGs and halftone designs for T-shirt printing. Choose one design or a complete set.":"Xem các mẫu hình tram và PNG nền trong suốt để in áo. Chọn từng hình hoặc trọn bộ và tải file trong đơn hàng.",
      canonical:"https://dhlstores.com"+entry.href,
    };
  }
  const index = Math.max(0, sections.findIndex(([q]) => q && (q.startsWith("department=")
    ? q === "department=" + params.get("department")
    : !params.has("department") && q === "type=" + params.get("type"))));
  const row = sections[index];
  return {title: row[english ? 2 : 1] + " | DHL Stores", description: row[english ? 4 : 3], canonical: "https://dhlstores.com" + catalogPaths[index]};
}
