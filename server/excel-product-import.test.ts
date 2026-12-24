import * as XLSX from "xlsx";
import { describe, expect, it } from "vitest";
import { normalizeImageUrl, parseExcelProducts, toOptionGroups } from "./excelProductImport";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function makeWorkbook() {
  const rows = [
    { "Đường dẫn/Alias": "ao-do-xanh", "Tên sản phẩm*": "Áo câu lạc bộ", "Thuộc tính 1": "Màu sắc", "Giá trị thuộc tính 1": "Đỏ", "Thuộc tính 2": "Kích thước", "Giá trị thuộc tính 2": "M", "Mã SKU": "AO-DO-M", "Ảnh đại diện": "https://example.com/ao.jpg", "Ảnh 1": "https://example.com/ao-detail.jpg", "Hình ảnh 2": "https://example.com/ao-back.jpg", "Giá": "69,000", "Mô tả sản phẩm": "<pre>Áo mẫu</pre>" },
    { "Đường dẫn/Alias": "ao-do-xanh", "Tên sản phẩm*": "", "Thuộc tính 1": "Màu sắc", "Giá trị thuộc tính 1": "Xanh", "Thuộc tính 2": "Kích thước", "Giá trị thuộc tính 2": "L", "Mã SKU": "AO-XANH-L", "Ảnh phiên bản": "https://example.com/ao-xanh.jpg", "Giá": "79,000" },
  ];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(rows), "Sản phẩm");
  return XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
}

function makeCommonWorkbook() {
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([
    ["HỒ SƠ SẢN PHẨM"], ["Trường", "Giá trị / lựa chọn"],
    ["Tên sản phẩm", "Nameset Messi 10"], ["Loại", "B"], ["Đặc tính", "Chống nhiễm màu"], ["Hoàn thiện bề mặt", "Mạ đồng bóng"],
    ["SKU sản phẩm dự kiến", "DHL-MESSI"], ["Giá vốn / sản phẩm (đ)", 14350], ["Giá bán Shopee (đ)", 79000], ["Tồn kho", 10], ["Cân nặng đóng gói (g)", 100],
    ["Link sản phẩm gốc (1688)", "https://1688.example/item"], ["Ảnh bìa / AVT", ""],
    ...Array.from({ length: 16 }, () => [] as string[]),
    ["Mốc số lượng", "Giá / cái"], ["1–9 cái", 49000], ["10–19 cái", 42000], ["20–29 cái", 36000], ["30–49 cái", 32000], ["Từ 50 cái", 27000],
  ]), "01_Ho so san pham");
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([["PHÂN TÍCH"], ["Ghi chú"], ["Nhóm", "Chi tiết"], ["Bề mặt", "Ánh kim"], ["Nhiệt độ ép", "160 độ"]]), "02_Cau tao thong so");
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([[], [], [], [], [], [], [], ["KẾT QUẢ", "", "", "", "", "", "Thực thu sau phí", 49142]]), "03_Phan loai va gia");
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([["Kênh", "Mục", "Nội dung"], ["BigSeller", "Mô tả", "Mô tả nameset"], ["Shopee", "Từ khóa chính", "Messi, nameset"]]), "04_Noi dung san pham");
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([["Loại ảnh", "Tên file", "Link Google Drive"], ["Ảnh bìa", "avt.png", "https://drive.example/cover"], ["Ảnh 1", "1.png", "https://drive.example/detail"], ["Ảnh 2", "2.png", "https://drive.example/detail-2"]]), "09_Link anh");
  return XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
}

function makeBilingualHdWorkbook() {
  const rows = [
    { "Đường dẫn/Alias": "ao-viet-nam-hd", "Tên sản phẩm*": "Bộ Áo Bóng Đá Việt Nam 2026", "Thuộc tính 1": "Kiểu", "Giá trị thuộc tính 1": "Có in ( nhắn shop)", "Thuộc tính 2": "Kích cỡ", "Giá trị thuộc tính 2": "XL", "Mã SKU": "VN-IN-XL", "Ảnh đại diện": "https://example.com/cover.jpg", "Ảnh phiên bản": "https://example.com/in-xl.jpg", "Giá": 149000 },
    { "Đường dẫn/Alias": "ao-viet-nam-hd", "Thuộc tính 1": "Kiểu", "Giá trị thuộc tính 1": "Không in", "Thuộc tính 2": "Kích cỡ", "Giá trị thuộc tính 2": "S", "Mã SKU": "VN-PLAIN-S", "Ảnh phiên bản": "https://example.com/plain-s.jpg", "Giá": 119000 },
    { "Đường dẫn/Alias": "ao-viet-nam-hd", "Thuộc tính 1": "Kiểu", "Giá trị thuộc tính 1": "Có in ( nhắn shop)", "Thuộc tính 2": "Kích cỡ", "Giá trị thuộc tính 2": "M", "Mã SKU": "VN-IN-M", "Giá": 149000 },
    { "Đường dẫn/Alias": "ao-viet-nam-hd", "Thuộc tính 1": "Kiểu", "Giá trị thuộc tính 1": "Không in", "Thuộc tính 2": "Kích cỡ", "Giá trị thuộc tính 2": "XXL", "Mã SKU": "VN-PLAIN-XXL", "Giá": 119000 },
  ];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(rows), "Sheet0");
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([["## BỘ ÁO BÓNG ĐÁ VIỆT NAM 2026"], ["Mô tả tiếng Việt"]]), "VIE");
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([["## VIETNAM 2026 FOOTBALL KIT"], ["English description"]]), "EN");
  return XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
}

function adminContext(): TrpcContext {
  return {
    user: { id: 880001, openId: "excel-admin", name: "Excel admin", email: "excel@example.com", loginMethod: "local", role: "owner", status: "active", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as TrpcContext["res"],
  };
}

describe("excel product import", () => {
  it("normalizes Google Drive file links into browser-loadable image URLs", () => {
    expect(normalizeImageUrl("https://drive.google.com/file/d/1cqOtdBq8uAUttY0navqjB_dPcC2UX4bC/view?usp=drivesdk")).toBe("https://lh3.googleusercontent.com/d/1cqOtdBq8uAUttY0navqjB_dPcC2UX4bC=w1200");
    expect(normalizeImageUrl("https://drive.google.com/open?id=abc123")).toBe("https://lh3.googleusercontent.com/d/abc123=w1200");
    expect(normalizeImageUrl("https://drive.google.com/drive/folders/folder123")).toBe("");
    expect(normalizeImageUrl("generated:catalog-cover")).toBe("");
    expect(normalizeImageUrl("https://cdn.example.com/product.png")).toBe("https://cdn.example.com/product.png");
  });

  it("groups Bizweb-style rows into one product with variants", () => {
    const parsed = parseExcelProducts(makeWorkbook());
    expect(parsed).toMatchObject({ sheetName: "Sản phẩm", rowCount: 2 });
    expect(parsed.products).toHaveLength(1);
    expect(parsed.products[0]).toMatchObject({ name: "Áo câu lạc bộ", slug: "ao-do-xanh", price: 69000 });
    expect(parsed.products[0].gallery).toEqual(["https://example.com/ao.jpg", "https://example.com/ao-detail.jpg", "https://example.com/ao-back.jpg"]);
    expect(parsed.products[0].variants).toEqual(expect.arrayContaining([expect.objectContaining({ sku: "AO-DO-M", attributes: expect.arrayContaining([expect.objectContaining({ name: "Màu sắc", value: "Đỏ" })]) })]));
    expect(parsed.products[0].variants.find(variant => variant.sku === "AO-XANH-L")?.image).toBe("https://example.com/ao-xanh.jpg");
  });

  it("normalizes the HD football template's compact size label into a storefront-friendly option", () => {
    expect(toOptionGroups({ variants: [{ sku: "HD-L", price: 119000, image: "https://example.com/kit.jpg", stock: 0, costPrice: 0, attributes: [{ name: "Kíchcỡ", value: "L" }] }] } as Parameters<typeof toOptionGroups>[0])).toEqual([{ name: "Kích cỡ", values: ["L"] }]);
  });

  it("reads VIE/EN sheets and orders football kit variants by style then size", () => {
    const parsed = parseExcelProducts(makeBilingualHdWorkbook());
    const product = parsed.products[0];
    expect(product.nameEn).toBe("VIETNAM 2026 FOOTBALL KIT");
    expect(product.description).toContain("BỘ ÁO BÓNG ĐÁ");
    expect(product.descriptionEn).toContain("VIETNAM 2026 FOOTBALL KIT");
    expect(toOptionGroups(product)).toEqual([{ name: "Kiểu", values: ["Không in", "Có in ( nhắn shop)"] }, { name: "Kích cỡ", values: ["S", "M", "XL", "XXL"] }]);
    expect(product.variants.map(variant => variant.sku)).toEqual(["VN-PLAIN-S", "VN-PLAIN-XXL", "VN-IN-M", "VN-IN-XL"]);
  });

  it("reports the source row when an Excel product starts without a name", () => {
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet([{ "Đường dẫn/Alias": "san-pham-loi", "Tên sản phẩm*": "", "Giá": "10,000" }]), "Sản phẩm");
    const parsed = parseExcelProducts(XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }));
    expect(parsed.errors).toEqual(expect.arrayContaining([expect.objectContaining({ row: 2, message: expect.stringContaining("Tên sản phẩm") })]));
  });

  it("reads the shared multi-tab product template with stock, cost, source, specs and tiers", () => {
    const parsed = parseExcelProducts(makeCommonWorkbook());
    expect(parsed.products).toHaveLength(1);
    expect(parsed.products[0]).toMatchObject({ name: "Nameset Messi 10", price: 49142, stock: 10, costPrice: 14350, supplierUrl: "https://1688.example/item" });
    expect(parsed.products[0].gallery).toEqual(["https://drive.example/cover", "https://drive.example/detail", "https://drive.example/detail-2"]);
    expect(parsed.products[0].variants[0]).toMatchObject({ sku: "DHL-MESSI", price: 49142, stock: 10, costPrice: 14350, weightGrams: 100 });
    expect(parsed.products[0].wholesaleTiers).toEqual(expect.arrayContaining([{ minQuantity: 1, unitPrice: 49000 }, { minQuantity: 10, unitPrice: 42000 }, { minQuantity: 50, unitPrice: 27000 }]));
    expect(parsed.products[0].specs).toContain("Bề mặt: Ánh kim");
  });

  it("previews and imports the workbook into a physical catalog category", async () => {
    const caller = appRouter.createCaller(adminContext());
    const fileName = "products.xlsx";
    const base64 = makeWorkbook().toString("base64");
    const preview = await caller.catalogAdmin.previewExcelImport({ fileName, base64 });
    expect(preview).toMatchObject({ productCount: 1, variantCount: 2, imageWarnings: [] });
    expect(preview.products[0]).toMatchObject({ hasImage: true, imageCount: 3 });
    const physicalCategory = (await caller.catalogAdmin.categories()).find(category => category.slug === "quan-ao-bong-da");
    const result = await caller.catalogAdmin.importExcelProducts({ fileName, base64, categoryId: physicalCategory!.id, skipDuplicates: true });
    expect(result).toMatchObject({ createdProducts: 1, createdVariants: 2 });
  });
  it("uses the selected category in preview, rejects existing stock SKU before writes, and preserves printing aliases", async () => {
    const caller = appRouter.createCaller(adminContext());
    const categories = await caller.catalogAdmin.categories();
    const physical = categories.find(category => category.type === "physical")!;
    const digital = categories.find(category => category.type === "digital")!;
    const stamp = Date.now().toString(36);
    const existing = await caller.catalogAdmin.createProduct({name:`existing ${stamp}`,slug:`preview-exist-${stamp}`,price:99000,categoryId:physical.id,image:"/cover",stock:0,featured:false,isActive:true});
    const usedSku = `PREVIEW-USED-${stamp}`;
    await caller.catalogAdmin.createProductVariant({productId:existing!.id,sku:usedSku,priceAdjustment:0,stock:0,isActive:true});
    const make = (slug:string,sku:string,alias:boolean) => {
      const rows=[{"Đường dẫn/Alias":slug,"Tên sản phẩm*":"Áo thử nhập","Thuộc tính 1":"Kiểu","Giá trị thuộc tính 1":"Không in","Thuộc tính 2":"Kích cỡ","Giá trị thuộc tính 2":"M","Mã SKU":sku,"Ảnh đại diện":"https://example.com/test.jpg","Giá":99000}];
      if(alias) rows.push({...rows[0],"Tên sản phẩm*":"","Giá trị thuộc tính 1":"Có in ( nhắn shop)"});
      const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rows),"Sản phẩm");
      return {fileName:"products.xlsx",base64:XLSX.write(wb,{bookType:"xlsx",type:"buffer"}).toString("base64")};
    };
    const duplicate=make(`preview-new-${stamp}`,usedSku,false);
    const initial=await caller.catalogAdmin.previewExcelImport(duplicate);
    expect(initial.checkedCategoryId).toBeNull();
    const physicalPreview=await caller.catalogAdmin.previewExcelImport({...duplicate,categoryId:physical.id,skipDuplicates:true});
    expect(physicalPreview.checkedCategoryId).toBe(physical.id);
    expect(physicalPreview.errors.some(x=>x.message.includes(usedSku))).toBe(true);
    const digitalPreview=await caller.catalogAdmin.previewExcelImport({...duplicate,categoryId:digital.id,skipDuplicates:true});
    expect(digitalPreview.errors).toHaveLength(0);
    await expect(caller.catalogAdmin.importExcelProducts({...duplicate,categoryId:physical.id,skipDuplicates:true})).rejects.toThrow(usedSku);
    expect((await caller.catalogAdmin.products()).some(p=>p.slug===`preview-new-${stamp}`)).toBe(false);
    const alias=make(`preview-alias-${stamp}`,`PREVIEW-ALIAS-${stamp}`,true);
    const aliasPreview=await caller.catalogAdmin.previewExcelImport({...alias,categoryId:physical.id,skipDuplicates:true});
    expect(aliasPreview.errors).toHaveLength(0);
    expect(await caller.catalogAdmin.importExcelProducts({...alias,categoryId:physical.id,skipDuplicates:true})).toMatchObject({createdProducts:1,createdVariants:2});
    const skip=await caller.catalogAdmin.previewExcelImport({...alias,categoryId:physical.id,skipDuplicates:true});
    expect(skip).toMatchObject({pendingCount:0,errors:[]});
    const refuse=await caller.catalogAdmin.previewExcelImport({...alias,categoryId:physical.id,skipDuplicates:false});
    expect(refuse.errors.some(x=>x.message.includes("Slug"))).toBe(true);
    await expect(caller.catalogAdmin.importExcelProducts({...alias,categoryId:physical.id,skipDuplicates:false})).rejects.toThrow("Slug");
  });

});
describe("consistent upload and catalog display", () => {
  function file(rows: Record<string,unknown>[]) {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), "Sản phẩm");
    return { fileName:"sku.xlsx", base64:XLSX.write(wb,{type:"buffer",bookType:"xlsx"}).toString("base64") };
  }
  const rows = [
    {"Tên sản phẩm*":"Patch thử nghiệm", "Đường dẫn/Alias":"test-patch-sku-preview",
     "Mã SKU biến thể":"Patch-A", "Thuộc tính 1":"Mẫu", "Giá trị thuộc tính 1":"A", "Giá":79000},
    {"SKU sản phẩm":" patch-main ", "Mã SKU biến thể":"Patch-B", "Giá trị thuộc tính 1":"B",
     "Giá":49000, "Ảnh đại diện":"https://example.com/patch.jpg"},
  ];

  it("uses actual attributes, stock codes, cover and lowest price from later rows", async () => {
    const caller = appRouter.createCaller(adminContext());
    const categoryId = (await caller.catalogAdmin.categories()).find(c=>c.type==="physical")!.id;
    const input = {...file(rows),categoryId,skipDuplicates:false};
    const preview = await caller.catalogAdmin.previewExcelImport(input);
    expect(preview.errors).toEqual([]);
    expect(preview.products[0]).toMatchObject({productSku:"PATCH-MAIN", price:49000, maxPrice:79000,
      imageCount:1, variantRows:expect.arrayContaining([
        expect.objectContaining({sku:"Patch-A",row:2,price:79000}),
        expect.objectContaining({sku:"Patch-B",row:3,price:49000})])});
    await caller.catalogAdmin.importExcelProducts(input);
    const saved = (await caller.store.products({search:"PATCH-MAIN"}))[0];
    expect(saved).toMatchObject({sku:"PATCH-MAIN", price:"49000", retailPriceRange:{min:49000,max:79000},
      specs:"Mẫu: A, B", gallery:["https://example.com/patch.jpg"]});
    expect(saved.specs).not.toContain("XXL");
  });

  it("reports conflicting product codes on the source row before creating anything", async () => {
    const caller = appRouter.createCaller(adminContext());
    const categoryId = (await caller.catalogAdmin.categories()).find(c=>c.type==="physical")!.id;
    const input = {...file([{...rows[0],"Đường dẫn/Alias":"test-sku-clash","Mã SKU sản phẩm":"FIRST"},
      {...rows[1],"SKU sản phẩm":"SECOND"}]), categoryId,skipDuplicates:true};
    const preview = await caller.catalogAdmin.previewExcelImport(input);
    expect(preview.errors).toContainEqual(expect.objectContaining({row:3,message:expect.stringContaining("SECOND")}));
    await expect(caller.catalogAdmin.importExcelProducts(input)).rejects.toThrow("SECOND");
    expect((await caller.catalogAdmin.products()).some(p=>p.slug==="test-sku-clash")).toBe(false);
  });

  it("flags ambiguous variant columns without overwriting Sapo codes", () => {
    const input = file([{...rows[0], "Mã SKU":"OTHER"}]);
    const parsed = parseExcelProducts(Buffer.from(input.base64,"base64"));
    expect(parsed.errors[0]).toMatchObject({row:2,message:expect.stringContaining("SKU biến thể")});
  });
});
