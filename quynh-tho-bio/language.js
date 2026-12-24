const languageParam = new URLSearchParams(location.search).get("lang");
let shopLanguage = languageParam === "en" ? "en" : "vi";
try {
  if (!["en", "vi"].includes(languageParam)) shopLanguage = localStorage.getItem("quynh-tho-language") === "en" ? "en" : "vi";
  localStorage.setItem("quynh-tho-language", shopLanguage);
} catch {}
const isEnglish = shopLanguage === "en";
document.documentElement.lang = shopLanguage;
const translations = {
  "Tìm tên, màu, SKU":"Name, color, SKU",
"1 phần": "1 unit", "3. Xanh lá": "3. Leaf green", "4. Xanh mint": "4. Mint green", "5. Xanh rêu": "5. Moss green", "6. Xanh rêu nhạt": "6. Light moss green", "7. Xanh cây thông": "7. Pine green", "8. Hồng vừa": "8. Medium pink", "9. Hồng đào phấn": "9. Peach pink", "10. Hồng Pastel": "10. Pastel pink", "11. Hồng đậm": "11. Deep pink", "12. Hồng nhạt": "12. Light pink", "13. Đỏ đô": "13. Burgundy", "14. Đỏ": "14. Red", "19. Nâu": "19. Brown", "20. Nâu nhạt": "20. Light brown", "21. Be sữa": "21. Milk beige", "22. Vàng": "22. Yellow", "23. Vàng nghệ": "23. Turmeric yellow", "24. Cam hướng dương": "24. Sunflower orange", "25. Cam đậm": "25. Deep orange", "26. Đen": "26. Black", "27. Xám": "27. Grey", "28. Trắng": "28. White", "29. Xanh trời nhạt": "29. Light sky blue", "30. Xanh trời": "30. Sky blue", "31. Tím": "31. Purple", "32. Tím nhạt": "32. Lavender", "33. Tím hồng": "33. Pink violet", "34. Xanh coban": "34. Cobalt blue", "35. Xanh ngọc": "35. Turquoise", "35. Tím đậm": "35. Deep purple", "36. Vàng nhạt": "36. Pale yellow", "37. Nâu trà sữa": "37. Milk tea brown", "100 sợi mix ngẫu nhiên": "Random mix, 100 stems", "100 sợi mix theo yêu cầu": "Custom mix, 100 stems", "Keo nến (xác nhận số cây với shop)": "Glue sticks (confirm pack size with shop)", "Súng bắn keo": "Glue gun", "30 que kẽm 30cm": "30 stem wires, 30 cm", "30 que kẽm 40cm": "30 stem wires, 40 cm", "3 băng cuốn nâu": "3 brown floral tapes", "3 băng cuốn xanh đậm": "3 dark green floral tapes", "3 băng cuốn xanh lá": "3 green floral tapes",
"Trắng": "White", "Trắng kem": "Cream", "Hồng Hàn Quốc": "Korean pink", "Hồng đậm": "Deep pink", "Trắng ngà": "Ivory", "Tím nhạt": "Lilac", "Vàng": "Yellow", "Đỏ tươi": "Bright red", "Hồng nhạt": "Light pink", "Vàng nhạt": "Pale yellow", "Xanh lam nhạt": "Light blue", "Xanh lá nhạt": "Light green", "Cam": "Orange", "Phụ liệu": "Supplies", "1 bó": "1 bundle",
  "Hồng chuyển sắc":"Pink ombré","Xanh Baby":"Baby blue","Vàng Kem":"Cream yellow","Đỏ Hồng":"Red pink",
  "Tất cả sản phẩm":"All products","Sản phẩm mới":"New arrivals","Xếp theo lượt xem":"Most viewed",
  "Hồng Phấn":"Blush pink","Vàng Nắng":"Sunshine yellow","Cam Đào":"Peach orange","Tím Lavender":"Lavender","Trắng Kem":"Cream white",
  "Hồng phấn":"Blush pink", "Trắng":"White",
  "Không kèm bình":"Without vase","Kèm bình nhựa":"With plastic vase",
  "Vòng hoa Noel mini · 5 mẫu":"Mini Christmas wreath · 5 designs",
  "Xanh nơ đỏ":"Green with red bow","Đỏ người tuyết":"Red snowman","Trắng đỏ bông tuyết":"Red and white snowflakes","Đỏ ông già Noel":"Red Santa","Xanh ngôi nhà":"Green house",
  "♡ Yêu thích":"♡ Favorites",
  "✦ GIÁNG SINH CÙNG QUỲNH THỎ ✦":"✦ CHRISTMAS WITH QUỲNH THỎ ✦",
  "Noel cùng":"Christmas with", "Thỏ":"Quỳnh Thỏ", "Xem bộ sưu tập Noel":"Shop Christmas",
  "Móc khóa cây thông, đồ trang trí và set kẽm nhung để bạn tự tay làm quà Giáng sinh.":"Tree keychains, ornaments and pipe cleaner kits for handmade Christmas gifts.",
  "🎄 Quà Giáng sinh":"🎄 Christmas gifts", "Móc khóa cây thông và gậy Noel LED":"Tree keychains and LED Christmas wands",
  "GÓC MUA SẮM":"SHOP", "Sản phẩm của Thỏ":"Shop all products", "Danh mục sản phẩm":"Product categories",
  "Tìm sản phẩm":"Search products", "Tìm kiếm":"Search", "Tìm hoa kẽm nhung, móc khóa, set DIY…":"Search flowers, keychains or DIY kits…",
  "Sắp xếp":"Sort", "Nổi bật":"Featured", "Giá thấp đến cao":"Price: low to high", "Giá cao đến thấp":"Price: high to low",
  "Tất cả":"All", "Hoa kẽm nhung":"Pipe cleaner flowers", "Móc khóa":"Keychains", "Trang trí Noel":"Christmas decor",
  "Set DIY":"DIY kits", "Quà Noel":"Christmas gift", "Trang chủ":"Home", "Sản phẩm":"Products", "Giỏ hàng":"Cart",
  "Nhắn Zalo":"Chat on Zalo", "Mở Zalo":"Open Zalo", "Mở WhatsApp":"Open WhatsApp", "Mở Zalo để đặt hàng":"Order on Zalo",
  "Mở Zalo của shop":"Open the shop’s Zalo", "Sao chép số +84":"Copy +84 number",
  "Không mở được app? Sao chép số rồi dán vào ứng dụng.":"Can’t open the app? Copy the number and paste it into the app.",
  "Hoa kẽm nhung · Phụ kiện · Set DIY":"Pipe cleaner flowers · Accessories · DIY kits",
  "Cài ứng dụng Quỳnh Thỏ":"Install Quỳnh Thỏ app", "Đóng":"Close",
  "← Về danh sách sản phẩm":"← Back to products", "Không tìm thấy sản phẩm":"Product not found",
  "Chưa tìm thấy sản phẩm phù hợp. Thử đổi từ khóa hoặc chọn danh mục khác.":"No matching products. Try another search or category.",
  "Hỏi giá":"Ask for a quote", "Thêm vào giỏ hỏi giá":"Add to quote cart", "Liên hệ Quỳnh Thỏ Handmade":"Contact Quỳnh Thỏ Handmade",
  "Chuẩn bị tin nhắn đặt hàng":"Prepare order message", "Thêm vào giỏ":"Add to cart", "Xem giỏ":"View cart",
  "Xác nhận thêm vào giỏ":"Confirm add to cart", "Chọn phân loại":"Choose options", "Màu":"Color", "Hình thức":"Format",
  "Số lượng":"Quantity", "Set nguyên liệu DIY":"DIY kit", "Set nguyên liệu":"DIY kit", "Làm sẵn":"Ready-made",
  "Shop xác nhận khả năng cung ứng và thời gian làm qua tin nhắn.":"The shop confirms availability and lead time by message.",
  "Shop báo giá qua tin nhắn":"Message the shop for a quote", "Sao chép nội dung đặt hàng":"Copy order message",
  "Nội dung đặt hàng":"Order message", "Đã sao chép. Mở Zalo rồi dán tin nhắn.":"Copied. Open Zalo and paste your message.",
  "Sao chép nội dung trong ô bên dưới.":"Copy the message from the box below.",
  "Mỗi phân loại thêm tối đa 99 sản phẩm":"Add up to 99 units per option", "Đã thêm vào giỏ":"Added to cart",
  "Giỏ hàng đang trống.":"Your cart is empty.", "Tạm tính các mẫu có giá:":"Subtotal for priced items:",
  "Có sản phẩm cần shop báo giá.":"Some items require a quote.",
  "Shop xác nhận đơn và phí giao qua tin nhắn.":"The shop confirms your order and shipping by message.",
  "Sao chép để gửi Zalo":"Copy for Zalo", "Đã sao chép.":"Copied.", "Đã sao chép":"Copied", "Giữ số để sao chép":"Press and hold the number to copy",
  "Nội dung đơn hàng để sao chép":"Order message to copy", "Giảm số lượng":"Decrease quantity", "Tăng số lượng":"Increase quantity", "Xóa sản phẩm":"Remove item",
  "Ảnh sản phẩm":"Product photos", "Ảnh đại diện":"Cover photo", "Video mẫu thực tế":"Product video", "Thông tin sản phẩm":"Product details",
  "Xanh pastel":"Pastel blue", "Xanh lá":"Green", "Xanh dương":"Blue", "Xanh trời":"Sky blue", "Hồng":"Pink", "Tím":"Purple", "Vàng":"Yellow",
  "Hồng san hô":"Coral pink", "Trắng kem":"Cream white", "Vàng kem":"Cream yellow", "Cam đào":"Peach", "Tím pastel":"Pastel purple", "Hồng pastel":"Pastel pink", "Đỏ":"Red",
  "Cận cảnh hoa":"Flower close-up", "Trang trí phòng khách":"Living room display", "Ảnh thật – Tổng thể":"Actual product — full view",
  "Ảnh thật – Góc cao":"Actual product — top view", "Ảnh thật – Góc nghiêng":"Actual product — side view", "Ảnh thật – Cận cánh và nhị":"Actual product — petal and stamen close-up",
  "Minh họa khi cầm tay":"Handheld illustration", "Minh họa trang trí Noel":"Christmas display illustration",
  "Điều hướng nhanh":"Quick navigation", "Thao tác mua hàng":"Order actions"
};
const englishProducts = {
  "kem-nhung":["Chenille stems – 100 stems per bundle and flower-making supplies","6 mm × 30 cm. Choose from 32 colors, a random mix or a custom mix. Accessories sold separately."],
  "nhuy-hoa":["1 mm plaster flower stamens – Approx. 400 strands","Choose one of 13 colors per bundle. Each cotton thread is about 5 cm long with a 1 mm plaster tip at each end."],
  "da-lan-huong": ["Handmade Chenille Hyacinth Flower Pot – 33 Blossoms","A decorative ceramic pot with 33 chenille hyacinth blossoms and five green leaves. Five colors, DIY or ready-made."],
  "den-hoa-lan": ["Handmade chenille orchid night lamp – birthday, Women’s Day, Teachers’ Day and Valentine gifts", "Decorative orchid LED lamp. Four colors; DIY kit or finished lamp."],
  "den-huong-duong": ["Handmade chenille sunflower night lamp – birthday, Women’s Day, Teachers’ Day and Valentine gifts", "Plug-in decorative sunflower lamp. Four colors; DIY kit or finished lamp."],
  "huong-duong": ["Handmade large chenille sunflower – Teachers’ Day, Women’s Day, Valentine & birthday", "One ready-made large chenille sunflower with bow and greeting tag. Choose from five colors and six tags."],
  "dao-mai":["15-Stem Chenille Peach and Apricot Blossom Set","Lunar New Year blossoms in yellow, white, red or blush pink. Choose 15 finished branches or materials to make them."],
  lua:["30-Stem Handmade Chenille Rice Stalk Bouquet","Golden-yellow chenille rice stalks with green stems, finished or DIY, optional plastic vase. 40 cm stems; optional vase 20 cm tall. Lunar New Year decorations included."],
  vong:["Mini Chenille Christmas Wreath Ornament – 5 Designs","Choose one of five festive mini wreaths, finished or DIY kit. Images illustrate the finished design."],
  cam:["Bunny-ear hydrangea bouquet","A pastel blue hydrangea bouquet with soft bunny ears, ideal as a gift."],
  ly:["Handmade pipe cleaner lilies · 5 stems","Five handmade pipe cleaner lily stems in one color, with petals, buds and leaves. Vase not included."],
  moc:["Christmas tree keychain","A pipe cleaner accessory for bags and backpacks. Choose a DIY kit or an assembled keychain."],
  toc:["12-Stem Chenille Rain Lily Bouquet","Choose from six colors and two formats: finished chenille flowers or a DIY kit to make 12 stems. Vase not included."],
  huong:["Potted pipe cleaner sunflowers","Yellow sunflowers for a desk, shelf or gift."],
  gay:["LED Christmas tree firework wand","A miniature pipe cleaner Christmas tree wand with LED lights and a battery holder. For festive photos, decorating or gifting. One wand per set."]
};
function translate(value) {
  if (!isEnglish) return value;
  const trimmed = value.trim();
  const arrow = trimmed.endsWith(" ↗") ? " ↗" : "";
  const key = arrow ? trimmed.slice(0,-2) : trimmed;
  let translated = Object.prototype.hasOwnProperty.call(translations,key) ? translations[key] + arrow : undefined;
  if (!translated && /^\d+ sản phẩm$/.test(key)) translated = key.replace(" sản phẩm", " products");
  if (!translated && key.startsWith("Chọn phân loại · ")) translated = key.replace("Chọn phân loại", "Choose options");
  if (!translated && /^(Tạm tính|Từ) \$/.test(key)) translated = key.replace(/^Tạm tính /,"Subtotal ").replace(/^Từ /,"From ");
  if (!translated && key.includes(" · ")) {
    translated = key.split(" · ").map(part => Object.prototype.hasOwnProperty.call(translations,part) ? translations[part] : part).join(" · ");
  }
  return translated ? value.replace(trimmed,translated) : value;
}

document.addEventListener("DOMContentLoaded", () => {
  const switcher = document.getElementById("language-switch");
  const next = new URL(location.href);
  next.searchParams.set("lang", isEnglish ? "vi" : "en");
  switcher.href = next.href;
  switcher.textContent = isEnglish ? "Tiếng Việt" : "English";
  switcher.hreflang = isEnglish ? "vi" : "en";
  if (!isEnglish) return;
  for (const link of document.querySelectorAll(".ribbon a")) {
    link.href = "https://wa.me/84399865463";
    link.textContent = "WhatsApp ↗";
  }
  const attributes = ["aria-label","alt","placeholder"];
  function localize(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      const parent = node.parentElement;
      if (!parent || parent.closest("script, style, textarea") || (parent.tagName === "OPTION" && !parent.hasAttribute("value"))) return;
      const result = translate(node.data);
      if (result !== node.data) node.data = result;
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    for (const attribute of attributes) {
      const value = node.getAttribute(attribute);
      if (value === null) continue;
      const result = translate(value);
      if (value !== result) node.setAttribute(attribute,result);
    }
    for (const child of node.childNodes) localize(child);
  }
  localize(document.body);
  new MutationObserver(records => {
    for (const record of records) {
      if (record.type === "childList") for (const node of record.addedNodes) localize(node);
      else if (record.type === "characterData") localize(record.target);
      else {
        const value = record.target.getAttribute(record.attributeName);
        if (value === null) continue;
        const result = translate(value);
        if (value !== result) record.target.setAttribute(record.attributeName,result);
      }
    }
  }).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attributes});
});
