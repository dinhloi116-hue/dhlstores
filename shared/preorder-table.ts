import { sizeKey, sizeWords, type SizeChart } from "./size-charts";
import { validProductSku } from "./catalog-sku";

// Accept only the photo sources handled by the shop's storage and Drive copier.
export function catalogPhoto(value: string) {
  if (/^\/storage\/[\w/-]+\.(?:jpg|jpeg|png|webp)$/i.test(value)) return value;
  const match = /^(?:https:\/\/drive\.google\.com\/file\/d\/|https:\/\/lh3\.googleusercontent\.com\/d\/)([\w-]{10,120})(?:\/view(?:\?[^\s]*)?|=w\d+)?$/.exec(value);
  if (!match) throw new Error("Cần link ảnh Drive được chia sẻ hoặc ảnh đã lưu trong kho web.");
  return "https://lh3.googleusercontent.com/d/" + match[1] + "=w1600";
}

export function preorderTable(raw: string, chart: SizeChart, allowPrint = true) {
  const lines = raw.trim().split(/\r?\n/);
  if (lines.length > 300 || !raw.trim()) throw new Error("Dán từ 1 đến 300 dòng SKU.");
  const used = new Set<string>();
  const choices = new Set<string>();
  const models = new Map<string, { label:string; image:string }>();
  const variants = lines.map((line, index) => {
    const fields = line.split("\t").map(value => value.trim());
    const [code, model, label, photo] = fields;
    const sku = code.toUpperCase();
    const error = "Dòng " + (index+1) + " · ";
    if (fields.length !== 4 || !validProductSku(sku) || !sizeWords(model) || model.length > 64 || /[;:]/.test(model))
      throw new Error(error + "Kiểm tra SKU, mẫu, size và ảnh.");
    const size = sizeKey(label);
    if (!size || !chart.rows.some(row => sizeKey(row[0]) === size)) throw new Error(error + "Size không có trong bảng đã chọn.");
    const key = sizeWords(model);
    const choice = key + ":" + sizeKey(size);
    if (used.has(sku) || choices.has(choice)) throw new Error(error + "Trùng SKU hoặc mẫu và size.");
    used.add(sku);
    choices.add(choice);
    const image = catalogPhoto(photo);
    const previous = models.get(key);
    if (previous && (previous.label !== model || previous.image !== image))
      throw new Error(error + "Tên hoặc ảnh của cùng một mẫu không khớp.");
    models.set(key, { label:model, image });
    return { sku, size, image, stock:0, priceAdjustment:"0",
      attributes:["Mẫu: " + model, allowPrint && "Kiểu in: Không in", "Size: " + size].filter(Boolean).join("\n") };
  });
  if (models.size > 50) throw new Error("Tối đa 50 mẫu mỗi sản phẩm.");
  return { variants, models:models.size };
}
