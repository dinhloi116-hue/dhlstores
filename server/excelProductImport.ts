import { normalizeProductSku, normalizeCatalogGallery } from "../shared/catalog-sku";
import * as XLSX from "xlsx";

export type ImportedVariant = {
  sourceRow?: number;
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
  chartHint?: string;
  sizeChartId?: string;
  sourceRow?: number;
  skuRow?: number;
  sourceKey: string;
  slug: string;
  productSku?: string;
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
};

const headers = { alias: "Đường dẫn/Alias", name: "Tên sản phẩm*", sku: "Mã SKU", image: "Ảnh đại diện", variantImage: "Ảnh phiên bản", description: "Mô tả sản phẩm", tags: "Tags", price: "Giá" };
// Never infer a product code from a warehouse variant column.
const parentHeaders = ["Mã SKU sản phẩm", "SKU sản phẩm", "Product SKU"];
const variantHeaders = ["Mã SKU biến thể", "SKU biến thể", "SKU kho", "Variant SKU", headers.sku];
function skuFrom(row: Record<string, unknown>, names: string[], parent: boolean, line: number,
  errors: Array<{row: number; message: string}>) {
  const values = Object.entries(row)
    .filter(([key]) => names.some(name => name.toLowerCase() === key.trim().toLowerCase()))
    .map(([, value]) => parent ? normalizeProductSku(text(value)) : text(value)).filter(Boolean);
  if (new Set(values).size > 1)
    errors.push({row: line, message: parent ? "Các cột SKU sản phẩm không khớp." : "Các cột SKU biến thể không khớp."});
  return values[0] || "";
}

export function importBasePrice(product: ImportedProduct) {
  return product.variants.length
    ? Math.min(...product.variants.map(variant => variant.price || product.price))
    : product.price;
}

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
  const errors: Array<{row:number; message:string}> = [];
  const fieldRow = (names: string[]) => profileRows.findIndex(row =>
    names.some(name => name.toLowerCase() === text(row[0]).toLowerCase()) && text(row[1])) + 1 || 1;
  const skuRow = fieldRow(parentHeaders);
  const sourceRow = fieldRow(["Tên sản phẩm"]);
  const record = Object.fromEntries(profile);
  const productSku = skuFrom(record, parentHeaders, true, skuRow, errors) || undefined;
  // Older multi-sheet templates used this field for the physical stock SKU.
  const variantRow = fieldRow([...variantHeaders, "SKU sản phẩm dự kiến"]);
  const sku = skuFrom(record, variantHeaders, false, variantRow, errors) || profile.get("SKU sản phẩm dự kiến") || "";
  const variant: ImportedVariant = { sourceRow: variantRow, sku, price, image, stock, costPrice, weightGrams, attributes };
  return { sheetName: profileSheet, rowCount: Math.max(...workbook.SheetNames.map(sheet => sheetRows(workbook, sheet).length)), products: [{ sourceKey: slug, slug, sourceRow, skuRow, productSku, name, nameEn: undefined, description, descriptionEn: undefined, image, gallery, tags, specs, specsEn: undefined, supplierUrl: supplierUrl || undefined, price, stock, costPrice, weightGrams, variants: [variant], wholesaleTiers }], errors };
}

export function parseExcelProducts(buffer: Buffer): {sheetName:string;rowCount:number;products:ImportedProduct[];errors:{row:number;message:string}[]} {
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
    const row = rows[index];
    const line = Number(row.__rowNum__ ?? index + 1) + 1;
    const productSku = skuFrom(row, parentHeaders, true, line, errors);
    const name = text(row[headers.name]); const alias = text(row[headers.alias]); const sourceKey = alias || (name ? slugify(name) : activeKey);
    if (!sourceKey) { errors.push({ row: line, message: "Thiếu Đường dẫn/Alias hoặc Tên sản phẩm" }); continue; }
    activeKey = sourceKey; const price = amount(row[headers.price]); let product = bySourceKey.get(sourceKey);
    if (!product) {
      if (!name) { errors.push({ row: line, message: "Dòng mở đầu một sản phẩm cần có Tên sản phẩm*" }); continue; }
      const gallery = Array.from(new Set(rowImageValues(row)));
      product = { sourceKey, slug: slugify(alias || name), sourceRow: line, name, nameEn: nameEn || undefined, description: descriptionVi || cleanDescription(row[headers.description]), descriptionEn: descriptionEn || undefined, image: gallery[0] || normalizeImageUrl(row[headers.variantImage]) || "generated:catalog-cover", gallery, tags: text(row[headers.tags]), specs: text(row["Thông số"]), specsEn: text(row["Thông số EN"]) || undefined, price, stock: 0, costPrice: 0, variants: [], wholesaleTiers: [] };
      bySourceKey.set(sourceKey, product); optionNamesByProduct.set(sourceKey, new Map());
    }
    const hint = text(row["Bảng size"] || row["Size chart"]);
    if (hint && product.chartHint && hint.toLowerCase()!==product.chartHint.toLowerCase())
      errors.push({row:line,message:product.name+" có hai bảng size khác nhau."});
    else if (hint) product.chartHint=hint;
    if (productSku) {
      if (product.productSku && product.productSku !== productSku) {
        errors.push({row: line, message: `${product.name}: SKU sản phẩm ${productSku} khác mã ${product.productSku} ở dòng ${product.skuRow}.`});
      } else if (!product.productSku) {
        product.productSku = productSku;
        product.skuRow = line;
      }
    }
    const extraImages = rowImageValues(row);
    product.gallery = Array.from(new Set([...product.gallery, ...extraImages]));
    const attributes = optionPairs(row, optionNamesByProduct.get(sourceKey) || new Map()); const sku = skuFrom(row, variantHeaders, false, line, errors);
    if (attributes.length || sku) product.variants.push({ sourceRow: line, sku, price, image: normalizeImageUrl(row[headers.variantImage]) || product.image, stock: 0, costPrice: 0, attributes });
  }
  const products = Array.from(bySourceKey.values()).map(product => {
    product.variants.sort(compareImportedVariants);
    const cover = product.image === "generated:catalog-cover"
      ? product.gallery[0] || product.variants.find(v => v.image && v.image !== "generated:catalog-cover")?.image
      : product.image;
    if (cover) {
      product.image = cover;
      product.gallery = normalizeCatalogGallery(cover, product.gallery);
      for (const variant of product.variants) if (variant.image === "generated:catalog-cover") variant.image = cover;
    }
    if (!product.specs) product.specs = toOptionGroups(product)
      .map(group => `${group.name}: ${group.values.join(", ")}`).join("\n");
    return product;
  });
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
  const priority = (name: string) => /^(mẫu|design|màu sắc)$/i.test(name) ? 0 :
    /^(kiểu|kiểu in|print style|style)$/i.test(name) ? 1 : /^(kích cỡ|kích thước|size)$/i.test(name) ? 2 : 3;
  return Array.from(groups.entries()).sort(([a], [b]) => priority(a) - priority(b)).map(([name, values]) => ({ name, values: values.sort((a, b) => orderedOptionValue(name, a) - orderedOptionValue(name, b) || a.localeCompare(b, "vi")) }));
}

function orderedOptionValue(name: string, value: string) {
  const normalized = value.trim().toLocaleLowerCase("vi");
  if (/kiểu|style/i.test(name)) return normalized.includes("không") || normalized.includes("no") ? 0 : normalized.includes("có") || normalized.includes("with") ? 1 : 50;
  if (/size|kích\s*cỡ|kíchcỡ|kích thước/i.test(name)) return ["xxs","xs","s","m","l","xl","xxl","3xl","4xl","5xl"].indexOf(normalized.replace("2xl","xxl").replace("xxxl","3xl")) + 1 || 50;
  return 50;
}
function compareImportedVariants(a: ImportedVariant, b: ImportedVariant) {
  const design = (v: ImportedVariant) => v.attributes.find(x=>/^(mẫu|design)$/i.test(x.name))?.value || "";
  const byDesign = design(a).localeCompare(design(b), "vi", {numeric:true});
  if (byDesign) return byDesign;
  for (const [name, matcher] of [["Kiểu", /kiểu|style/i], ["Kích cỡ", /size|kích\s*cỡ|kíchcỡ|kích thước/i]] as const) {
    const av = a.attributes.find(attribute => matcher.test(attribute.name))?.value || "";
    const bv = b.attributes.find(attribute => matcher.test(attribute.name))?.value || "";
    const order = orderedOptionValue(name, av) - orderedOptionValue(name, bv);
    if (order) return order;
  }
  return a.sku.localeCompare(b.sku, "vi");
}