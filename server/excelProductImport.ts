import * as XLSX from "xlsx";

export type ImportedVariant = {
  sku: string;
  price: number;
  image: string;
  stock: number;
  costPrice: number;
  weightGrams?: number;
  attributes: Array<{ name: string; value: string }>;
};
export type ImportedWholesaleTier = { minQuantity: number; unitPrice: number };
export type ImportedProduct = {
  sourceKey: string;
  slug: string;
  name: string;
  nameEn?: string;
  description: string;
  descriptionEn?: string;
  image: string;
  gallery: string[];
  tags: string;
  specs: string;
  specsEn?: string;
  supplierUrl?: string;
  price: number;
  stock: number;
  costPrice: number;
  weightGrams?: number;
  variants: ImportedVariant[];
  wholesaleTiers: ImportedWholesaleTier[];
  /** Explicit staging flag; defaults to active for older Excel formats. */
  isActive?: boolean;
};

const headers = { alias: "Đường dẫn/Alias", name: "Tên sản phẩm*", sku: "Mã SKU", image: "Ảnh đại diện", variantImage: "Ảnh phiên bản", description: "Mô tả sản phẩm", tags: "Tags", price: "Giá" };
function text(value: unknown) { return String(value ?? "").trim(); }
export function normalizeImageUrl(value: unknown) {
  const raw = text(value);
  if (!raw || /^generated:/i.test(raw) || /drive\.google\.com\/drive\/folders\//i.test(raw)) return "";
  const fileMatch = raw.match(/drive\.google\.com\/file\/d\/([^/]+)/i);
  const queryMatch = raw.match(/[?&]id=([^&]+)/i);
  const fileId = fileMatch?.[1] || queryMatch?.[1];
  if (fileId) return `https://lh3.googleusercontent.com/d/${encodeURIComponent(fileId)}=w1200`;
  return raw;
}
function amount(value: unknown) {
  if (typeof value === "number") return Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
  const parsed = Number(text(value).replace(/[^\d,-]/g, "").replace(/,/g, ""));
  return Number.isFinite(parsed) ? Math.max(0, Math.round(parsed)) : 0;
}
function slugify(value: string) { return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 220) || `san-pham-${Date.now()}`; }
function cleanDescription(value: unknown) { return text(value).replace(/<\/?pre>/gi, "").replace(/<br\s*\/?\s*>/gi, "\n").replace(/<[^>]+>/g, "").trim(); }
function sheetDescription(workbook: XLSX.WorkBook, sheetName: string) {
  return cleanDescription(sheetRows(workbook, sheetName).map(row => row.map(text).join(" ")).filter(Boolean).join("\n"));
}
function firstDescriptionLine(value: string) { return value.split(/\r?\n/).map(line => line.replace(/^#+\s*/, "").trim()).find(Boolean) || ""; }
function rowImageValues(row: Record<string, unknown>) {
  const imageColumns = Object.keys(row)
    .filter(key => /^(?:Ảnh|Hình ảnh)\s*(?:đại diện|bìa|\d+)$/i.test(key.trim()))
    .sort((a, b) => Number(a.match(/\d+/)?.[0] || 0) - Number(b.match(/\d+/)?.[0] || 0));
  return [row[headers.image], ...imageColumns.map(key => row[key])]
    .map(normalizeImageUrl)
    .filter(Boolean);
}

function optionPairs(row: Record<string, unknown>, inheritedNames: Map<number, string>) {
  const options: Array<{ name: string; value: string }> = [];
  for (const index of [1, 2, 3]) {
    const declaredName = text(row[`Thuộc tính ${index}`]);
    if (declaredName) inheritedNames.set(index, declaredName);
    const rawName = declaredName || inheritedNames.get(index) || "";
    const name = /^kíchcỡ$/i.test(rawName.trim()) ? "Kích cỡ" : rawName;
    const value = text(row[`Giá trị thuộc tính ${index}`]);
    if (name && value) options.push({ name, value });
  }
  return options;
}
function sheetRows(workbook: XLSX.WorkBook, name: string) { const sheet = workbook.Sheets[name]; return sheet ? XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: "", raw: true }) : []; }
function labelledValues(workbook: XLSX.WorkBook, sheetName: string) {
  const values = new Map<string, string>();
  for (const row of sheetRows(workbook, sheetName)) { const label = text(row[0]); if (label && row.length > 1) values.set(label, text(row[1])); }
  return values;
}
function findCellByLabel(workbook: XLSX.WorkBook, sheetName: string, label: string) {
  for (const row of sheetRows(workbook, sheetName)) {
    for (let index = 0; index < row.length - 1; index += 1) if (text(row[index]) === label) return text(row[index + 1]);
  }
  return "";
}

function parseCommonWorkbook(workbook: XLSX.WorkBook) {
  const profileSheet = workbook.SheetNames.find(name => /^01[_ ]/i.test(name) || name.toLowerCase().includes("ho so san pham"));
  if (!profileSheet) return undefined;
  const profile = labelledValues(workbook, profileSheet);
  const name = profile.get("Tên sản phẩm") || "";
  if (!name) return { sheetName: profileSheet, rowCount: 0, products: [], errors: [{ row: 1, message: "Mẫu chung thiếu Tên sản phẩm ở tab 01_Ho so san pham" }] };
  const contentSheet = workbook.SheetNames.find(item => /^04[_ ]/i.test(item) || item.toLowerCase().includes("noi dung san pham")) || "";
  const specSheet = workbook.SheetNames.find(item => /^02[_ ]/i.test(item) || item.toLowerCase().includes("cau tao thong so")) || "";
  const pricingSheet = workbook.SheetNames.find(item => /^03[_ ]/i.test(item) || item.toLowerCase().includes("phan loai va gia")) || "";
  const linksSheet = workbook.SheetNames.find(item => /^09[_ ]/i.test(item) || item.toLowerCase().includes("link anh")) || "";
  const description = cleanDescription(findCellByLabel(workbook, contentSheet, "Mô tả"));
  const tags = findCellByLabel(workbook, contentSheet, "Từ khóa chính");
  const price = amount(findCellByLabel(workbook, pricingSheet, "Thực thu sau phí")) || amount(profile.get("Giá bán Shopee (đ)"));
  const stock = amount(profile.get("Tồn kho"));
  const costPrice = amount(profile.get("Giá vốn / sản phẩm (đ)"));
  const weightGrams = amount(profile.get("Cân nặng đóng gói (g)"));
  const cover = normalizeImageUrl(profile.get("Ảnh bìa / AVT"));
  const supplierUrl = profile.get("Link sản phẩm gốc (1688)") || findCellByLabel(workbook, contentSheet, "Link sản phẩm 1688");
  const specs = (specSheet ? sheetRows(workbook, specSheet).slice(3, 30) : []).filter(row => text(row[0]) && text(row[1]) && !text(row[0]).includes("THÔNG SỐ KỸ THUẬT")).map(row => `${text(row[0])}: ${text(row[1])}`).join("\n");
  const attributes = [["Loại", profile.get("Loại")], ["Hoàn thiện", profile.get("Hoàn thiện bề mặt")], ["Đặc tính", profile.get("Đặc tính")]].filter(([, value]) => value).map(([name, value]) => ({ name: name as string, value: value as string }));
  const profileRows = sheetRows(workbook, profileSheet);
  const wholesaleTiers = [31, 32, 33, 34, 35].map(rowNumber => { const row = profileRows[rowNumber - 1] || []; const match = text(row[0]).match(/(\d+)/); return { minQuantity: match ? Number(match[1]) : 0, unitPrice: amount(row[1]) }; }).filter(tier => tier.minQuantity > 0 && tier.unitPrice > 0);
  const imageLinks = linksSheet
    ? sheetRows(workbook, linksSheet)
      .filter(row => /^(?:ảnh|hình ảnh)\s*(?:bìa|đại diện|\d+)?$/i.test(text(row[0])))
      .map(row => normalizeImageUrl(row[2] || row.find(value => /https?:\/\//i.test(text(value)))))
      .filter(Boolean)
    : [];
  const gallery = Array.from(new Set([cover, ...imageLinks].filter(Boolean)));
  const image = gallery[0] || "generated:catalog-cover";
  const slug = slugify(name);
  const sku = profile.get("SKU sản phẩm dự kiến") || "";
  const variant: ImportedVariant = { sku, price, image, stock, costPrice, weightGrams, attributes };
  return { sheetName: profileSheet, rowCount: Math.max(...workbook.SheetNames.map(sheet => sheetRows(workbook, sheet).length)), products: [{ sourceKey: slug, slug, name, nameEn: undefined, description, descriptionEn: undefined, image, gallery, tags, specs, specsEn: undefined, supplierUrl: supplierUrl || undefined, price, stock, costPrice, weightGrams, variants: [variant], wholesaleTiers }], errors: [] };
}

export function parseExcelProducts(buffer: Buffer) {
  const workbook = XLSX.read(buffer, { type: "buffer", cellDates: false });
  const common = parseCommonWorkbook(workbook);
  if (common) return common;
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) throw new Error("File Excel không có sheet dữ liệu");
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(workbook.Sheets[firstSheetName], { defval: "" });
  if (!rows.length) throw new Error("File Excel không có dòng sản phẩm");
  if (rows.length > 1_000) throw new Error("Mỗi lần chỉ được nhập tối đa 1.000 dòng Excel");
  if (!Object.prototype.hasOwnProperty.call(rows[0], headers.name)) throw new Error("Không tìm thấy cột Tên sản phẩm* trong file Excel");
  const viSheet = workbook.SheetNames.find(name => /^vie?$/i.test(name));
  const enSheet = workbook.SheetNames.find(name => /^en(?:g)?$/i.test(name));
  const descriptionVi = viSheet ? sheetDescription(workbook, viSheet) : "";
  const descriptionEn = enSheet ? sheetDescription(workbook, enSheet) : "";
  const nameEn = firstDescriptionLine(descriptionEn);
  const bySourceKey = new Map<string, ImportedProduct>(); const optionNamesByProduct = new Map<string, Map<number, string>>(); const errors: Array<{ row: number; message: string }> = []; let activeKey = "";
  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index]; const name = text(row[headers.name]); const alias = text(row[headers.alias]); const sourceKey = alias || (name ? slugify(name) : activeKey);
    if (!sourceKey) { errors.push({ row: index + 2, message: "Thiếu Đường dẫn/Alias hoặc Tên sản phẩm" }); continue; }
    activeKey = sourceKey; const price = amount(row[headers.price]); let product = bySourceKey.get(sourceKey);
    if (!product) {
      if (!name) { errors.push({ row: index + 2, message: "Dòng mở đầu một sản phẩm cần có Tên sản phẩm*" }); continue; }
      const gallery = Array.from(new Set(rowImageValues(row)));
      const wholesaleTiers = ([
        ["Sỉ 2-9", 2], ["Sỉ 10-24", 10], ["Sỉ 25-49", 25], ["Sỉ 50+", 50],
      ] as const).map(([column, minQuantity]) => ({
        minQuantity,
        unitPrice: amount(row[column]),
      })).filter(tier => tier.unitPrice > 0);
      const isDraft = /nháp|chờ duyệt|draft/i.test(text(row["Trạng thái"]));
      product = { sourceKey, slug: slugify(alias || name), name, nameEn: nameEn || undefined, description: descriptionVi || cleanDescription(row[headers.description]), descriptionEn: descriptionEn || undefined, image: gallery[0] || normalizeImageUrl(row[headers.variantImage]) || "generated:catalog-cover", gallery, tags: text(row[headers.tags]), specs: text(row["Thuộc tính 1"]) === "Mẫu" ? "Phân loại: Mẫu\nVui lòng chọn đúng mẫu patch trong 18 phân loại." : "Kiểu: Không in, Có in\nKích cỡ: S, M, L, XL, XXL", specsEn: text(row["Thuộc tính 1"]) === "Mẫu" ? "Option: Patch design" : "Style: No printing, With printing\nSize: S, M, L, XL, XXL", price, stock: amount(row["Tồn kho"]), costPrice: amount(row["Giá vốn"]), supplierUrl: text(row["Link nhà cung cấp"]) || undefined, variants: [], wholesaleTiers, isActive: !isDraft };
      bySourceKey.set(sourceKey, product); optionNamesByProduct.set(sourceKey, new Map());
    }
    const extraImages = rowImageValues(row);
    product.gallery = Array.from(new Set([...product.gallery, ...extraImages]));
    const attributes = optionPairs(row, optionNamesByProduct.get(sourceKey) || new Map()); const sku = text(row[headers.sku]);
    if (attributes.length || sku) product.variants.push({ sku, price, image: normalizeImageUrl(row[headers.variantImage]) || product.image, stock: amount(row["Tồn kho"]), costPrice: amount(row["Giá vốn"]), attributes });
  }
  const products = Array.from(bySourceKey.values()).map(product => ({ ...product, variants: [...product.variants].sort(compareImportedVariants) }));
  if (!products.length && !errors.length) throw new Error("Không tìm thấy sản phẩm hợp lệ trong file Excel");
  if (products.length > 100) throw new Error("Mỗi lần chỉ được nhập tối đa 100 sản phẩm");
  return { sheetName: firstSheetName, rowCount: rows.length, products, errors };
}

export function toOptionGroups(product: ImportedProduct) {
  const groups = new Map<string, string[]>();
  for (const variant of product.variants) for (const attribute of variant.attributes) {
    const name = /^kíchcỡ$/i.test(attribute.name.trim()) ? "Kích cỡ" : attribute.name;
    groups.set(name, Array.from(new Set([...(groups.get(name) || []), attribute.value])));
  }
  return Array.from(groups.entries()).sort(([a], [b]) => (a === "Kiểu" ? -1 : b === "Kiểu" ? 1 : a === "Kích cỡ" ? -1 : b === "Kích cỡ" ? 1 : 0)).map(([name, values]) => ({ name, values: values.sort((a, b) => orderedOptionValue(name, a) - orderedOptionValue(name, b) || a.localeCompare(b, "vi")) }));
}

function orderedOptionValue(name: string, value: string) {
  const normalized = value.trim().toLocaleLowerCase("vi");
  if (/kiểu|style/i.test(name)) return normalized.includes("không") || normalized.includes("no") ? 0 : normalized.includes("có") || normalized.includes("with") ? 1 : 50;
  if (/size|kích\s*cỡ|kíchcỡ|kích thước/i.test(name)) return ["s", "m", "l", "xl", "xxl"].indexOf(normalized) + 1 || 50;
  return 50;
}
function compareImportedVariants(a: ImportedVariant, b: ImportedVariant) {
  for (const [name, matcher] of [["Kiểu", /kiểu|style/i], ["Kích cỡ", /size|kích\s*cỡ|kíchcỡ|kích thước/i]] as const) {
    const av = a.attributes.find(attribute => matcher.test(attribute.name))?.value || "";
    const bv = b.attributes.find(attribute => matcher.test(attribute.name))?.value || "";
    const order = orderedOptionValue(name, av) - orderedOptionValue(name, bv);
    if (order) return order;
  }
  return a.sku.localeCompare(b.sku, "vi");
}
