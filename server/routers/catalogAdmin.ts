import { changeDelivery, deliveryInput } from "../sku-delivery";
import { designDeliveryUrl } from "../design-files";
import { printInput,publishPrintSet } from "../publish-print-set";
import { artInput, artKind, importDesigns } from "../art-import";
import { artSets } from "../art-sets";
import { catalogPhoto, preorderTable } from "../../shared/preorder-table";
import { copyDriveGallery, driveInput, driveItemId, drivePreview } from "../drive-listing";
import { fileDownloadUrl } from "../../shared/digital-payment";
import { newBrand, chartForSave, isApparel, isTrainingWear, kitVariants, legacyChart, sizeWords, keywords } from "../../shared/size-charts";
import { catalogPriceRange, normalizeProductSku, validProductSku, hasVariantSkuConflict, type VariantSkuIdentity } from "../../shared/catalog-sku";
import { nanoid } from "nanoid";
import { z } from "zod";
import * as db from "../db";
import { storagePut } from "../storage";
import { gumroadKey, gumroadSetting } from "../../shared/gumroad";
import { adminProcedure, catalogProcedure, ownerProcedure, router } from "../_core/trpc";
import { parseExcelProducts, toOptionGroups, importBasePrice, type ImportedProduct } from "../excelProductImport";
import { isNationalTeamPlayerProduct, isPlayerProduct, CLUB_PLAYER_CATEGORY, NATIONAL_TEAM_PLAYER_CATEGORY } from "../catalogAutoCategorization";

const categoryInput = z.object({
  name: z.string().trim().min(2).max(128),
  nameEn: z.string().trim().max(128).optional(),
  slug: z.string().trim().min(2).max(128).regex(/^[a-z0-9-]+$/, "Slug chỉ gồm chữ thường, số và dấu gạch ngang"),
  description: z.string().trim().max(2000).optional(),
  descriptionEn: z.string().trim().max(2000).optional(),
  iconKey: z.string().trim().min(1).max(64).default("Package"),
  type: z.enum(["physical", "digital", "all"]).default("all"),
  isActive: z.boolean().default(true),
});

const chartId=z.string().trim().min(1).max(64).regex(/^[a-z0-9-]+$/);
const chartInput=z.object({
  id:chartId,label:z.string().trim().min(1).max(48),
  aliases:z.array(z.string().trim().min(1).max(48)).max(20),
  columns:z.array(z.string().trim().min(1).max(48)).min(2).max(10),
  rows:z.array(z.array(z.string().trim().min(1).max(40)).min(2).max(10)).min(1).max(24),
  note:z.string().trim().max(500),
});
const kitInput=z.object({
  models:z.array(z.string().trim().min(1).max(64)),
  sizes:z.array(z.string().trim().min(1).max(40)).min(1).max(24),
  printPrice:z.number().int().positive().max(999999999).optional(),
  stock:z.number().int().min(0).max(999999),
});
const productInput = z.object({
  sizeChartId:chartId.optional(),
  name: z.string().trim().min(2).max(255),
  nameEn: z.string().trim().max(255).optional(),
  slug: z.string().trim().min(2).max(255).regex(/^[a-z0-9-]+$/, "Slug chỉ gồm chữ thường, số và dấu gạch ngang"),
  sku: z.string().trim().max(64).optional(),
  description: z.string().trim().max(5000).optional(),
  descriptionEn: z.string().trim().max(5000).optional(),
  price: z.coerce.number().min(0).max(999_999_999),
  priceUsd: z.coerce.number().min(0).max(999_999).optional(),
  categoryId: z.number().int().positive(),
  image: z.string().trim().min(1).max(4096),
  gallery: z.array(z.string().trim().min(1).max(4096)).max(21).default([]),
  fileUrl: z.string().trim().max(4096).optional(),
  videoUrl: z.string().trim().max(4096).refine(value => !value || /^https:\/\/(?:www\.)?(?:youtube\.com|youtu\.be)\//i.test(value), "Video phải là link YouTube").optional(),
  fileSize: z.string().trim().max(64).optional(),
  specs: z.string().trim().max(5000).optional(),
  specsEn: z.string().trim().max(5000).optional(),
  supplierUrl: z.string().trim().max(4096).optional(),
  stock: z.coerce.number().int().min(0).max(999_999).default(0),
  weightGrams: z.coerce.number().int().min(0).max(100_000).default(0),
  purchaseLayout: z.enum(["classic", "marketplace"]).default("classic"),
  orderOnly: z.boolean().default(false),
  minimumOrderQuantity: z.coerce.number().int().min(1).max(999_999).default(1),
  featured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

async function validateFile(input:z.infer<typeof productInput>,previousId?:number,fromDrive=false) {
  const category=(await db.getAdminCategories()).find(c=>c.id===input.categoryId);
  if(fromDrive && (category?.type!=="digital"||category.isActive===false)) throw new Error("Hãy chọn danh mục sản phẩm số đang hoạt động.");
  if(!category || category.type==="physical") return;
  const url=input.fileUrl?.trim();
  const catalog=fromDrive || (previousId && !url) ? await db.getAdminProducts():[];
  const effective=url || catalog.find(p=>p.id===previousId)?.fileUrl;
  if (input.isActive && !fileDownloadUrl(effective))
    throw new Error("Thêm link tải hợp lệ trước khi đăng bán hoặc bỏ chọn Hiển thị công khai để lưu nháp.");
  if (!effective) return;
  const id=driveItemId(effective,"file");
  if(fromDrive && (!id || !input.sku || !validProductSku(input.sku) || input.price<=0 || !input.name || !input.gallery.length))
    throw new Error("Kiểm tra SKU, tên, giá, ảnh và link tệp Drive trước khi tạo sản phẩm.");
  const visible=[input.image,...input.gallery,input.name,input.nameEn,input.slug,input.sku,input.description,input.descriptionEn,input.specs,input.specsEn,input.videoUrl];
  if(visible.some(value=>value && (value.includes(effective) || (id && value.includes(id)))))
    throw new Error("Không được đưa link tải vào ảnh hoặc nội dung công khai.");
  if(fromDrive && catalog.some(p=>p.slug===input.slug||p.sku===input.sku||(p.fileUrl && driveItemId(p.fileUrl,"file")===id)))
    throw new Error("Đã có sản phẩm dùng SKU, slug hoặc file này. Hãy mở sản phẩm cũ để sửa.");
}

async function prepareShirt(input:z.infer<typeof productInput>,plan?:z.infer<typeof kitInput>) {
  const category=(await db.getAdminCategories()).find(c=>c.id===input.categoryId);
  if (!category || !isApparel({...input,type:category.type,categorySlug:category.slug})) {
    if (plan) throw new Error("Chỉ tạo mẫu áo trong danh mục quần áo.");
    return {sizeChartId:undefined};
  }
  const {charts}=await db.shirtSettings();
  const title={...input,categorySlug:category.slug};
  const choice=input.sizeChartId || legacyChart(title,charts)?.id;
  const assignment=chartForSave(title,charts,choice);
  const chart=charts.find(c=>c.id===assignment.sizeChartId)!;
  const allowPrint = !isTrainingWear(title);
  const initialVariants=plan ? kitVariants({...plan, printPrice:plan.printPrice ?? 0},chart,input.price,allowPrint) : undefined;
  const stock = initialVariants && !allowPrint ? {stock:initialVariants.reduce((sum, v)=>sum+v.stock,0)} : {};
  return {...assignment, initialVariants, ...stock};
}

// Old saved templates may still have both print options even after the
// category changes. Do not generate an extra combination for each size.
async function generateVariants(input:{productId:number; skuPrefix?:string; stock:number; priceAdjustment:number}) {
  const product = await db.getProductById(input.productId);
  if (product && isTrainingWear(product)) {
    const groups = await db.getProductOptionGroups(input.productId);
    if (groups.some(g => /^(kieu in|in ao|hinh thuc in|in|printing|print|print style)$/.test(sizeWords(g.name)) ||
        g.values.some(v => /^(co in|khong in|no print|with print)$/.test(sizeWords(v)))))
      throw new Error("Áo khoác và đồ tập dùng mẫu và size. Bỏ nhóm in rồi lưu lại trước khi tạo SKU.");
  }
  return db.generateProductVariantCombinations({ ...input, priceAdjustment: String(input.priceAdjustment) });
}

const productVariantInput = z.object({
  productId: z.number().int().positive(),
  size: z.string().trim().max(64).optional(),
  color: z.string().trim().max(64).optional(),
  attributes: z.string().trim().max(2000).optional(),
  sku: z.string().trim().max(128).optional(),
  image: z.string().trim().max(4096).optional(),
  priceAdjustment: z.coerce.number().min(-999_999_999).max(999_999_999).default(0),
  costPrice: z.coerce.number().min(0).max(999_999_999).default(0),
  stock: z.coerce.number().int().min(0).max(999_999).default(0),
  weightGrams: z.coerce.number().int().min(0).max(100_000).optional(),
  isActive: z.boolean().default(true),
});

const productOptionGroupsInput = z.array(z.object({
  name: z.string().trim().min(1).max(64),
  values: z.array(z.string().trim().min(1).max(64)).min(1),
})).max(5);

const allowedMime = /^(image\/(png|jpeg|webp|gif)|video\/(mp4|webm)|application\/(pdf|zip|x-zip-compressed))$/;
const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;
const MAX_EXCEL_IMPORT_BYTES = 10 * 1024 * 1024;
const MAX_IMPORTED_IMAGE_BYTES = 10 * 1024 * 1024;

function sanitizeFileName(fileName: string) {
  return fileName.replace(/[^a-zA-Z0-9._-]/g, "-").replace(/-+/g, "-").slice(0, 180) || "upload";
}

const excelImportInput = z.object({
  chartChoices:z.array(z.object({slug:z.string().trim().max(255),id:chartId})).max(100).optional(),
  fileName: z.string().trim().min(1).max(255),
  base64: z.string().min(1),
});

function readExcelImport(input: z.infer<typeof excelImportInput>) {
  if (!/\.xlsx$/i.test(input.fileName)) throw new Error("Chỉ hỗ trợ file Excel định dạng .xlsx");
  const buffer = Buffer.from(input.base64, "base64");
  if (!buffer.length || buffer.length > MAX_EXCEL_IMPORT_BYTES) throw new Error("File Excel phải có dung lượng từ 1 byte đến 10 MB");
  return parseExcelProducts(buffer);
}

function isGoogleDriveImageUrl(value: string) {
  return /^https:\/\/lh3\.googleusercontent\.com\/d\//i.test(value) || /^https:\/\/drive\.google\.com\/uc\?/i.test(value);
}

function imageExtension(contentType: string) {
  return contentType.includes("png") ? "png" : contentType.includes("webp") ? "webp" : contentType.includes("gif") ? "gif" : "jpg";
}

async function materializeImportedImages(product: Awaited<ReturnType<typeof readExcelImport>>["products"][number]) {
  const urls = Array.from(new Set([product.image, ...product.gallery, ...product.variants.map(variant => variant.image)].filter(url => isGoogleDriveImageUrl(url))));
  const replacements = new Map<string, string>();
  const warnings: string[] = [];
  for (const sourceUrl of urls.slice(0, 20)) {
    try {
      const response = await fetch(sourceUrl, { signal: AbortSignal.timeout(12_000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const contentType = (response.headers.get("content-type") || "").split(";")[0].toLowerCase();
      const contentLength = Number(response.headers.get("content-length") || 0);
      if (!/^image\/(png|jpeg|webp|gif)$/.test(contentType)) throw new Error("nguồn không trả về file ảnh hợp lệ");
      if (contentLength > MAX_IMPORTED_IMAGE_BYTES) throw new Error("ảnh vượt quá 10 MB");
      const buffer = Buffer.from(await response.arrayBuffer());
      if (!buffer.length || buffer.length > MAX_IMPORTED_IMAGE_BYTES) throw new Error("ảnh vượt quá 10 MB");
      const stored = await storagePut(`catalog/excel-drive/${Date.now()}-${nanoid(8)}.${imageExtension(contentType)}`, buffer, contentType);
      replacements.set(sourceUrl, stored.url);
    } catch (error) {
      warnings.push(`${product.name}: không thể sao chép ảnh Drive (${String(error instanceof Error ? error.message : error)})`);
    }
  }
  if (!replacements.size) return { product, warnings, copied: 0 };
  const replace = (url: string) => replacements.get(url) || url;
  return {
    product: { ...product, image: replace(product.image), gallery: product.gallery.map(replace), variants: product.variants.map(variant => ({ ...variant, image: replace(variant.image) })) },
    warnings,
    copied: replacements.size,
  };
}

async function preflightExcelSkus(imported: ReturnType<typeof readExcelImport>["products"], catalog: Awaited<ReturnType<typeof db.getAdminProducts>>, isPhysical: (product: ReturnType<typeof readExcelImport>["products"][number]) => boolean) {
  const errors: Array<{ row: number; message: string }> = [];
  const parentCodes = new Set(catalog.map(product => product.sku).filter(Boolean));
  const variants = new Map<string, VariantSkuIdentity[]>();
  function remember(row: VariantSkuIdentity) {
    const key = row.sku?.trim().toUpperCase();
    if (!key) return;
    const hits = variants.get(key) ?? [];
    hits.push(row);
    variants.set(key, hits);
  }
  if (imported.some(isPhysical)) (await db.getAdminProductVariants()).forEach(remember);
  for (const [index, product] of Array.from(imported.entries())) {
    const line = product.sourceRow ?? index + 2;
    if (product.gallery.length > 21)
      errors.push({row: line, message: `${product.name}: tối đa 1 ảnh bìa và 20 ảnh bổ sung.`});
    if (product.productSku) {
      const sku = normalizeProductSku(product.productSku);
      if (!validProductSku(sku) || /^DHL-P-\d+$/.test(sku) || parentCodes.has(sku)) errors.push({ row: product.skuRow ?? line, message: `${product.name}: SKU sản phẩm sai cấu trúc hoặc đã tồn tại (${sku})` });
      parentCodes.add(sku);
    }
    if (!isPhysical(product)) continue;
    for (const variant of product.variants) {
      if (!variant.sku.trim()) continue;
      if (variant.sku.length > 128)
        errors.push({row: variant.sourceRow ?? line, message: `${product.name}: SKU biến thể vượt quá 128 ký tự.`});
      const candidate = { productId: -(index + 1), sku: variant.sku, size: variant.attributes.find(attribute => /size|kích\s*cỡ|kíchcỡ|kích thước/i.test(attribute.name))?.value, color: variant.attributes.find(attribute => /màu|color/i.test(attribute.name))?.value, attributes: variant.attributes.map(attribute => `${attribute.name}: ${attribute.value}`).join("\n") };
      if (hasVariantSkuConflict(candidate, variants.get(candidate.sku.trim().toUpperCase()) ?? [])) errors.push({ row: variant.sourceRow ?? line, message: `${product.name}: SKU kho ${variant.sku} đã tồn tại; kiểm tra trước khi nhập` });
      remember(candidate);
    }
  }
  return errors;
}

const excelImportOptions = { categoryId: z.number().int().positive(), skipDuplicates: z.boolean().default(true) };

/** Preview and save share parsing, category resolution, skip policy and SKU checks.
 * Save always recomputes against the current catalog; preview never writes data. */
async function prepareExcelImport(input: z.infer<typeof excelImportInput> & { categoryId?: number; skipDuplicates: boolean }) {
  const parsed = readExcelImport(input);
  const categories = await db.getAdminCategories();
  const category = categories.find(item => item.id === input.categoryId);
  if (input.categoryId && !category) throw new Error("Danh mục được chọn không tồn tại");
  const catalog = await db.getAdminProducts();
  const existingSlugs = new Set(catalog.map(product => product.slug));
  const seen = new Set(existingSlugs);
  const duplicateErrors: Array<{row: number;message: string}> = [];
  const duplicates: string[] = [];
  const pending = parsed.products.filter((product, index) => {
    if (seen.has(product.slug)) {
      duplicates.push(product.name);
      if (!input.skipDuplicates) duplicateErrors.push({ row:product.sourceRow ?? index+2, message:`Slug ${product.slug} đã tồn tại` });
      return false;
    }
    seen.add(product.slug);
    return true;
  });
  const isPhysical = (product: ImportedProduct) => {
    if (!category) return false;
    if (!isApparel({type:category.type,categorySlug:category.slug,categoryId:category.id,slug:product.slug}) ||
        !isPlayerProduct(product.name, product.nameEn)) return category.type === "physical";
    const target = isNationalTeamPlayerProduct(product.name, product.nameEn) ? NATIONAL_TEAM_PLAYER_CATEGORY : CLUB_PLAYER_CATEGORY;
    return (categories.find(item => item.slug === target.slug)?.type ?? target.type) === "physical";
  };
  if (category && pending.length) {
    const {charts}=await db.shirtSettings();
    for (const item of pending) {
      if (!isApparel({type:category.type,categorySlug:category.slug,categoryId:category.id,slug:item.slug})) continue;
      try {
        const chosen=input.chartChoices?.find(x=>x.slug===item.slug)?.id;
        const hint=item.chartHint && charts.find(c=>keywords(c).includes(sizeWords(item.chartHint!)))?.id;
        if (item.chartHint && !hint && !chosen) throw new Error("Chưa có bảng "+item.chartHint+". Hãy chọn hoặc tạo bảng size.");
        const title={...item,categorySlug:category.slug};
        const auto=legacyChart(title,charts)?.id;
        Object.assign(item,chartForSave(title,charts,chosen || hint || auto));
      } catch(error) {
        duplicateErrors.push({row:item.sourceRow??1,message:item.name+" · "+(error as Error).message});
      }
    }
  }
  const skuErrors = await preflightExcelSkus(pending, catalog, isPhysical);
  return { parsed, category, pending, duplicates, existingSlugs, isPhysical, errors: [...parsed.errors, ...duplicateErrors, ...skuErrors] };
}

export const catalogAdminRouter = router({
  categories: catalogProcedure.query(() => db.getAdminCategories()),
  createCategory: ownerProcedure.input(categoryInput).mutation(async ({ input }) => {
    const all=await db.getAdminCategories();
    if(all.some(c=>c.slug===input.slug || (c.type===input.type && sizeWords(c.name)===sizeWords(input.name))))
      throw new Error("Tên hoặc đường dẫn đã tồn tại. Chọn danh mục có sẵn hoặc đổi tên.");
    return db.createCategory(input);
  }),
  updateCategory: ownerProcedure.input(z.object({ categoryId: z.number().int().positive(), data: categoryInput })).mutation(({ input }) =>
    db.updateCategory(input.categoryId, input.data),
  ),

  saveGumroad: ownerProcedure.input(z.object({
    productId: z.number().int().positive(),
    sku: z.string().trim().min(1).max(128),
    slug: z.string().min(1).max(512),
    link: z.string().trim().max(1024),
    cents: z.number().int().nonnegative().max(1_000_000),
  })).mutation(async ({input,ctx}) => {
    const p = await db.getProductById(input.productId);
    if (!p || p.sku !== input.sku || p.slug !== input.slug)
      throw new Error("Sản phẩm đã thay đổi. Vui lòng tải lại trước khi gắn link.");
    const value = gumroadSetting(p, await db.getSiteSettings(), input.link, input.cents);
    return db.saveSiteSettings({[gumroadKey(p.id)]:value}, ctx.user!.id);
  }),

  sizeCharts: catalogProcedure.query(async ()=>(await db.shirtSettings()).charts),
  createBrand: ownerProcedure.input(chartInput.pick({label:true,aliases:true})).mutation(({input,ctx})=>
    db.saveSizeChart(newBrand(input.label,input.aliases),ctx.user!.id,true)),
  saveSizeChart: adminProcedure.input(chartInput).mutation(({input,ctx})=>{
    if (input.id==="auto") throw new Error("Mã bảng không hợp lệ.");
    return db.saveSizeChart(input,ctx.user!.id);
  }),
  // A deliberate owner action, separate from the public catalog and the product editor.
  designDelivery: ownerProcedure.input(z.object({productId:z.number().int().positive()})).mutation(async({ctx,input})=>{
    ctx.res.setHeader("Cache-Control","private, no-store");
    const pack=(await artSets(await db.getDb(),[input.productId])).get(input.productId);
    if(!pack) throw new Error("Chưa có hình bán lẻ.");
    return Object.entries(pack.files).map(([variantId,asset])=>({
      sku:asset.sku,name:asset.name,custom:!!asset.zipUrl,url:designDeliveryUrl(input.productId,Number(variantId),asset)
    })).sort((a,b)=>a.sku.localeCompare(b.sku));
  }),
  changeDelivery: ownerProcedure.input(deliveryInput).mutation(({ctx,input})=>{
    ctx.res.setHeader("Cache-Control","private, no-store");
    return changeDelivery(input,ctx.user!.id);
  }),
  publishPrintSet: ownerProcedure.input(printInput).mutation(({input})=>publishPrintSet(input)),
  importDesigns: ownerProcedure.input(artInput).mutation(({input})=>importDesigns(input)),
  products: catalogProcedure.query(async () => {
    const products=await db.getAdminProducts();
    const settings=await db.shirtSettings(products.filter(p=>p.type==="physical").map(p=>p.id));
    const sets=await artSets(await db.getDb(),products.filter(p=>p.type==="digital").map(p=>p.id));
    return products.map(p=>({...p,artCount:sets.get(p.id)?.count,artKind:artKind(p.sku||""),sizeChartId:settings.assigned(p.id)}));
  }),
  previewDrive: catalogProcedure.input(driveInput).mutation(async ({input})=>{
    const result=await drivePreview(input,await db.getAdminCategories());
    const id=driveItemId(result.fileUrl,"file");
    const existing=(await db.getAdminProducts()).find(p=>p.slug===result.slug || (result.sku && p.sku===result.sku) ||
      (id && p.fileUrl && driveItemId(p.fileUrl,"file")===id));
    return {...result,existingId:existing?.id,existingName:existing?.name};
  }),
  createProduct: catalogProcedure.input(productInput.extend({kitPlan:kitInput.optional(),fromDrive:z.boolean().optional(),preorderRows:z.string().trim().min(1).optional()})).mutation(async ({ input }) =>{
    const {fromDrive,preorderRows,...data}=input;
    if ((fromDrive || preorderRows) && !await db.getDb() && process.env.NODE_ENV==="production") throw new Error("Chưa kết nối được kho sản phẩm.");
    await validateFile(data,undefined,fromDrive);
    const shirt=await prepareShirt(data,data.kitPlan);
    if (preorderRows) {
      if (fromDrive || data.kitPlan || !data.orderOnly || !shirt.sizeChartId || data.stock !== 0 || data.price <= 0)
        throw new Error("Chọn bảng size, giá bán và Chỉ nhận Order. Để tồn kho thực bằng 0.");
      const chart=(await db.shirtSettings()).charts.find(c=>c.id===shirt.sizeChartId);
      if (!chart) throw new Error("Hãy chọn bảng size.");
      const categorySlug=(await db.getAdminCategories()).find(c=>c.id===data.categoryId)?.slug;
      const {variants}=preorderTable(preorderRows,chart,!isTrainingWear({...data,categorySlug}));
      const existing=new Set((await db.getAdminProductVariants()).map(v=>v.sku?.trim().toUpperCase()));
      const conflict=variants.find(v=>existing.has(v.sku));
      if (conflict) throw new Error("SKU đã tồn tại: "+conflict.sku);
      const photos=[data.image,...data.gallery,...variants.map(v=>v.image)].map(catalogPhoto);
      const copied=await copyDriveGallery(photos);
      const initialVariants=variants.map((v,i)=>({...v,image:copied[1+data.gallery.length+i]}));
      return db.createProduct({...data,...shirt,initialVariants,image:copied[0],
        gallery:copied.slice(1,1+data.gallery.length),price:String(data.price),
        priceUsd:data.priceUsd===undefined?undefined:String(data.priceUsd)});
    }
    const [image,...gallery]=fromDrive ? await copyDriveGallery([input.image,...input.gallery]) : [input.image,...input.gallery];
    return db.createProduct({ ...data, ...shirt,image,gallery,price:String(input.price),
      priceUsd:input.priceUsd===undefined?undefined:String(input.priceUsd),fileUrl:input.fileUrl||undefined,
      videoUrl:input.videoUrl||undefined,fileSize:input.fileSize||undefined,specs:input.specs||undefined,supplierUrl:input.supplierUrl||undefined });
  }),
  updateProduct: catalogProcedure.input(z.object({ productId: z.number().int().positive(), data: productInput })).mutation(async ({ input }) => {
    await validateFile(input.data,input.productId);
    return db.updateProduct(input.productId, {
      ...input.data, ...await prepareShirt(input.data),
      price: String(input.data.price),
      priceUsd: input.data.priceUsd === undefined ? undefined : String(input.data.priceUsd),
      fileUrl: input.data.fileUrl || undefined,
      videoUrl: input.data.videoUrl || undefined,
      fileSize: input.data.fileSize || undefined,
      specs: input.data.specs || undefined,
      supplierUrl: input.data.supplierUrl || undefined,
      orderOnly: input.data.orderOnly,
    });
  }),
  deleteProduct: adminProcedure.input(z.object({ productId: z.number().int().positive() })).mutation(({ input }) =>
    db.deleteProduct(input.productId),
  ),

  productVariants: catalogProcedure.input(z.object({ productId: z.number().int().positive().optional() }).optional()).query(({ input }) =>
    db.getAdminProductVariants(input?.productId),
  ),
  createProductVariant: catalogProcedure.input(productVariantInput).mutation(({ input }) =>
    db.createProductVariant({ ...input, priceAdjustment: String(input.priceAdjustment), costPrice: String(input.costPrice) }),
  ),
  updateProductVariant: catalogProcedure.input(z.object({
    variantId: z.number().int().positive(),
    data: productVariantInput.omit({ productId: true }),
  })).mutation(({ input }) =>
    db.updateProductVariant(input.variantId, { ...input.data, priceAdjustment: String(input.data.priceAdjustment), costPrice: String(input.data.costPrice) }),
  ),
  deleteProductVariant: adminProcedure.input(z.object({ variantId: z.number().int().positive() })).mutation(({ input }) =>
    db.deleteProductVariant(input.variantId),
  ),
  bulkUpdateProductVariants: catalogProcedure.input(z.object({
    productId: z.number().int().positive(),
    changes: z.array(z.object({
      variantId: z.number().int().positive(),
      stock: z.coerce.number().int().min(0).max(999_999).optional(),
      priceAdjustment: z.coerce.number().min(-999_999_999).max(999_999_999).optional(),
      costPrice: z.coerce.number().min(0).max(999_999_999).optional(),
      isActive: z.boolean().optional(),
    })).min(1),
  })).mutation(({ input }) =>
    db.bulkUpdateProductVariants({ productId: input.productId, changes: input.changes.map(change => ({ ...change, priceAdjustment: change.priceAdjustment === undefined ? undefined : String(change.priceAdjustment), costPrice: change.costPrice === undefined ? undefined : String(change.costPrice) })) }),
  ),
  reorderProductVariants: adminProcedure.input(z.object({
    productId: z.number().int().positive(),
    variantIds: z.array(z.number().int().positive()).min(1),
  })).mutation(({ input }) => db.reorderProductVariants(input.productId, input.variantIds)),
  productWholesaleTiers: adminProcedure.input(z.object({ productId: z.number().int().positive() })).query(({ input }) =>
    db.getProductWholesaleTiers(input.productId),
  ),
  replaceProductWholesaleTiers: adminProcedure.input(z.object({
    productId: z.number().int().positive(),
    tiers: z.array(z.object({ minQuantity: z.coerce.number().int().min(2).max(999_999), unitPrice: z.coerce.number().min(0).max(999_999_999) })).max(12),
  })).mutation(({ input }) =>
    db.replaceProductWholesaleTiers({ productId: input.productId, tiers: input.tiers.map(tier => ({ minQuantity: tier.minQuantity, unitPrice: String(tier.unitPrice) })) }),
  ),
  productOptionGroups: adminProcedure.input(z.object({ productId: z.number().int().positive() })).query(({ input }) =>
    db.getProductOptionGroups(input.productId),
  ),
  saveProductOptionGroups: adminProcedure.input(z.object({ productId: z.number().int().positive(), groups: productOptionGroupsInput })).mutation(({ input }) =>
    db.replaceProductOptionGroups(input),
  ),
  generateProductVariantCombinations: adminProcedure.input(z.object({ productId: z.number().int().positive(), skuPrefix: z.string().trim().max(48).optional(), stock: z.coerce.number().int().min(0).max(999_999), priceAdjustment: z.coerce.number().min(-999_999_999).max(999_999_999).default(0) })).mutation(({ input }) =>
    generateVariants(input),
  ),
  previewExcelImport: adminProcedure.input(excelImportInput.extend({ ...excelImportOptions, categoryId: excelImportOptions.categoryId.optional() })).mutation(async ({ input }) => {
    const { parsed, category, duplicates, errors, pending, isPhysical } = await prepareExcelImport(input);
    return {
      sheetName: parsed.sheetName,
      rowCount: parsed.rowCount,
      productCount: parsed.products.length,
      variantCount: pending.reduce((count, product) =>
        count + (!category || isPhysical(product) ? product.variants.length : 0), 0),
      errors, duplicates,
      checkedCategoryId: category?.id ?? null,
      skipDuplicates: input.skipDuplicates,
      pendingCount: pending.length,
      imageWarnings: parsed.products.filter(product => product.image === "generated:catalog-cover" || product.gallery.length === 0).map(product => `${product.name}: chưa có ảnh bìa hoặc ảnh gallery`),
      products: pending.map(product => {
        const price = importBasePrice(product);
        const physical = category ? isPhysical(product) : null;
        const rows = physical === false ? [] : product.variants;
        const variantRows = rows.map(variant => ({
          sku: variant.sku, row: variant.sourceRow ?? product.sourceRow ?? 1,
          options: variant.attributes.map(a => `${a.name}: ${a.value}`).join(" · "),
          price: variant.price || price,
        }));
        const range = catalogPriceRange(price, variantRows.map(v => ({ priceAdjustment: v.price - price })));
        return {
          name: product.name, slug: product.slug, productSku: product.productSku, sizeChartId:product.sizeChartId,
          price, maxPrice: range?.max ?? price, physical, variantRows,
          image: product.image, imageCount: product.gallery.length,
          hasImage: product.image !== "generated:catalog-cover" && product.gallery.length > 0,
          tags: product.tags, stock: product.stock, variants: rows.length, options: toOptionGroups({...product, variants: rows}),
        };
      }),
    };
  }),
  importExcelProducts: adminProcedure.input(excelImportInput.extend(excelImportOptions)).mutation(async ({ input }) => {
    const { parsed, category, pending, duplicates, existingSlugs, errors } = await prepareExcelImport(input);
    if (!category) throw new Error("Danh mục được chọn không tồn tại");
    if (errors.length) throw new Error(errors.map(error => error.message).slice(0, 5).join("; "));
    let createdProducts = 0;
    let createdVariants = 0;
    const skipped: string[] = [...duplicates];
    let copiedImages = 0;
    const imageWarnings: string[] = [];
    const playerCategories = new Map<string, typeof category>();
    for (const rawImported of pending) {
      const materialized = await materializeImportedImages(rawImported);
      const imported = materialized.product;
      copiedImages += materialized.copied;
      imageWarnings.push(...materialized.warnings);
      if (existingSlugs.has(imported.slug)) {
        if (input.skipDuplicates) { skipped.push(imported.name); continue; }
        throw new Error(`Slug ${imported.slug} đã tồn tại`);
      }
      const basePrice = importBasePrice(imported);
      const isPlayer = imported.sizeChartId==="player" && isPlayerProduct(imported.name, imported.nameEn);
      let targetCategory = category;
      if (isPlayer) {
        const categoryConfig = isNationalTeamPlayerProduct(imported.name, imported.nameEn) ? NATIONAL_TEAM_PLAYER_CATEGORY : CLUB_PLAYER_CATEGORY;
        const cachedCategory = playerCategories.get(categoryConfig.slug);
        if (cachedCategory) {
          targetCategory = cachedCategory;
        } else {
          const existingPlayerCategory = (await db.getAdminCategories()).find(item => item.slug === categoryConfig.slug);
          targetCategory = existingPlayerCategory ?? await db.createCategory(categoryConfig) ?? category;
          playerCategories.set(categoryConfig.slug, targetCategory);
        }
      }
      const product = await db.createProduct({ sizeChartId:imported.sizeChartId, name: imported.name, nameEn: imported.nameEn, slug: imported.slug, sku: imported.productSku, description: imported.description.slice(0, 5000), descriptionEn: imported.descriptionEn?.slice(0, 5000), price: String(basePrice), categoryId: targetCategory.id, image: imported.image, gallery: imported.gallery, specs: [imported.tags ? `Tags: ${imported.tags}` : "", imported.specs].filter(Boolean).join("\n"), specsEn: imported.specsEn, supplierUrl: imported.supplierUrl, stock: imported.stock, weightGrams: imported.weightGrams, purchaseLayout: "marketplace", featured: false, isActive: true });
      if (!product) throw new Error(`Không thể tạo sản phẩm ${imported.name}`);
      createdProducts += 1;
      existingSlugs.add(imported.slug);
      if (targetCategory.type === "physical" && imported.variants.length) {
        const groups = toOptionGroups(imported);
        if (groups.length) await db.replaceProductOptionGroups({ productId: product.id, groups });
        for (const variant of imported.variants) {
          const attributes = variant.attributes.map(attribute => `${attribute.name}: ${attribute.value}`).join("\n");
          const color = variant.attributes.find(attribute => /màu|color/i.test(attribute.name))?.value;
          const size = variant.attributes.find(attribute => /size|kích\s*cỡ|kíchcỡ|kích thước/i.test(attribute.name))?.value;
          const created = await db.createProductVariant({ productId: product.id, size, color, attributes: attributes || undefined, sku: variant.sku || undefined, image: variant.image || undefined, priceAdjustment: String(Math.max(0, variant.price - basePrice)), costPrice: String(variant.costPrice), stock: variant.stock, weightGrams: variant.weightGrams, isActive: true });
          if (created) createdVariants += 1;
        }
        if (imported.wholesaleTiers.length) await db.replaceProductWholesaleTiers({ productId: product.id, tiers: imported.wholesaleTiers.map(tier => ({ minQuantity: tier.minQuantity, unitPrice: String(tier.unitPrice) })) });
      }
    }
    return { createdProducts, createdVariants, skipped, totalRows: parsed.rowCount, copiedImages, imageWarnings };
  }),

  media: adminProcedure.query(() => db.getMediaAssets()),
  uploadMedia: catalogProcedure.input(z.object({
    fileName: z.string().trim().min(1).max(255),
    mimeType: z.string().trim().min(3).max(128),
    base64: z.string().min(1),
  })).mutation(async ({ input }) => {
    if (!allowedMime.test(input.mimeType)) {
      throw new Error("Chỉ chấp nhận ảnh PNG/JPEG/WebP/GIF, video MP4/WebM, PDF hoặc ZIP");
    }

    const buffer = Buffer.from(input.base64, "base64");
    if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
      throw new Error("Tệp phải có dung lượng từ 1 byte đến 20 MB");
    }

    const fileName = sanitizeFileName(input.fileName);
    const stored = await storagePut(`catalog/${Date.now()}-${nanoid(8)}-${fileName}`, buffer, input.mimeType);
    return db.createMediaAsset({
      fileName,
      storageKey: stored.key,
      url: stored.url,
      mimeType: input.mimeType,
      sizeBytes: buffer.length,
    });
  }),
});
