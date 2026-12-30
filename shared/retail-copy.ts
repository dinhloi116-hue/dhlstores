/**
 * Customer-facing retail copy only. Never changes orderOnly, fulfillmentMode,
 * stock, price, SKU, or other purchasing/inventory data.
 */
export type PublicRetailText = {
  type?: string;
  categorySlug?: string | null;
  orderOnly?: boolean;
  name?: string | null;
  nameEn?: string | null;
  description?: string | null;
  descriptionEn?: string | null;
  specs?: string | null;
  specsEn?: string | null;
};
type Language = "vi" | "en";
const orderMarker = /(?<![\p{L}\p{N}])(?:đặt(?:\s+hàng)?\s+trước|hàng\s+order|order\s+trước|(?:chỉ\s+)?nhận\s+order|order\s*\d+\s*(?:ngày|days?)|theo\s+order|pre[\s-]?orders?|order[\s-]only|back[\s-]?orders?|made[\s-]to[\s-]order)(?![\p{L}\p{N}])/iu;
const duration = /\d{1,3}\s*(?:[–—-]\s*\d{1,3}\s*)?(?:ngày(?:\s+làm\s+việc)?|(?:working\s+)?days?)/.source;

/** Remove status and fixed arrival-time promises without claiming to have stock. */
export function stripRetailOrderCopy(value: string, orderOnly = false) {
  if (!value.trim()) return value;
  const hadMarker = orderMarker.test(value);
  if (!hadMarker && !orderOnly) return value;
  let text = value
    // Preserve useful contact/order instructions instead of their special status.
    .replace(/(?:chỉ\s+nhận|chỉ\s+bán|nhận)\s+đặt(?:\s+hàng)?\s+trước(?=\s+(?:qua|tại|bằng)(?!\p{L}))/giu, "Nhận đặt hàng")
    .replace(/(?:nhận|chỉ\s+nhận|chỉ\s+bán)\s+đặt(?:\s+hàng)?\s+trước(?=\s*[,;])/giu, "")
    .replace(/pre[\s-]?order(?=\s+(?:via|through|on)\b)/giu, "Order")
    .replace(/(?:hàng\s+order|hàng\s+đặt(?:\s+hàng)?\s+trước)\s*[,;]\s*không\s+phải\s+hàng\s+có\s+sẵn/giu, "")
    // Timing that occurs directly after a preorder marker belongs to the status.
    .replace(new RegExp(/(?:hàng\s+(?:đặt(?:\s+hàng)?\s+trước|order(?:\s+trước)?)|đặt(?:\s+hàng)?\s+trước|order(?:\s+trước)?|pre[\s-]?orders?(?:\s+only)?|order[\s-]only)\s*[:(–—-]?\s*/.source+duration+/\s*\)?/.source, "giu"), "")
    .replace(/(?:trạng\s+thái|tình\s+trạng|hình\s+thức|availability|fulfillment|fulfilment)\s*:\s*(?:hàng\s+)?(?:đặt(?:\s+hàng)?\s+trước|order\s+trước|(?:chỉ\s+)?nhận\s+order|theo\s+order|pre[\s-]?orders?(?:\s+only)?|order[\s-]only)/giu, "")
    .replace(/(?<![\p{L}\p{N}])(?:hàng\s+(?:đặt(?:\s+hàng)?\s+trước|order(?:\s+trước)?)|(?:chỉ\s+)?(?:nhận|bán)\s+đặt(?:\s+hàng)?\s+trước|đặt(?:\s+hàng)?\s+trước|order\s+trước|(?:chỉ\s+)?nhận\s+order|theo\s+order|pre[\s-]?orders?(?:\s+only)?|order[\s-]only|back[\s-]?orders?|made[\s-]to[\s-]order)(?![\p{L}\p{N}])/giu, "");
  if (hadMarker || orderOnly) {
    // Do not remove unrelated numbers, sizes, prices, or download terms.
    const etaLead = /(?:dự\s+kiến(?:\s+(?:giao(?:\s+hàng)?|nhận(?:\s+hàng)?|về(?:\s+hàng)?))?|(?:thời\s+gian|thời\s+hạn|tiến\s+độ)\s+(?:giao(?:\s+hàng)?|nhận(?:\s+hàng)?|về(?:\s+hàng)?)|giao(?:\s+hàng)?|hàng\s+về|nhận\s+hàng|estimated(?:\s+(?:delivery|arrival|shipping))?(?:\s+(?:time|for|is|within|in))?|(?:delivery|arrival|shipping)(?:\s+time)?|lead\s+time|ships?|arrives?)/.source;
    text = text
      .replace(new RegExp(etaLead+/[\s:–—-]*(?:(?:dự\s+kiến|trong|khoảng|sau|tầm|estimated|approximately|within|in|is|takes?|for)\s+){0,4}/.source+duration+/(?:\s+(?:làm\s+việc|after\s+confirmation))?/.source, "giu"), "")
      .replace(/(?:không\s+phải\s+hàng\s+có\s+sẵn|not\s+in\s+stock|not\s+ready\s+stock)(?=[.!?;,\n]|$)/giu, "");
  }
  // Clean sentence fragments left by omitted status clauses; retain paragraph breaks.
  if (text === value) return value;
  const originalLines = value.split("\n");
  const cleanLine = (line: string) => line
    .replace(/\s*\(\s*\)/gu, "")
    .replace(/\s*[·–—,:;-]\s*[.!?]\s*$/u, "")
    .replace(/^\s*[.!?,;:·–—()-]+\s*$/u, "")
    .replace(/^\s*[•·–—,:;.!?()-]+\s*/u, "")
    .replace(/([.!?])\s*[.,;:·–—-]+\s*(?=\s|$)/gu, "$1 ")
    .replace(/\s*([,;:·–—-])\s*([,.!?;:·–—-])(?=\s|$)/gu, "$2 ")
    .replace(/\s+[,.!?]/gu, m=>m.trim())
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\s*[·–—,:;-]\s*$/u, "")
    .replace(/\s*[·–—,:;-]\s*[.!?]\s*$/u, "")
    .trim();
  return text.split("\n").map((line,index)=>line===originalLines[index]?line:cleanLine(line)).join("\n").replace(/\n{3,}/g,"\n\n").trim().replace(/^[\s.!?,;:·–—()-]+$/u,"");
}
export function publicRetailProductCopy<T extends PublicRetailText>(product: T): T {
  if (product.type !== "physical" || product.categorySlug === "si") return product;
  const result = {...product} as T;
  for (const key of ["name","nameEn","description","descriptionEn","specs","specsEn"] as const) {
    const source = product[key];
    if (typeof source === "string") {
      let cleaned = stripRetailOrderCopy(source, Boolean(product.orderOnly));
      if (!cleaned && (key === "name" || key === "nameEn")) cleaned = key === "name" ? "Sản phẩm" : "Product";
      (result as PublicRetailText)[key] = cleaned.replace(/^\s*[.!?,;:·–—-]+\s*$/u,"");
    }
  }
  return result;
}
export function retailBuyLabel(orderOnly: boolean, lang: Language, wholesale = false) {
  return orderOnly && wholesale ? (lang === "vi" ? "Đặt trước" : "Pre-order") : (lang === "vi" ? "Mua ngay" : "Buy now");
}
export function retailAvailabilityLabel(orderOnly: boolean, lang: Language, wholesale = false) {
  return orderOnly ? (wholesale ? (lang === "vi" ? "Đặt trước" : "Pre-order") : undefined) :
    (lang === "vi" ? "Có sẵn" : "Available");
}
/** Omit the availability claim for retail order-only products in public search metadata. */
export function retailSearchAvailability(orderOnly?: boolean, wholesale = false) {
  return orderOnly ? (wholesale ? "https://schema.org/PreOrder" : undefined) : "https://schema.org/InStock";
}
/** Keep the option value and SKU intact; only neutralize its customer-facing label. */
export function retailChoiceLabel(value: string, lang: Language) {
  const cleaned = stripRetailOrderCopy(value);
  return cleaned || (lang === "vi" ? "Đặt hàng" : "Order");
}
