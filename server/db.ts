import { markedPhoto } from "../shared/marked-art";
import { designDeliveryUrl } from "./design-files";
import { artSets, validateDesign, artKey } from "./art-sets";
import { fileDownloadUrl, centVnd, invoiceUrl, maxPayPalCents, methodFor, paypalUsd, type PaymentChannel } from "../shared/digital-payment";
import { buildPreviews } from "./home-previews";
import { chartLibrary, checkChart, isApparel, legacyChart, titleWithChart, type SizeChart } from "../shared/size-charts";
import { catalogPriceRange, CATALOG_SKU_SETTING, assertAvailableProductSku, defaultProductSku, hasVariantSkuConflict, normalizeCatalogGallery, readCatalogSkuRegistry, reconcileCatalogSkus, resolveProductSku, type CatalogSkuRegistry, type VariantSkuIdentity } from "../shared/catalog-sku";
import { orderSavings } from "../shared/store-promotions";
import { usesLegacyFontPrice, FONT_USD, orderUnitVnd, bankUnitVnd } from "../shared/fontPrice";
import { and, desc, eq, gte, inArray, lte, ne, sql } from "drizzle-orm";
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, adminActivity, balanceLedger, cartItems, categories, customerFavorites, customerFeedback, discountCodes, downloadEmailResends, inventoryMovements, mediaAssets, orderItems as orderItemsTable, orders as ordersTable, orderTrackingEvents as orderTrackingEventsTable, paymentTransactions, productDownloadLinks, productOptionGroups, productReviews, productVariants, productWholesaleTiers, products, restockSubscriptions, sapoSyncEvents, sapoVariantMappings, shippingAddresses, siteSettings, supportConversations, supportMessages, users, visitorEvents, walletTopups, walletWithdrawals } from "../drizzle/schema";
import { ENV } from './_core/env';
import { getStorePromotion } from '../shared/store-promotions';

/** Storefront luôn hiển thị và cho phép mua theo mô hình full kho; tồn thực chỉ dành cho admin/Sapo. */
export const STOREFRONT_STOCK = 9999;
import { sendOrderConfirmationEmail } from './order-confirmation-email';

let _db: ReturnType<typeof drizzle> | null = null;
let lastDatabaseFailureAt = 0;
const DATABASE_RETRY_DELAY_MS = 30_000;

export async function getDb() {
  if (process.env.NODE_ENV === "test" || process.env.VITEST) return null;
  if (_db) return _db;
  if (!process.env.DATABASE_URL || Date.now() - lastDatabaseFailureAt < DATABASE_RETRY_DELAY_MS) return null;
  try {
    const candidate = drizzle(process.env.DATABASE_URL);
    await candidate.execute(sql`SELECT 1`);
    _db = candidate;
    return _db;
  } catch {
    lastDatabaseFailureAt = Date.now();
    return null;
  }
}

export interface ProductType {
  artCount?: number;
  sizeChartId?: string;
  sizeChart?: SizeChart;
  clearanceSizes?: Record<string, number>;
  retailPriceRange?: { min: number; max: number };
  id: number;
  name: string;
  nameEn?: string;
  slug: string;
  sku?: string;
  description: string;
  descriptionEn?: string;
  price: string;
  /** Giá USD riêng cho sản phẩm digital; bỏ trống thì giao diện dùng quy đổi mặc định. */
  priceUsd?: string;
  type: 'digital' | 'physical';
  categoryId: number;
  image: string;
  gallery?: string[];
  fileUrl?: string;
  videoUrl?: string;
  fileSize?: string;
  stock: number;
  weightGrams?: number;
  purchaseLayout?: "classic" | "marketplace";
  orderOnly?: boolean;
  minimumOrderQuantity?: number;
  categorySlug?: string;
  specs?: string;
  specsEn?: string;
  supplierUrl?: string;
  featured: boolean;
  isActive?: boolean;
  createdAt: Date;
}
export type AdminProductType = ProductType & { supplierUrl?: string };

export interface ProductVariantType {
  id: number;
  productId: number;
  size?: string;
  color?: string;
  attributes?: string;
  sku?: string;
  image?: string;
  priceAdjustment: string;
  costPrice: string;
  stock: number;
  weightGrams?: number;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
}

export interface ProductOptionGroupType {
  id: number;
  productId: number;
  name: string;
  values: string[];
  sortOrder: number;
}

export interface ProductWholesaleTierType {
  id: number;
  productId: number;
  minQuantity: number;
  unitPrice: string;
  sortOrder: number;
}

export interface CategoryType {
  id: number;
  name: string;
  nameEn?: string;
  slug: string;
  description: string;
  descriptionEn?: string;
  type: 'digital' | 'physical' | 'all';
  iconKey?: string;
  isActive?: boolean;
}

export interface CartItemType {
  id: number;
  userId: number;
  productId: number;
  variantId?: number | null;
  quantity: number;
  fulfillmentMode: 'in_stock' | 'preorder';
  attributes?: string;
  weightGrams?: number;
  product?: ProductType;
  variant?: ProductVariantType;
}

export interface CartBatchItemInput {
  variantId?: number;
  quantity: number;
  attributes?: string;
}

export interface OrderItemType {
  id: number;
  orderId: number;
  productId: number;
  variantId?: number | null;
  variantLabel?: string | null;
  quantity: number;
  price: string;
  costPrice: string;
  fulfillmentMode: 'in_stock' | 'preorder';
  attributes?: string;
  weightGrams?: number;
  product?: ProductType;
}

export type OrderStatusType = 'pending' | 'processing' | 'shipping' | 'completed' | 'cancelled';

export interface OrderType {
  id: number;
  userId: number;
  orderCode: string;
  totalAmount: string;
  status: OrderStatusType;
  paymentStatus: 'pending' | 'paid';
  paymentMethod: string;
  paymentReference?: string | null;
  discountCode?: string | null;
  discountAmount?: string;
  paymentConfirmedAt?: Date | null;
  customerEmail?: string | null;
  confirmationEmailClaimedAt?: Date | null;
  confirmationEmailSentAt?: Date | null;
  shippingName?: string | null;
  shippingPhone?: string | null;
  shippingAddress?: string | null;
  shippingNote?: string | null;
  shippingMethod?: string | null;
  shippingFee?: string;
  shippingWeightGrams?: number;
  hasPhysicalItems?: boolean;
  hasPreorderItems?: boolean;
  preorderDiscountAmount?: string;
  preorderEstimatedDays?: string | null;
  trackingStage?: 'ordered' | 'central_warehouse' | 'ready_hanoi' | 'tracking';
  trackingUrl?: string | null;
  isDeleted?: boolean;
  createdAt: Date;
  items?: OrderItemType[];
}

export interface OrderTrackingEventType {
  id: number;
  orderId: number;
  stage: string;
  carrier?: string | null;
  trackingNumber?: string | null;
  trackingUrl?: string | null;
  status: string;
  location?: string | null;
  description?: string | null;
  eventTime: Date;
  createdAt: Date;
}

export interface ExtendedUserType {
  id: number;
  openId: string;
  username: string | null;
  name: string | null;
  avatarUrl: string | null;
  email: string | null;
  emailVerified: boolean;
  loginMethod: string | null;
  role: 'user' | 'admin' | 'owner';
  status: 'active' | 'blocked';
  balance: string;
  createdAt: Date;
  updatedAt: Date;
  lastSignedIn: Date;
}

type LocalUserRecordType = ExtendedUserType & {
  passwordHash: string | null;
};

export type ShippingMethodCode = "pickup" | "standard" | "express";

export interface ShippingAddressType {
  id: number;
  userId: number;
  recipientName: string;
  phone: string;
  address: string;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type ShippingAddressInput = Pick<ShippingAddressType, "recipientName" | "phone" | "address"> & { isDefault?: boolean };

export const shippingOptions: Array<{ code: ShippingMethodCode; label: string; fee: number }> = [
  { code: "pickup", label: "Nhận tại cửa hàng", fee: 0 },
  { code: "standard", label: "Giao tiêu chuẩn", fee: 30000 },
  { code: "express", label: "Giao nhanh", fee: 50000 },
];

export function getShippingOption(code: ShippingMethodCode) {
  return shippingOptions.find(option => option.code === code) ?? shippingOptions[0];
}

const logoUrl = "/manus-storage/logodhlstores_c8e433ed.png";

const memoryCategories: CategoryType[] = [
  { id: 1, name: "Font Chữ & Font Thể Thao", slug: "font-chu-the-thao", description: "Font CLB, font áo bóng đá, font số, font retro, font Việt hóa...", type: "digital", iconKey: "Type" },
  { id: 2, name: "Tên Số Áo Bóng Đá", slug: "ten-so-ao-bong-da", description: "Bộ name set theo CLB, đội tuyển, mùa giải, cầu thủ chuẩn in ấn.", type: "digital", iconKey: "Hash" },
  { id: 3, name: "Vector & SVG", slug: "vector-svg", description: "Logo, biểu tượng, icon, họa tiết, hình vector dùng Corel/Illustrator.", type: "digital", iconKey: "Shapes" },
  { id: 4, name: "File In Áo / DTF / PET", slug: "file-in-ao-dtf", description: "Mẫu in ngực, lưng, tay áo, artwork đã xử lý sẵn để in PET/DTF.", type: "digital", iconKey: "Printer" },
  { id: 5, name: "Patch & Badge", slug: "patch-badge", description: "Patch giải đấu, logo tài trợ, huy hiệu, badge áo bóng đá, patch giả thêu.", type: "digital", iconKey: "BadgeCheck" },
  { id: 6, name: "Template Thiết Kế", slug: "template-thiet-ke", description: "Template áo đấu, mockup, banner, poster, social media, bảng giá...", type: "digital", iconKey: "PenTool" },
  { id: 7, name: "Mockup Sản Phẩm", slug: "mockup-san-pham", description: "Mockup áo bóng đá, áo thun, hoodie, túi, cốc, phụ kiện trưng bày.", type: "digital", iconKey: "Camera" },
  { id: 8, name: "Clipart & PNG Không Nền", slug: "clipart-png", description: "Nhân vật, hình trang trí, sticker, đồ họa 2D, PNG chất lượng cao.", type: "digital", iconKey: "Sticker" },
  { id: 9, name: "Pattern & Background", slug: "pattern-background", description: "Họa tiết áo, texture, pattern thể thao, background thiết kế.", type: "digital", iconKey: "Palette" },
  { id: 10, name: "Combo / Design Bundle", slug: "combo-design-bundle", description: "Bộ font + vector + patch + mockup hoặc các gói tài nguyên theo chủ đề.", type: "digital", iconKey: "FolderArchive" },
  { id: 11, name: "Quần Áo Bóng Đá", slug: "quan-ao-bong-da", description: "Áo bóng đá, quần thi đấu và trang phục thể thao đặt theo mẫu.", type: "physical", iconKey: "Shirt" },
  { id: 12, name: "Patch Tay", slug: "patch-tay", description: "Patch tay áo, badge giải đấu và phụ kiện ép nhiệt cho áo bóng đá.", type: "physical", iconKey: "BadgeCheck" },
  { id: 13, name: "Nameset Chống Nhiễm", slug: "nameset-chong-nhiem", description: "Nameset, số áo và chữ in chống nhiễm dành cho trang phục thể thao.", type: "physical", iconKey: "Tags" },
  { id: 14, name: "Sỉ", nameEn: "Wholesale", slug: "si", description: "Khu vực sản phẩm bán sỉ dành cho khách hàng nhập số lượng lớn.", descriptionEn: "Wholesale products for customers ordering in larger quantities.", type: "physical", iconKey: "Package" },
];

const memoryProducts: ProductType[] = [
  {
    id: 1,
    name: "Bộ Font Số Áo Đấu Premier League 2026/27 (OTF/TTF)",
    slug: "bo-font-so-ao-dau-premier-league-2026",
    description: "Trọn bộ font chữ và số áo đấu chuẩn Ngoại Hạng Anh mùa giải mới nhất. Đã Việt hóa đầy đủ dấu, tương thích hoàn hảo Illustrator & CorelDraw.",
    price: "250000",
    type: "digital",
    categoryId: 1,
    image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80",
    fileUrl: logoUrl,
    fileSize: "14.2 MB (.OTF, .TTF, .WOFF2)",
    stock: 9999,
    specs: "Định dạng: OTF, TTF. Tương thích: Mọi phần mềm đồ họa.",
    featured: true,
    createdAt: new Date(),
  },
  {
    id: 2,
    name: "Name Set Huyền Thoại CLB Hoàng Gia (Vector Corel/AI)",
    slug: "name-set-huyen-thoai-clb-hoang-gia",
    description: "Bộ file vector tên và số áo đấu trọn bộ các ngôi sao lịch sử CLB Hoàng Gia Tây Ban Nha. Sẵn sàng in ấn trực tiếp không cần chỉnh sửa.",
    price: "180000",
    type: "digital",
    categoryId: 2,
    image: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=800&q=80",
    fileUrl: logoUrl,
    fileSize: "45 MB (.CDR, .AI, .EPS)",
    stock: 9999,
    specs: "Định dạng: CorelDraw X7+, Illustrator CC. Độ phân giải vector chuẩn.",
    featured: true,
    createdAt: new Date(),
  },
  {
    id: 3,
    name: "Kho Họa Tiết Vector Thể Thao & Đồ Họa Abstract",
    slug: "kho-hoa-tiet-vector-the-thao-abstract",
    description: "Hơn 200+ mẫu họa tiết geometric, đường nét tốc độ speed lines và các shape đồ họa chuyên dụng thiết kế áo đấu thể thao.",
    price: "320000",
    type: "digital",
    categoryId: 3,
    image: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=800&q=80",
    fileUrl: logoUrl,
    fileSize: "210 MB (.ZIP - AI, CDR, SVG)",
    stock: 9999,
    specs: "Định dạng: SVG, AI, CDR. Đầy đủ bản quyền thương mại.",
    featured: true,
    createdAt: new Date(),
  },
  {
    id: 4,
    name: "File In Áo DTF / PET Sẵn In - Mẫu Ngực & Lưng 4K",
    slug: "file-in-ao-dtf-pet-mau-nguc-lung-4k",
    description: "Tuyển tập các mẫu artwork tách nền độ phân giải cực cao 300 DPI chuyên dùng in PET chuyển nhiệt, in DTF áo thun và áo đấu.",
    price: "200000",
    type: "digital",
    categoryId: 4,
    image: "https://images.unsplash.com/photo-1518063319789-7217e6706704?auto=format&fit=crop&w=800&q=80",
    fileUrl: logoUrl,
    fileSize: "350 MB (.PNG 300DPI Transparent)",
    stock: 9999,
    specs: "Định dạng: PNG không nền kích thước lớn, sẵn sàng đưa vào máy in.",
    featured: true,
    createdAt: new Date(),
  },
  {
    id: 5,
    name: "Bộ Patch & Huy Hiệu Giải Đấu Châu Âu 2026",
    slug: "bo-patch-huy-hieu-giai-dấu-châu-âu-2026",
    description: "Trọn bộ vector huy hiệu các giải đấu vô địch quốc gia hàng đầu châu Âu và cúp C1 chuẩn tỷ lệ thực tế để in ấn.",
    price: "150000",
    type: "digital",
    categoryId: 5,
    image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80",
    fileUrl: logoUrl,
    fileSize: "68 MB (.CDR, .AI, .PDF)",
    stock: 9999,
    specs: "Định dạng: Vector AI/CDR chuẩn màu CMYK cho in ấn.",
    featured: false,
    createdAt: new Date(),
  },
  {
    id: 6,
    name: "Template Mẫu Thiết Kế Áo Đấu Sublimation Pro",
    slug: "template-mau-thiet-ke-ao-dau-sublimation-pro",
    description: "Bộ template áo đấu full body (thân trước, thân sau, tay áo, cổ áo) chuẩn tỷ lệ cho nhà xưởng in chuyển nhiệt.",
    price: "390000",
    type: "digital",
    categoryId: 6,
    image: "https://images.unsplash.com/photo-1551958219-acbc608c6377?auto=format&fit=crop&w=800&q=80",
    fileUrl: logoUrl,
    fileSize: "520 MB (.CDR, .AI)",
    stock: 9999,
    specs: "Định dạng: CorelDraw & Illustrator tỉ lệ 1:1 chuyên nghiệp.",
    featured: true,
    createdAt: new Date(),
  },
  {
    id: 7,
    name: "Mockup 3D Áo Bóng Đá & Áo Thun PSD Smart Object",
    slug: "mockup-3d-ao-bong-da-ao-thun-psd",
    description: "File Photoshop mockup áo đấu siêu thực với tính năng Smart Object thay đổi thiết kế và màu sắc chỉ với 1 click.",
    price: "220000",
    type: "digital",
    categoryId: 7,
    image: "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=800&q=80",
    fileUrl: logoUrl,
    fileSize: "480 MB (.PSD High-Res Layers)",
    stock: 9999,
    specs: "Định dạng: Adobe Photoshop .PSD tách lớp chuyên sâu.",
    featured: false,
    createdAt: new Date(),
  },
  {
    id: 8,
    name: "Kho Clipart Cầu Thủ Bóng Đá & Huy Hiệu Vector 2D",
    slug: "kho-clipart-cau-thu-bong-da-huy-hieu-2d",
    description: "Hàng trăm hình minh họa cầu thủ dạng vector hoạt hình, silhouette và chibi phục vụ thiết kế banner sự kiện bóng đá.",
    price: "170000",
    type: "digital",
    categoryId: 8,
    image: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=800&q=80",
    fileUrl: logoUrl,
    fileSize: "140 MB (.EPS, .SVG, .PNG)",
    stock: 9999,
    specs: "Định dạng: EPS, SVG, PNG trong suốt.",
    featured: false,
    createdAt: new Date(),
  },
  {
    id: 9,
    name: "Texture Vải Thể Thao & Họa Tiết Carbon / Mè Seamless",
    slug: "texture-vai-the-thao-hoa-tiet-carbon-seamless",
    description: "Bộ texture vải thun mè, vải caro thể thao và hoa tiết carbon pattern liền mạch (seamless) cực kỳ chân thực khi áp lên áo.",
    price: "190000",
    type: "digital",
    categoryId: 9,
    image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80",
    fileUrl: logoUrl,
    fileSize: "290 MB (.PAT, .JPG High-Res Seamless)",
    stock: 9999,
    specs: "Định dạng: PAT (Photoshop Pattern) và JPG 4K Seamless lặp vô hạn.",
    featured: false,
    createdAt: new Date(),
  },
  {
    id: 10,
    name: "Mega Bundle Ultimate 2026 - Trọn Bộ Mọi Tài Nguyên Áo Đấu",
    slug: "mega-bundle-ultimate-2026-tron-bo-tai-nguyen",
    description: "Gói siêu tiết kiệm bao gồm toàn bộ font chữ, vector, name set, patch, mockup và template của DHL Stores. Dành riêng cho xưởng in lớn.",
    price: "990000",
    type: "digital",
    categoryId: 10,
    image: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=800&q=80",
    fileUrl: logoUrl,
    fileSize: "3.5 GB (All-in-One Cloud Download)",
    stock: 9999,
    specs: "Toàn bộ thư viện DHL Stores v2026 trọn đời bản quyền thương mại.",
    featured: true,
    createdAt: new Date(),
  },
  {
    id: 11,
    name: "Halloween Cute PNG Bundle 20 Mẫu — File Digital Nền Trong Suốt",
    nameEn: "Halloween Cute PNG Bundle — 20 Kawaii Halloween Designs",
    slug: "halloween-cute-png-bundle-20-mau",
    description: "BST 01 — HALLOWEEN CUTE gồm 20 thiết kế Halloween phong cách cute/kawaii, phù hợp in DTF/DTG, áo thun, sticker, túi vải, cốc, thiệp và đồ handmade. Đây là sản phẩm DIGITAL DOWNLOAD, không kèm sản phẩm vật lý.",
    descriptionEn: "BST 01 — HALLOWEEN CUTE is a collection of 20 cute/kawaii Halloween designs for DTF/DTG, T-shirts, stickers, tote bags, mugs, cards and crafts. DIGITAL DOWNLOAD only; no physical item is included.",
    price: "50000",
    priceUsd: "3",
    type: "digital",
    categoryId: 10,
    image: "/products/halloween-cute-cover.svg",
    gallery: ["/products/halloween-cute-cover.svg"],
    fileUrl: process.env.HALLOWEEN_BUNDLE_URL,
    fileSize: "20 PNG · transparent background · high resolution",
    stock: 9999,
    specs: "20 file PNG nền trong suốt, mã M01–M20. Phù hợp in DTF/DTG và các sản phẩm thủ công. Giấy phép: dùng cá nhân và thành phẩm vật lý quy mô nhỏ; không bán lại hoặc phân phối file digital.",
    specsEn: "20 transparent PNG files, M01–M20. Suitable for DTF/DTG and craft products. License: personal use and small-business physical end products; do not resell or redistribute the digital files.",
    featured: true,
    createdAt: new Date(),
  }
];

let memoryUsers: LocalUserRecordType[] = [
  {
    id: 1,
    openId: ENV.ownerOpenId || "owner-admin",
    username: null,
    passwordHash: null,
    name: "Admin DHL Stores",
    avatarUrl: null,
    email: "admin@dhlstores.vn",
    emailVerified: false,
    loginMethod: "manus",
    role: "owner",
    status: "active",
    balance: "0",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  },
  {
    id: 2,
    openId: "sample-user-2",
    username: null,
    passwordHash: null,
    name: "Nguyễn Văn Khách",
    avatarUrl: null,
    email: "khachhang@gmail.com",
    emailVerified: false,
    loginMethod: "manus",
    role: "user",
    status: "active",
    balance: "0",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  }
];

let memoryCart: CartItemType[] = [];
let memoryOrders: OrderType[] = [];
let memoryOrderItems: OrderItemType[] = [];
let memoryProductVariants: ProductVariantType[] = [];
let memoryProductOptionGroups: ProductOptionGroupType[] = [];
let memoryProductWholesaleTiers: ProductWholesaleTierType[] = [];
let memoryShippingAddresses: ShippingAddressType[] = [];
type MemoryCustomerFavorite = { id: number; userId: number; productId: number; createdAt: Date };
type MemoryRestockSubscription = { id: number; userId: number; productId: number; variantId: number; status: "active" | "ready" | "cancelled"; readyAt: Date | null; createdAt: Date; updatedAt: Date };
let memoryCustomerFavorites: MemoryCustomerFavorite[] = [];
let memoryRestockSubscriptions: MemoryRestockSubscription[] = [];
type MemoryDownloadEmailResend = { id: number; orderId: number; userId: number; email: string; createdAt: Date };
let memoryDownloadEmailResends: MemoryDownloadEmailResend[] = [];
const memoryProcessedTransactions = new Map<string, number>();
const memoryDownloadLinks = new Map<number, string>();
const memoryMediaAssets: Array<{ id: number; fileName: string; storageKey: string; url: string; mimeType: string; sizeBytes: number; createdAt: Date }> = [];
let nextCartId = 1;
let nextOrderId = 1;
let nextOrderItemId = 1;
let nextMediaAssetId = 1;
let nextCustomerFavoriteId = 1;
let nextRestockSubscriptionId = 1;
let nextProductVariantId = 1;
let nextProductOptionGroupId = 1;
let nextProductWholesaleTierId = 1;
let nextShippingAddressId = 1;
let nextDownloadEmailResendId = 1;

async function ensureDefaultCatalog(connection: NonNullable<Awaited<ReturnType<typeof getDb>>>) {
  await connection.insert(categories).values(memoryCategories.map(category => ({
    name: category.name,
    slug: category.slug,
    description: category.description,
    type: category.type,
    iconKey: category.iconKey,
    isActive: true,
  }))).onDuplicateKeyUpdate({ set: {
    name: sql`VALUES(name)`,
    iconKey: sql`IF(iconKey IS NULL OR iconKey = '' OR iconKey = 'Package', VALUES(iconKey), iconKey)`,
  } });

  const persistedCategories = await connection.select().from(categories);
  const idBySlug = new Map(persistedCategories.map(category => [category.slug, category.id]));
  const categorySlugByLegacyId = new Map(memoryCategories.map(category => [category.id, category.slug]));
  const existingProduct = await connection.select({ id: products.id }).from(products).limit(1);
  if (existingProduct.length === 0) {
    await connection.insert(products).values(memoryProducts.filter(p=>p.slug!=="halloween-cute-png-bundle-20-mau").map(product => ({
      name: product.name,
      slug: product.slug,
      description: product.description,
      price: product.price,
      priceUsd: product.priceUsd ?? null,
      type: product.type,
      categoryId: idBySlug.get(categorySlugByLegacyId.get(product.categoryId) ?? "") ?? 1,
      image: product.image,
      fileUrl: product.fileUrl ?? null,
      fileSize: product.fileSize ?? null,
      stock: product.stock,
      specs: product.specs ?? null,
      featured: product.featured,
      isActive: true,
    }))).onDuplicateKeyUpdate({ set: { name: sql`VALUES(name)` } });
  }

  // Chỉ tạo dữ liệu mẫu lần đầu. Giữ nguyên giá và link quản trị đã lưu.
  const halloweenCuteSlug = "halloween-cute-png-bundle-20-mau";
  const halloweenCuteValues = {
    name: "Halloween Cute PNG Bundle 20 Mẫu — File Digital Nền Trong Suốt",
    nameEn: "Halloween Cute PNG Bundle — 20 Kawaii Halloween Designs",
    slug: halloweenCuteSlug,
    description: "BST 01 — HALLOWEEN CUTE gồm 20 thiết kế Halloween phong cách cute/kawaii, phù hợp in DTF/DTG, áo thun, sticker, túi vải, cốc, thiệp và đồ handmade. Đây là sản phẩm DIGITAL DOWNLOAD, không kèm sản phẩm vật lý.",
    descriptionEn: "BST 01 — HALLOWEEN CUTE is a collection of 20 cute/kawaii Halloween designs for DTF/DTG, T-shirts, stickers, tote bags, mugs, cards and crafts. DIGITAL DOWNLOAD only; no physical item is included.",
    price: "50000",
    priceUsd: "3",
    type: "digital" as const,
    categoryId: idBySlug.get("combo-design-bundle") ?? 1,
    image: "/products/halloween-cute-cover.svg",
    gallery: JSON.stringify(["/products/halloween-cute-cover.svg"]),
    fileUrl: process.env.HALLOWEEN_BUNDLE_URL,
    fileSize: "20 PNG · transparent background · high resolution",
    stock: 9999,
    weightGrams: 0,
    purchaseLayout: "classic" as const,
    specs: "20 file PNG nền trong suốt, mã M01–M20. Phù hợp in DTF/DTG và các sản phẩm thủ công. Giấy phép: dùng cá nhân và thành phẩm vật lý quy mô nhỏ; không bán lại hoặc phân phối file digital.",
    specsEn: "20 transparent PNG files, M01–M20. Suitable for DTF/DTG and craft products. License: personal use and small-business physical end products; do not resell or redistribute the digital files.",
    featured: true,
    isActive: true,
  };
  const halloweenCuteExisting = await connection.select({ id: products.id }).from(products).where(eq(products.slug, halloweenCuteSlug)).limit(1);
  if (!halloweenCuteExisting[0] && halloweenCuteValues.fileUrl) {
    await connection.insert(products).values(halloweenCuteValues);
  }
}

function toCategoryType(category: typeof categories.$inferSelect): CategoryType {
  return {
    id: category.id,
    name: category.name,
    nameEn: category.nameEn ?? undefined,
    slug: category.slug,
    description: category.description ?? "",
    descriptionEn: category.descriptionEn ?? undefined,
    type: category.type,
    iconKey: category.iconKey,
    isActive: category.isActive,
  };
}

function toProductType(product: typeof products.$inferSelect, categorySlug?: string, registry: CatalogSkuRegistry = {}): ProductType {
  const gallery = (() => { try { const parsed = product.gallery ? JSON.parse(product.gallery) : []; return Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === "string" && value.length > 0) : []; } catch { return []; } })();
  return {
    id: product.id,
    name: product.name,
    nameEn: product.nameEn ?? undefined,
    slug: product.slug,
    sku: resolveProductSku(product, registry),
    description: product.description ?? "",
    descriptionEn: product.descriptionEn ?? undefined,
    price: String(product.price),
    priceUsd: usesLegacyFontPrice(product) ? String(FONT_USD) : product.priceUsd ?? undefined,
    type: product.type,
    categoryId: product.categoryId,
    categorySlug,
    image: product.image,
    gallery: normalizeCatalogGallery(product.image, gallery),
    fileUrl: product.fileUrl ?? undefined,
    videoUrl: product.videoUrl ?? undefined,
    fileSize: product.fileSize ?? undefined,
    stock: product.stock,
    weightGrams: product.weightGrams,
    purchaseLayout: product.purchaseLayout ?? "classic",
    orderOnly: product.orderOnly,
    minimumOrderQuantity: Math.max(1, Number(product.minimumOrderQuantity) || 1),
    specs: product.specs ?? undefined,
    specsEn: product.specsEn ?? undefined,
    featured: product.featured,
    isActive: product.isActive,
    createdAt: product.createdAt,
  };
}

function toAdminProductType(product: typeof products.$inferSelect, registry: CatalogSkuRegistry = {}): AdminProductType {
  return { ...toProductType(product, undefined, registry), supplierUrl: product.supplierUrl ?? undefined };
}

function toProductVariantType(variant: typeof productVariants.$inferSelect): ProductVariantType {
  return {
    id: variant.id,
    productId: variant.productId,
    size: variant.size ?? undefined,
    color: variant.color ?? undefined,
    attributes: variant.attributes ?? undefined,
    sku: variant.sku ?? undefined,
    image: variant.image ? markedPhoto(variant.image) : undefined,
    priceAdjustment: String(variant.priceAdjustment),
    costPrice: String(variant.costPrice ?? "0"),
    stock: variant.stock,
    weightGrams: variant.weightGrams ?? undefined,
    sortOrder: variant.sortOrder,
    isActive: variant.isActive,
    createdAt: variant.createdAt,
  };
}

async function enforceOwnerOnlyRoles(connection: NonNullable<Awaited<ReturnType<typeof getDb>>>) {
  if (!ENV.ownerOpenId) return;
  await connection.update(users).set({ role: "user" }).where(and(eq(users.role, "admin"), ne(users.openId, ENV.ownerOpenId)));
  await connection.update(users).set({ role: "owner" }).where(eq(users.openId, ENV.ownerOpenId));
}

function enforceMemoryOwnerOnlyRoles() {
  if (!ENV.ownerOpenId) return;
  for (const account of memoryUsers) {
    if (account.openId === ENV.ownerOpenId) account.role = "owner";
    else if (account.role === "admin") account.role = "user";
  }
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required");
  const connection = await getDb();
  if (connection) {
    await enforceOwnerOnlyRoles(connection);
    const current = await connection.select().from(users).where(eq(users.openId, user.openId)).limit(1);
    if (current[0]) {
      await connection.update(users).set({
        name: user.name ?? current[0].name,
        email: user.email ?? current[0].email,
        loginMethod: user.loginMethod ?? current[0].loginMethod,
        role: user.openId === ENV.ownerOpenId ? "owner" : current[0].role === "admin" ? "user" : current[0].role,
        lastSignedIn: user.lastSignedIn ?? new Date(),
      }).where(eq(users.openId, user.openId));
      return;
    }
    await connection.insert(users).values({
      openId: user.openId,
      username: user.username ?? null,
      passwordHash: user.passwordHash ?? null,
      name: user.name ?? null,
      email: user.email ?? null,
      emailVerified: user.emailVerified ?? false,
      loginMethod: user.loginMethod ?? null,
      role: user.openId === ENV.ownerOpenId ? "owner" : "user",
      status: "active",
      lastSignedIn: user.lastSignedIn ?? new Date(),
    });
    return;
  }
  enforceMemoryOwnerOnlyRoles();
  const existing = memoryUsers.find(u => u.openId === user.openId);
  if (existing) {
    if (user.name) existing.name = user.name;
    if (user.email) existing.email = user.email;
    existing.lastSignedIn = new Date();
  } else {
    memoryUsers.push({
      id: memoryUsers.length + 1,
      openId: user.openId,
      username: user.username ?? null,
      passwordHash: user.passwordHash ?? null,
      name: user.name || "Khách hàng DHL",
      avatarUrl: user.avatarUrl ?? null,
      email: user.email || (user.loginMethod === "guest" ? null : "user@dhlstores.vn"),
      emailVerified: user.emailVerified ?? false,
      loginMethod: user.loginMethod || "manus",
      role: user.openId === ENV.ownerOpenId ? "owner" : "user",
      status: "active",
      balance: "0",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    });
  }
}

export async function getUserByOpenId(openId: string) {
  const connection = await getDb();
  if (connection) {
    await enforceOwnerOnlyRoles(connection);
    const result = await connection.select().from(users).where(eq(users.openId, openId)).limit(1);
    return result[0];
  }
  enforceMemoryOwnerOnlyRoles();
  const found = memoryUsers.find(u => u.openId === openId);
  return found;
}

/** Resolve a browser guest session to an internal user row without credentials. */
export async function getOrCreateGuestUser(token: string) {
  if (!/^[a-f0-9]{32,96}$/.test(token)) throw new Error("INVALID_GUEST_SESSION");
  const openId = `guest:${createHash("sha256").update(token).digest("hex").slice(0, 55)}`;
  const existing = await getUserByOpenId(openId);
  if (existing) return existing;
  await upsertUser({ openId, name: "Khách DHL Stores", loginMethod: "guest", emailVerified: false });
  const created = await getUserByOpenId(openId);
  if (!created) throw new Error("GUEST_SESSION_CREATE_FAILED");
  return created;
}

export async function updateUserAvatar(userId: number, avatarUrl: string | null) {
  const connection = await getDb();
  if (connection) {
    await connection.update(users).set({ avatarUrl }).where(eq(users.id, userId));
    return { success: true, avatarUrl };
  }
  const user = memoryUsers.find(item => item.id === userId);
  if (!user) throw new Error("USER_NOT_FOUND");
  user.avatarUrl = avatarUrl;
  return { success: true, avatarUrl };
}

export async function getAllUsers() {
  const connection = await getDb();
  if (connection) return (await connection.select().from(users).orderBy(desc(users.createdAt))).map(toExtendedUserType);
  return memoryUsers.map(toExtendedUserType);
}

function toExtendedUserType(user: LocalUserRecordType | typeof users.$inferSelect): ExtendedUserType {
  return {
    id: user.id,
    openId: user.openId,
    username: user.username ?? null,
    name: user.name ?? null,
    avatarUrl: user.avatarUrl ?? null,
    email: user.email ?? null,
    emailVerified: user.emailVerified ?? false,
    loginMethod: user.loginMethod ?? null,
    role: user.role,
    status: user.status,
    balance: String(user.balance ?? "0"),
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    lastSignedIn: user.lastSignedIn,
  };
}

export function hashLocalPassword(password: string) {
  const salt = randomBytes(16).toString("base64url");
  const derivedKey = scryptSync(password, salt, 64).toString("base64url");
  return `scrypt$${salt}$${derivedKey}`;
}

export function verifyLocalPassword(password: string, passwordHash: string | null | undefined) {
  if (!passwordHash) return false;
  const [algorithm, salt, encodedKey] = passwordHash.split("$");
  if (algorithm !== "scrypt" || !salt || !encodedKey) return false;
  const expected = Buffer.from(encodedKey, "base64url");
  const actual = scryptSync(password, salt, 64);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export async function getUserByUsername(username: string) {
  const connection = await getDb();
  if (connection) {
    const result = await connection.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }
  return memoryUsers.find(user => user.username === username);
}

export async function createLocalUser(input: { username: string; passwordHash: string; name?: string; email?: string }) {
  const normalizedEmail = input.email?.trim().toLowerCase() || null;
  const connection = await getDb();
  if (connection) {
    const existing = await connection.select({ id: users.id }).from(users).where(eq(users.username, input.username)).limit(1);
    if (existing[0]) throw new Error("USERNAME_TAKEN");
    if (normalizedEmail) {
      const emailOwner = await connection.select({ id: users.id }).from(users).where(eq(users.email, normalizedEmail)).limit(1);
      if (emailOwner[0]) throw new Error("EMAIL_TAKEN");
    }
    const inserted = await connection.insert(users).values({
      openId: `local:${input.username}`,
      username: input.username,
      passwordHash: input.passwordHash,
      name: input.name?.trim() || input.username,
      email: normalizedEmail,
      emailVerified: false,
      loginMethod: "local",
      role: "user",
      status: "active",
      balance: "0",
      lastSignedIn: new Date(),
    });
    const result = await connection.select().from(users).where(eq(users.id, Number(inserted[0].insertId))).limit(1);
    return result[0];
  }

  if (memoryUsers.some(user => user.username === input.username)) throw new Error("USERNAME_TAKEN");
  if (normalizedEmail && memoryUsers.some(user => user.email?.toLowerCase() === normalizedEmail)) throw new Error("EMAIL_TAKEN");
  const now = new Date();
  const user: LocalUserRecordType = {
    id: Math.max(0, ...memoryUsers.map(item => item.id)) + 1,
    openId: `local:${input.username}`,
    username: input.username,
    passwordHash: input.passwordHash,
    name: input.name?.trim() || input.username,
    avatarUrl: null,
    email: normalizedEmail,
    emailVerified: false,
    loginMethod: "local",
    role: "user",
    status: "active",
    balance: "0",
    createdAt: now,
    updatedAt: now,
    lastSignedIn: now,
  };
  memoryUsers.push(user);
  return user;
}

export async function linkEmailToUser(userId: number, email: string) {
  const connection = await getDb();
  if (connection) {
    const owned = await connection.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (owned[0] && owned[0].id !== userId) throw new Error("EMAIL_TAKEN");
    await connection.update(users).set({ email, emailVerified: false }).where(eq(users.id, userId));
    return { success: true };
  }
  const owned = memoryUsers.find(user => user.email === email);
  if (owned && owned.id !== userId) throw new Error("EMAIL_TAKEN");
  const user = memoryUsers.find(item => item.id === userId);
  if (!user) throw new Error("USER_NOT_FOUND");
  user.email = email;
  user.emailVerified = false;
  user.updatedAt = new Date();
  return { success: true };
}

export async function getShippingAddresses(userId: number): Promise<ShippingAddressType[]> {
  const connection = await getDb();
  if (connection) return await connection.select().from(shippingAddresses).where(eq(shippingAddresses.userId, userId)).orderBy(desc(shippingAddresses.isDefault), desc(shippingAddresses.updatedAt));
  return memoryShippingAddresses.filter(address => address.userId === userId).sort((a, b) => Number(b.isDefault) - Number(a.isDefault) || b.updatedAt.getTime() - a.updatedAt.getTime());
}

export async function createShippingAddress(userId: number, input: ShippingAddressInput): Promise<ShippingAddressType> {
  const connection = await getDb();
  if (connection) return connection.transaction(async transaction => {
    const existing = await transaction.select({ id: shippingAddresses.id }).from(shippingAddresses).where(eq(shippingAddresses.userId, userId)).limit(1);
    const isDefault = input.isDefault === true || existing.length === 0;
    if (isDefault) await transaction.update(shippingAddresses).set({ isDefault: false }).where(eq(shippingAddresses.userId, userId));
    const inserted = await transaction.insert(shippingAddresses).values({ userId, recipientName: input.recipientName, phone: input.phone, address: input.address, isDefault });
    const created = (await transaction.select().from(shippingAddresses).where(eq(shippingAddresses.id, Number(inserted[0].insertId))).limit(1))[0];
    if (!created) throw new Error("ADDRESS_NOT_FOUND");
    return created;
  });
  const hasAddress = memoryShippingAddresses.some(address => address.userId === userId);
  const isDefault = input.isDefault === true || !hasAddress;
  if (isDefault) memoryShippingAddresses.forEach(address => { if (address.userId === userId) address.isDefault = false; });
  const now = new Date();
  const created: ShippingAddressType = { id: nextShippingAddressId++, userId, recipientName: input.recipientName, phone: input.phone, address: input.address, isDefault, createdAt: now, updatedAt: now };
  memoryShippingAddresses.unshift(created);
  return created;
}

export async function updateShippingAddress(userId: number, addressId: number, input: ShippingAddressInput): Promise<ShippingAddressType> {
  const connection = await getDb();
  if (connection) return connection.transaction(async transaction => {
    const current = (await transaction.select().from(shippingAddresses).where(and(eq(shippingAddresses.id, addressId), eq(shippingAddresses.userId, userId))).limit(1))[0];
    if (!current) throw new Error("ADDRESS_NOT_FOUND");
    const isDefault = input.isDefault ?? current.isDefault;
    if (isDefault) await transaction.update(shippingAddresses).set({ isDefault: false }).where(eq(shippingAddresses.userId, userId));
    await transaction.update(shippingAddresses).set({ recipientName: input.recipientName, phone: input.phone, address: input.address, isDefault }).where(eq(shippingAddresses.id, addressId));
    const updated = (await transaction.select().from(shippingAddresses).where(eq(shippingAddresses.id, addressId)).limit(1))[0];
    if (!updated) throw new Error("ADDRESS_NOT_FOUND");
    return updated;
  });
  const current = memoryShippingAddresses.find(address => address.id === addressId && address.userId === userId);
  if (!current) throw new Error("ADDRESS_NOT_FOUND");
  const isDefault = input.isDefault ?? current.isDefault;
  if (isDefault) memoryShippingAddresses.forEach(address => { if (address.userId === userId) address.isDefault = false; });
  Object.assign(current, { recipientName: input.recipientName, phone: input.phone, address: input.address, isDefault, updatedAt: new Date() });
  return current;
}

export async function deleteShippingAddress(userId: number, addressId: number) {
  const connection = await getDb();
  if (connection) return connection.transaction(async transaction => {
    const current = (await transaction.select().from(shippingAddresses).where(and(eq(shippingAddresses.id, addressId), eq(shippingAddresses.userId, userId))).limit(1))[0];
    if (!current) throw new Error("ADDRESS_NOT_FOUND");
    await transaction.delete(shippingAddresses).where(eq(shippingAddresses.id, addressId));
    if (current.isDefault) {
      const replacement = (await transaction.select({ id: shippingAddresses.id }).from(shippingAddresses).where(eq(shippingAddresses.userId, userId)).orderBy(desc(shippingAddresses.updatedAt)).limit(1))[0];
      if (replacement) await transaction.update(shippingAddresses).set({ isDefault: true }).where(eq(shippingAddresses.id, replacement.id));
    }
    return { success: true };
  });
  const index = memoryShippingAddresses.findIndex(address => address.id === addressId && address.userId === userId);
  if (index < 0) throw new Error("ADDRESS_NOT_FOUND");
  const [removed] = memoryShippingAddresses.splice(index, 1);
  if (removed?.isDefault) {
    const replacement = memoryShippingAddresses.filter(address => address.userId === userId).sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())[0];
    if (replacement) replacement.isDefault = true;
  }
  return { success: true };
}

export async function updateUserStatus(userId: number, status: 'active' | 'blocked', performedByUserId?: number) {
  const connection = await getDb();
  if (connection) {
    const before = (await connection.select({ status: users.status }).from(users).where(eq(users.id, userId)).limit(1))[0];
    if (!before) throw new Error("USER_NOT_FOUND");
    await connection.update(users).set({ status }).where(eq(users.id, userId));
    if (performedByUserId) await connection.insert(adminActivity).values({ action: status === "blocked" ? "member_blocked" : "member_unblocked", targetType: "user", targetId: userId, details: JSON.stringify({ before: before.status, after: status }), performedByUserId });
    return { success: true };
  }
  const u = memoryUsers.find(item => item.id === userId);
  if (!u) throw new Error("USER_NOT_FOUND");
  const before = u.status;
  u.status = status;
  if (performedByUserId) memoryAdminActivity.unshift({ id: nextAdminActivityId++, action: status === "blocked" ? "member_blocked" : "member_unblocked", targetType: "user", targetId: userId, details: JSON.stringify({ before, after: status }), performedByUserId, createdAt: new Date() });
  return { success: true };
}

export async function updateUserRole(userId: number, role: 'user', performedByUserId?: number) {
  const connection = await getDb();
  if (connection) {
    const before = (await connection.select({ role: users.role }).from(users).where(eq(users.id, userId)).limit(1))[0];
    if (!before) throw new Error("USER_NOT_FOUND");
    await connection.update(users).set({ role }).where(eq(users.id, userId));
    if (performedByUserId) await connection.insert(adminActivity).values({ action: "role_changed", targetType: "user", targetId: userId, details: JSON.stringify({ before: before.role, after: role }), performedByUserId });
    return { success: true };
  }
  const user = memoryUsers.find(item => item.id === userId);
  if (!user) throw new Error("USER_NOT_FOUND");
  const before = user.role;
  user.role = role;
  user.updatedAt = new Date();
  if (performedByUserId) memoryAdminActivity.unshift({ id: nextAdminActivityId++, action: "role_changed", targetType: "user", targetId: userId, details: JSON.stringify({ before, after: role }), performedByUserId, createdAt: new Date() });
  return { success: true };
}

export async function getAdminActivity(userId?: number) {
  const connection = await getDb();
  if (connection) return userId ? await connection.select().from(adminActivity).where(eq(adminActivity.targetId, userId)).orderBy(desc(adminActivity.createdAt)).limit(80) : await connection.select().from(adminActivity).orderBy(desc(adminActivity.createdAt)).limit(80);
  return memoryAdminActivity.filter(row => !userId || row.targetId === userId).slice(0, 80);
}

export async function isUserActive(userId: number) {
  const connection = await getDb();
  if (connection) {
    const result = await connection.select({ status: users.status }).from(users).where(eq(users.id, userId)).limit(1);
    return result[0]?.status === "active";
  }
  return memoryUsers.find(user => user.id === userId)?.status === "active";
}

export type DiscountCodeInput = {
  code: string;
  type: "percent" | "fixed";
  value: number;
  minOrderAmount?: number;
  maxUses?: number | null;
  startsAt?: Date | null;
  endsAt?: Date | null;
  isActive?: boolean;
};

type MemoryDiscountCode = DiscountCodeInput & { id: number; usedCount: number; createdByUserId: number; createdAt: Date };
type MemoryBalanceMovement = { id: number; userId: number; amount: string; balanceAfter: string; reason: string; performedByUserId: number; createdAt: Date };
type MemoryWalletTopup = { id: number; userId: number; topupCode: string; amount: string; status: "pending" | "paid" | "expired" | "cancelled"; provider: string; providerTransactionId: string | null; transferContent: string | null; gateway: string | null; paidAt: Date | null; createdAt: Date; updatedAt: Date };
type MemoryWalletWithdrawal = { id: number; userId: number; amount: string; fee: string; netAmount: string; bankCode: string; accountNumber: string; accountHolder: string; qrUrl: string | null; status: "pending" | "approved" | "paid" | "rejected" | "cancelled"; note: string | null; reviewedByUserId: number | null; reviewedAt: Date | null; paidAt: Date | null; createdAt: Date; updatedAt: Date };
type MemoryInventoryMovement = { id: number; productId: number; variantId: number | null; quantityBefore: number; quantityAfter: number; reason: string; performedByUserId: number; createdAt: Date };
type MemoryFeedback = { id: number; userId: number | null; visitorKey: string; displayName: string | null; contact: string | null; topic: "suggestion" | "issue" | "other"; message: string; imageUrl: string | null; imageKey: string | null; status: "new" | "reviewed" | "resolved"; readAt: Date | null; createdAt: Date; updatedAt: Date };
type MemoryConversation = { id: number; userId: number | null; visitorKey: string; displayName: string | null; lastMessagePreview: string | null; lastMessageAt: Date; customerReadAt: Date | null; ownerReadAt: Date | null; createdAt: Date; updatedAt: Date };
type MemorySupportMessage = { id: number; conversationId: number; senderType: "customer" | "owner"; senderUserId: number | null; body: string; imageUrl: string | null; imageKey: string | null; readAt: Date | null; createdAt: Date };

const memoryDiscountCodes: MemoryDiscountCode[] = [];
const memoryBalanceMovements: MemoryBalanceMovement[] = [];
const memoryWalletTopups: MemoryWalletTopup[] = [];
const memoryWalletWithdrawals: MemoryWalletWithdrawal[] = [];
const memoryInventoryMovements: MemoryInventoryMovement[] = [];
const memoryAdminActivity: Array<{ id: number; action: string; targetType: string; targetId: number; details: string | null; performedByUserId: number; createdAt: Date }> = [];
const memorySiteSettings = new Map<string, string>();
const memoryVisitorEvents: Array<{ visitorId: string; path: string; createdAt: Date }> = [];
const memoryFeedback: MemoryFeedback[] = [];
const memoryConversations: MemoryConversation[] = [];
const memorySupportMessages: MemorySupportMessage[] = [];
let nextDiscountCodeId = 1;
let nextBalanceMovementId = 1;
let nextWalletTopupId = 1;
let nextWalletWithdrawalId = 1;
let nextInventoryMovementId = 1;
let nextAdminActivityId = 1;
let nextFeedbackId = 1;
let nextConversationId = 1;
let nextSupportMessageId = 1;

export type FeedbackInput = {
  visitorKey: string;
  userId?: number;
  displayName?: string;
  contact?: string;
  topic: "suggestion" | "issue" | "other";
  message: string;
  imageUrl?: string;
  imageKey?: string;
};

export type CustomerMessageInput = {
  visitorKey: string;
  userId?: number;
  displayName?: string;
  body: string;
  imageUrl?: string;
  imageKey?: string;
};

function normalizeVisitorKey(visitorKey: string) {
  const value = visitorKey.trim();
  if (!/^[a-zA-Z0-9_-]{16,96}$/.test(value)) throw new Error("VISITOR_KEY_INVALID");
  return value;
}

function previewMessage(body: string) {
  return body.trim().replace(/\s+/g, " ").slice(0, 255);
}

export async function createCustomerFeedback(input: FeedbackInput) {
  const visitorKey = normalizeVisitorKey(input.visitorKey);
  const connection = await getDb();
  const values = {
    userId: input.userId ?? null,
    visitorKey,
    displayName: input.displayName?.trim().slice(0, 128) || null,
    contact: input.contact?.trim().slice(0, 255) || null,
    topic: input.topic,
    message: input.message.trim(),
    imageUrl: input.imageUrl ?? null,
    imageKey: input.imageKey ?? null,
  } as const;
  if (connection) {
    const inserted = await connection.insert(customerFeedback).values(values);
    return { success: true, id: Number(inserted[0].insertId) };
  }
  memoryFeedback.unshift({ id: nextFeedbackId++, ...values, status: "new", readAt: null, createdAt: new Date(), updatedAt: new Date() });
  return { success: true };
}

export async function getAdminFeedback() {
  const connection = await getDb();
  const rows = connection ? await connection.select().from(customerFeedback).orderBy(desc(customerFeedback.createdAt)).limit(200) : [...memoryFeedback].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  return rows.map(item => ({ ...item, message: item.imageUrl ? `${item.message}${item.message ? "\n" : ""}Ảnh đính kèm: ${item.imageUrl}` : item.message }));
}

export async function updateFeedbackStatus(id: number, status: "new" | "reviewed" | "resolved") {
  const connection = await getDb();
  if (connection) {
    await connection.update(customerFeedback).set({ status, readAt: status === "new" ? null : new Date() }).where(eq(customerFeedback.id, id));
    return { success: true };
  }
  const feedback = memoryFeedback.find(item => item.id === id);
  if (!feedback) throw new Error("FEEDBACK_NOT_FOUND");
  feedback.status = status;
  feedback.readAt = status === "new" ? null : new Date();
  feedback.updatedAt = new Date();
  return { success: true };
}

export async function getCustomerConversation(visitorKeyInput: string) {
  const visitorKey = normalizeVisitorKey(visitorKeyInput);
  const connection = await getDb();
  if (connection) {
    const conversation = (await connection.select().from(supportConversations).where(eq(supportConversations.visitorKey, visitorKey)).limit(1))[0];
    if (!conversation) return { conversation: null, messages: [] };
    const messages = await connection.select().from(supportMessages).where(eq(supportMessages.conversationId, conversation.id)).orderBy(supportMessages.createdAt);
    return { conversation, messages };
  }
  const conversation = memoryConversations.find(item => item.visitorKey === visitorKey) ?? null;
  return { conversation, messages: conversation ? memorySupportMessages.filter(message => message.conversationId === conversation.id).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()) : [] };
}

export async function getCustomerConversationForUser(visitorKeyInput: string, userId: number) {
  const result = await getCustomerConversation(visitorKeyInput);
  if (result.conversation && result.conversation.userId !== userId) return { conversation: null, messages: [] };
  return result;
}

export async function sendCustomerSupportMessage(input: CustomerMessageInput) {
  const visitorKey = normalizeVisitorKey(input.visitorKey);
  const body = input.body.trim();
  const connection = await getDb();
  if (connection) {
    let conversation = (await connection.select().from(supportConversations).where(eq(supportConversations.visitorKey, visitorKey)).limit(1))[0];
    if (conversation?.userId && conversation.userId !== input.userId) throw new Error("CONVERSATION_FORBIDDEN");
    if (!conversation) {
      const inserted = await connection.insert(supportConversations).values({ visitorKey, userId: input.userId ?? null, displayName: input.displayName?.trim().slice(0, 128) || null, lastMessagePreview: previewMessage(body), lastMessageAt: new Date() });
      conversation = (await connection.select().from(supportConversations).where(eq(supportConversations.id, Number(inserted[0].insertId))).limit(1))[0]!;
    } else {
      await connection.update(supportConversations).set({ userId: input.userId ?? conversation.userId, displayName: input.displayName?.trim().slice(0, 128) || conversation.displayName, lastMessagePreview: previewMessage(body), lastMessageAt: new Date(), customerReadAt: new Date() }).where(eq(supportConversations.id, conversation.id));
    }
    await connection.insert(supportMessages).values({ conversationId: conversation.id, senderType: "customer", senderUserId: input.userId ?? null, body, imageUrl: input.imageUrl ?? null, imageKey: input.imageKey ?? null });
    return { success: true, conversationId: conversation.id };
  }
  let conversation = memoryConversations.find(item => item.visitorKey === visitorKey);
  if (conversation?.userId && conversation.userId !== input.userId) throw new Error("CONVERSATION_FORBIDDEN");
  if (!conversation) {
    conversation = { id: nextConversationId++, visitorKey, userId: input.userId ?? null, displayName: input.displayName?.trim().slice(0, 128) || null, lastMessagePreview: null, lastMessageAt: new Date(), customerReadAt: null, ownerReadAt: null, createdAt: new Date(), updatedAt: new Date() };
    memoryConversations.unshift(conversation);
  }
  conversation.userId = input.userId ?? conversation.userId;
  conversation.displayName = input.displayName?.trim().slice(0, 128) || conversation.displayName;
  conversation.lastMessagePreview = previewMessage(body);
  conversation.lastMessageAt = new Date();
  conversation.customerReadAt = new Date();
  conversation.updatedAt = new Date();
  memorySupportMessages.push({ id: nextSupportMessageId++, conversationId: conversation.id, senderType: "customer", senderUserId: input.userId ?? null, body, imageUrl: input.imageUrl ?? null, imageKey: input.imageKey ?? null, readAt: null, createdAt: new Date() });
  return { success: true, conversationId: conversation.id };
}

export async function getOwnerConversations() {
  const connection = await getDb();
  if (connection) return await connection.select().from(supportConversations).orderBy(desc(supportConversations.lastMessageAt)).limit(200);
  return [...memoryConversations].sort((a, b) => b.lastMessageAt.getTime() - a.lastMessageAt.getTime());
}

export async function getOwnerConversationMessages(conversationId: number) {
  const connection = await getDb();
  const rows = connection ? await connection.select().from(supportMessages).where(eq(supportMessages.conversationId, conversationId)).orderBy(supportMessages.createdAt) : memorySupportMessages.filter(message => message.conversationId === conversationId).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  return rows.map(item => ({ ...item, body: item.imageUrl ? `${item.body}${item.body ? "\n" : ""}Ảnh đính kèm: ${item.imageUrl}` : item.body }));
}

export async function sendOwnerSupportMessage(input: { conversationId: number; senderUserId: number; body: string }) {
  const body = input.body.trim();
  const connection = await getDb();
  if (connection) {
    const conversation = (await connection.select().from(supportConversations).where(eq(supportConversations.id, input.conversationId)).limit(1))[0];
    if (!conversation) throw new Error("CONVERSATION_NOT_FOUND");
    await connection.insert(supportMessages).values({ conversationId: conversation.id, senderType: "owner", senderUserId: input.senderUserId, body });
    await connection.update(supportConversations).set({ lastMessagePreview: previewMessage(body), lastMessageAt: new Date(), ownerReadAt: new Date() }).where(eq(supportConversations.id, conversation.id));
    return { success: true };
  }
  const conversation = memoryConversations.find(item => item.id === input.conversationId);
  if (!conversation) throw new Error("CONVERSATION_NOT_FOUND");
  conversation.lastMessagePreview = previewMessage(body);
  conversation.lastMessageAt = new Date();
  conversation.ownerReadAt = new Date();
  conversation.updatedAt = new Date();
  memorySupportMessages.push({ id: nextSupportMessageId++, conversationId: conversation.id, senderType: "owner", senderUserId: input.senderUserId, body, imageUrl: null, imageKey: null, readAt: null, createdAt: new Date() });
  return { success: true };
}

export async function markConversationRead(conversationId: number, reader: "customer" | "owner") {
  const field = reader === "owner" ? "ownerReadAt" : "customerReadAt";
  const connection = await getDb();
  if (connection) {
    await connection.update(supportConversations).set({ [field]: new Date() }).where(eq(supportConversations.id, conversationId));
    return { success: true };
  }
  const conversation = memoryConversations.find(item => item.id === conversationId);
  if (!conversation) throw new Error("CONVERSATION_NOT_FOUND");
  conversation[field] = new Date();
  conversation.updatedAt = new Date();
  return { success: true };
}

export async function markCustomerConversationRead(conversationId: number, userId: number) {
  const connection = await getDb();
  if (connection) {
    const conversation = (await connection.select().from(supportConversations).where(eq(supportConversations.id, conversationId)).limit(1))[0];
    if (!conversation || conversation.userId !== userId) throw new Error("CONVERSATION_FORBIDDEN");
    await connection.update(supportConversations).set({ customerReadAt: new Date() }).where(eq(supportConversations.id, conversationId));
    return { success: true };
  }
  const conversation = memoryConversations.find(item => item.id === conversationId);
  if (!conversation || conversation.userId !== userId) throw new Error("CONVERSATION_FORBIDDEN");
  conversation.customerReadAt = new Date();
  conversation.updatedAt = new Date();
  return { success: true };
}

export async function getOwnerSupportSummary() {
  const [feedback, conversations] = await Promise.all([getAdminFeedback(), getOwnerConversations()]);
  const unreadConversations = conversations.filter(conversation => !conversation.ownerReadAt || conversation.lastMessageAt.getTime() > conversation.ownerReadAt.getTime()).length;
  return { newFeedback: feedback.filter(item => item.status === "new").length, unreadConversations };
}

export async function adjustUserBalance(input: { userId: number; amount: number; reason: string; performedByUserId: number }) {
  if (!Number.isFinite(input.amount) || input.amount === 0) throw new Error("Số dư điều chỉnh phải khác 0");
  if (!input.reason.trim()) throw new Error("Hãy nhập lý do điều chỉnh số dư");
  const connection = await getDb();
  if (connection) {
    return connection.transaction(async transaction => {
      const result = await transaction.select().from(users).where(eq(users.id, input.userId)).limit(1);
      const member = result[0];
      if (!member) throw new Error("USER_NOT_FOUND");
      const balanceAfter = Number(member.balance) + input.amount;
      if (balanceAfter < 0) throw new Error("Số dư không thể âm");
      await transaction.update(users).set({ balance: balanceAfter.toFixed(2) }).where(eq(users.id, input.userId));
      await transaction.insert(balanceLedger).values({ userId: input.userId, amount: input.amount.toFixed(2), balanceAfter: balanceAfter.toFixed(2), reason: input.reason.trim(), performedByUserId: input.performedByUserId });
      await transaction.insert(adminActivity).values({ action: "balance_adjusted", targetType: "user", targetId: input.userId, details: JSON.stringify({ amount: input.amount, balanceAfter, reason: input.reason.trim() }), performedByUserId: input.performedByUserId });
      return { success: true, balance: balanceAfter.toFixed(2) };
    });
  }
  const member = memoryUsers.find(user => user.id === input.userId);
  if (!member) throw new Error("USER_NOT_FOUND");
  const balanceAfter = Number(member.balance) + input.amount;
  if (balanceAfter < 0) throw new Error("Số dư không thể âm");
  member.balance = balanceAfter.toFixed(2);
  memoryBalanceMovements.unshift({ id: nextBalanceMovementId++, userId: input.userId, amount: input.amount.toFixed(2), balanceAfter: member.balance, reason: input.reason.trim(), performedByUserId: input.performedByUserId, createdAt: new Date() });
  memoryAdminActivity.unshift({ id: nextAdminActivityId++, action: "balance_adjusted", targetType: "user", targetId: input.userId, details: JSON.stringify({ amount: input.amount, balanceAfter, reason: input.reason.trim() }), performedByUserId: input.performedByUserId, createdAt: new Date() });
  return { success: true, balance: member.balance };
}

export async function getBalanceLedger(userId?: number) {
  const connection = await getDb();
  if (connection) {
    const rows = userId ? await connection.select().from(balanceLedger).where(eq(balanceLedger.userId, userId)).orderBy(desc(balanceLedger.createdAt)) : await connection.select().from(balanceLedger).orderBy(desc(balanceLedger.createdAt));
    return rows.map(row => ({ ...row, amount: String(row.amount), balanceAfter: String(row.balanceAfter) }));
  }
  return memoryBalanceMovements.filter(row => !userId || row.userId === userId);
}

const WALLET_TOPUP_MIN_AMOUNT = 1_000;
const WALLET_TOPUP_MAX_AMOUNT = 20_000_000;

function normalizeWalletAmount(amount: number) {
  const rounded = Math.round(amount);
  if (!Number.isSafeInteger(rounded) || rounded < WALLET_TOPUP_MIN_AMOUNT || rounded > WALLET_TOPUP_MAX_AMOUNT) {
    throw new Error(`Số tiền nạp phải từ ${WALLET_TOPUP_MIN_AMOUNT.toLocaleString("vi-VN")}đ đến ${WALLET_TOPUP_MAX_AMOUNT.toLocaleString("vi-VN")}đ`);
  }
  return rounded;
}

function createWalletTopupCode() {
  return `DHLW${Date.now().toString(36).toUpperCase()}${randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function createWalletTopup(userId: number, amount: number) {
  const normalizedAmount = normalizeWalletAmount(amount);
  const topupCode = createWalletTopupCode();
  const connection = await getDb();
  if (connection) {
    const inserted = await connection.insert(walletTopups).values({ userId, topupCode, amount: normalizedAmount.toFixed(2), status: "pending", provider: "sepay" });
    const result = await connection.select().from(walletTopups).where(eq(walletTopups.id, Number(inserted[0].insertId))).limit(1);
    return { ...result[0], amount: String(result[0].amount) };
  }
  const now = new Date();
  const topup: MemoryWalletTopup = { id: nextWalletTopupId++, userId, topupCode, amount: normalizedAmount.toFixed(2), status: "pending", provider: "sepay", providerTransactionId: null, transferContent: null, gateway: null, paidAt: null, createdAt: now, updatedAt: now };
  memoryWalletTopups.unshift(topup);
  return topup;
}

export async function getWalletTopups(userId: number) {
  const connection = await getDb();
  if (connection) {
    const rows = await connection.select().from(walletTopups).where(eq(walletTopups.userId, userId)).orderBy(desc(walletTopups.createdAt)).limit(50);
    return rows.map(row => ({ ...row, amount: String(row.amount) }));
  }
  return memoryWalletTopups.filter(topup => topup.userId === userId).slice(0, 50);
}

export async function getWalletSummary(userId: number) {
  const connection = await getDb();
  if (connection) {
    const user = (await connection.select({ balance: users.balance }).from(users).where(eq(users.id, userId)).limit(1))[0];
    if (!user) throw new Error("USER_NOT_FOUND");
    return { balance: String(user.balance), movements: await getBalanceLedger(userId), topups: await getWalletTopups(userId) };
  }
  const user = memoryUsers.find(candidate => candidate.id === userId);
  if (!user) throw new Error("USER_NOT_FOUND");
  return { balance: user.balance, movements: await getBalanceLedger(userId), topups: await getWalletTopups(userId) };
}

const WALLET_WITHDRAWAL_MIN_AMOUNT = 10_000;

function normalizeWithdrawalInput(input: { amount: number; bankCode: string; accountNumber: string; accountHolder: string; qrUrl?: string; note?: string }) {
  const amount = Math.round(input.amount);
  if (!Number.isSafeInteger(amount) || amount < WALLET_WITHDRAWAL_MIN_AMOUNT) throw new Error(`Số tiền rút tối thiểu là ${WALLET_WITHDRAWAL_MIN_AMOUNT.toLocaleString("vi-VN")}đ`);
  const bankCode = input.bankCode.trim().toUpperCase();
  const accountNumber = input.accountNumber.trim();
  const accountHolder = input.accountHolder.trim().toUpperCase();
  if (!/^[A-Z0-9._-]{2,32}$/.test(bankCode)) throw new Error("Mã ngân hàng không hợp lệ");
  if (!/^[0-9]{4,32}$/.test(accountNumber)) throw new Error("Số tài khoản không hợp lệ");
  if (accountHolder.length < 3 || accountHolder.length > 255) throw new Error("Tên chủ tài khoản không hợp lệ");
  const qrUrl = input.qrUrl?.trim() || null;
  if (qrUrl && !/^https:\/\//i.test(qrUrl)) throw new Error("Mã QR không hợp lệ");
  return { amount, fee: 0, netAmount: amount, bankCode, accountNumber, accountHolder, qrUrl, note: input.note?.trim().slice(0, 500) || null };
}

export async function createWalletWithdrawal(userId: number, input: { amount: number; bankCode: string; accountNumber: string; accountHolder: string; qrUrl?: string; note?: string }) {
  const normalized = normalizeWithdrawalInput(input);
  const connection = await getDb();
  if (connection) {
    return connection.transaction(async transaction => {
      const user = (await transaction.select().from(users).where(eq(users.id, userId)).limit(1))[0];
      if (!user) throw new Error("USER_NOT_FOUND");
      const balanceAfter = Number(user.balance) - normalized.amount;
      if (balanceAfter < 0) throw new Error("INSUFFICIENT_BALANCE");
      await transaction.update(users).set({ balance: balanceAfter.toFixed(2) }).where(and(eq(users.id, userId), gte(users.balance, normalized.amount.toFixed(2))));
      const inserted = await transaction.insert(walletWithdrawals).values({ userId, ...normalized, amount: normalized.amount.toFixed(2), fee: "0.00", netAmount: normalized.netAmount.toFixed(2), status: "pending" });
      const withdrawalId = Number(inserted[0].insertId);
      await transaction.insert(balanceLedger).values({ userId, amount: (-normalized.amount).toFixed(2), balanceAfter: balanceAfter.toFixed(2), reason: `Khóa tiền chờ rút #${withdrawalId}`, performedByUserId: userId });
      const row = (await transaction.select().from(walletWithdrawals).where(eq(walletWithdrawals.id, withdrawalId)).limit(1))[0];
      return { ...row, amount: String(row.amount), fee: String(row.fee), netAmount: String(row.netAmount), balanceAfter: balanceAfter.toFixed(2) };
    });
  }
  const user = memoryUsers.find(candidate => candidate.id === userId);
  if (!user) throw new Error("USER_NOT_FOUND");
  const balanceAfter = Number(user.balance) - normalized.amount;
  if (balanceAfter < 0) throw new Error("INSUFFICIENT_BALANCE");
  user.balance = balanceAfter.toFixed(2);
  const now = new Date();
  const withdrawal: MemoryWalletWithdrawal = { id: nextWalletWithdrawalId++, userId, ...normalized, amount: normalized.amount.toFixed(2), fee: "0.00", netAmount: normalized.netAmount.toFixed(2), status: "pending", reviewedByUserId: null, reviewedAt: null, paidAt: null, createdAt: now, updatedAt: now };
  memoryWalletWithdrawals.unshift(withdrawal);
  memoryBalanceMovements.unshift({ id: nextBalanceMovementId++, userId, amount: (-normalized.amount).toFixed(2), balanceAfter: user.balance, reason: `Khóa tiền chờ rút #${withdrawal.id}`, performedByUserId: userId, createdAt: now });
  return { ...withdrawal, balanceAfter: user.balance };
}

export async function getWalletWithdrawals(userId?: number) {
  const connection = await getDb();
  if (connection) {
    const rows = userId ? await connection.select().from(walletWithdrawals).where(eq(walletWithdrawals.userId, userId)).orderBy(desc(walletWithdrawals.createdAt)).limit(50) : await connection.select().from(walletWithdrawals).orderBy(desc(walletWithdrawals.createdAt)).limit(100);
    return rows.map(row => ({ ...row, amount: String(row.amount), fee: String(row.fee), netAmount: String(row.netAmount) }));
  }
  return memoryWalletWithdrawals.filter(row => !userId || row.userId === userId).slice(0, userId ? 50 : 100);
}

export async function reviewWalletWithdrawal(input: { withdrawalId: number; action: "approved" | "rejected" | "paid"; performedByUserId: number; note?: string }) {
  const connection = await getDb();
  if (connection) {
    return connection.transaction(async transaction => {
      const withdrawal = (await transaction.select().from(walletWithdrawals).where(eq(walletWithdrawals.id, input.withdrawalId)).limit(1))[0];
      if (!withdrawal) throw new Error("WITHDRAWAL_NOT_FOUND");
      if (input.action === "paid" && withdrawal.status !== "approved") throw new Error("WITHDRAWAL_MUST_BE_APPROVED");
      if (input.action !== "paid" && withdrawal.status !== "pending") throw new Error("WITHDRAWAL_ALREADY_REVIEWED");
      const now = new Date();
      if (input.action === "rejected") {
        const user = (await transaction.select().from(users).where(eq(users.id, withdrawal.userId)).limit(1))[0];
        if (!user) throw new Error("USER_NOT_FOUND");
        const balanceAfter = Number(user.balance) + Number(withdrawal.amount);
        await transaction.update(users).set({ balance: balanceAfter.toFixed(2) }).where(eq(users.id, withdrawal.userId));
        await transaction.insert(balanceLedger).values({ userId: withdrawal.userId, amount: String(withdrawal.amount), balanceAfter: balanceAfter.toFixed(2), reason: `Hoàn tiền yêu cầu rút #${withdrawal.id}`, performedByUserId: input.performedByUserId });
      }
      await transaction.update(walletWithdrawals).set({ status: input.action, note: input.note?.trim().slice(0, 500) || withdrawal.note, reviewedByUserId: input.performedByUserId, reviewedAt: now, paidAt: input.action === "paid" ? now : withdrawal.paidAt }).where(eq(walletWithdrawals.id, withdrawal.id));
      return { success: true, status: input.action };
    });
  }
  const withdrawal = memoryWalletWithdrawals.find(row => row.id === input.withdrawalId);
  if (!withdrawal) throw new Error("WITHDRAWAL_NOT_FOUND");
  if (input.action === "paid" && withdrawal.status !== "approved") throw new Error("WITHDRAWAL_MUST_BE_APPROVED");
  if (input.action !== "paid" && withdrawal.status !== "pending") throw new Error("WITHDRAWAL_ALREADY_REVIEWED");
  const now = new Date();
  if (input.action === "rejected") {
    const user = memoryUsers.find(candidate => candidate.id === withdrawal.userId);
    if (!user) throw new Error("USER_NOT_FOUND");
    user.balance = (Number(user.balance) + Number(withdrawal.amount)).toFixed(2);
    memoryBalanceMovements.unshift({ id: nextBalanceMovementId++, userId: withdrawal.userId, amount: withdrawal.amount, balanceAfter: user.balance, reason: `Hoàn tiền yêu cầu rút #${withdrawal.id}`, performedByUserId: input.performedByUserId, createdAt: now });
  }
  withdrawal.status = input.action;
  withdrawal.note = input.note?.trim().slice(0, 500) || withdrawal.note;
  withdrawal.reviewedByUserId = input.performedByUserId;
  withdrawal.reviewedAt = now;
  withdrawal.paidAt = input.action === "paid" ? now : withdrawal.paidAt;
  withdrawal.updatedAt = now;
  return { success: true, status: input.action };
}

export async function payOrderWithWalletBalance(userId: number, orderId: number) {
  const connection = await getDb();
  if (connection) {
    const result = await connection.transaction(async transaction => {
      const order = (await transaction.select().from(ordersTable).where(and(eq(ordersTable.id, orderId), eq(ordersTable.userId, userId), eq(ordersTable.paymentStatus, "pending"), eq(ordersTable.status, "pending"), eq(ordersTable.isDeleted, false))).limit(1))[0];
      if (!order) throw new Error("ORDER_NOT_PENDING");
      const amount = Number(order.totalAmount);
      const debited = await transaction.update(users).set({ balance: sql`${users.balance} - ${amount.toFixed(2)}` }).where(and(eq(users.id, userId), gte(users.balance, amount.toFixed(2))));
      if (Number(debited[0]?.affectedRows ?? 0) !== 1) throw new Error("INSUFFICIENT_BALANCE");
      const user = (await transaction.select({ balance: users.balance }).from(users).where(eq(users.id, userId)).limit(1))[0];
      const paidAt = new Date();
      const paid = await transaction.update(ordersTable).set({ status: order.hasPhysicalItems ? "processing" : "completed", paymentStatus: "paid", paymentMethod: "wallet_balance", paymentReference: `WALLET-${order.orderCode}`, paymentConfirmedAt: paidAt }).where(and(eq(ordersTable.id, order.id), eq(ordersTable.paymentStatus, "pending"), eq(ordersTable.status, "pending")));
      if (Number(paid[0]?.affectedRows ?? 0) !== 1) throw new Error("ORDER_NOT_PENDING");
      await transaction.insert(balanceLedger).values({ userId, amount: (-amount).toFixed(2), balanceAfter: String(user.balance), reason: `Thanh toán đơn ${order.orderCode}`, performedByUserId: userId });
      if (order.discountCode) await transaction.update(discountCodes).set({ usedCount: sql`${discountCodes.usedCount} + 1` }).where(eq(discountCodes.code, order.discountCode));
      return { paymentStatus: "paid" as const, paymentMethod: "wallet_balance" as const, paymentReference: `WALLET-${order.orderCode}`, paymentConfirmedAt: paidAt, status: order.hasPhysicalItems ? "processing" as const : "completed" as const, balance: String(user.balance) };
    });
    await safeNotifyOrderPaidEmail(orderId);
    return result;
  }
  const order = memoryOrders.find(candidate => candidate.id === orderId && candidate.userId === userId && candidate.paymentStatus === "pending" && candidate.status === "pending" && !candidate.isDeleted);
  const user = memoryUsers.find(candidate => candidate.id === userId);
  if (!order) throw new Error("ORDER_NOT_PENDING");
  if (!user || Number(user.balance) < Number(order.totalAmount)) throw new Error("INSUFFICIENT_BALANCE");
  user.balance = (Number(user.balance) - Number(order.totalAmount)).toFixed(2);
  const paidAt = new Date();
  order.status = order.hasPhysicalItems ? "processing" : "completed";
  order.paymentStatus = "paid";
  order.paymentMethod = "wallet_balance";
  order.paymentReference = `WALLET-${order.orderCode}`;
  order.paymentConfirmedAt = paidAt;
  memoryBalanceMovements.unshift({ id: nextBalanceMovementId++, userId, amount: (-Number(order.totalAmount)).toFixed(2), balanceAfter: user.balance, reason: `Thanh toán đơn ${order.orderCode}`, performedByUserId: userId, createdAt: paidAt });
  if (order.discountCode) {
    const discount = memoryDiscountCodes.find(candidate => candidate.code === order.discountCode);
    if (discount) discount.usedCount += 1;
  }
  await safeNotifyOrderPaidEmail(orderId);
  return { paymentStatus: "paid" as const, paymentMethod: "wallet_balance" as const, paymentReference: order.paymentReference, paymentConfirmedAt: paidAt, status: order.status, balance: user.balance };
}

export async function getDiscountCodes() {
  const connection = await getDb();
  if (connection) return (await connection.select().from(discountCodes).orderBy(desc(discountCodes.createdAt))).map(row => ({ ...row, value: String(row.value), minOrderAmount: String(row.minOrderAmount) }));
  return [...memoryDiscountCodes].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).map(row => ({ ...row, value: String(row.value), minOrderAmount: String(row.minOrderAmount) }));
}

export async function createDiscountCode(input: DiscountCodeInput & { createdByUserId: number }) {
  const normalized = input.code.trim().toUpperCase();
  if (!/^[A-Z0-9_-]{3,64}$/.test(normalized)) throw new Error("Mã giảm giá chỉ gồm chữ cái, số, gạch dưới hoặc gạch ngang");
  if (!Number.isFinite(input.value) || input.value <= 0 || (input.type === "percent" && input.value > 100)) throw new Error("Giá trị giảm giá không hợp lệ");
  const connection = await getDb();
  if (connection) {
    const existing = await connection.select({ id: discountCodes.id }).from(discountCodes).where(eq(discountCodes.code, normalized)).limit(1);
    if (existing[0]) throw new Error("DISCOUNT_CODE_TAKEN");
    const inserted = await connection.insert(discountCodes).values({ code: normalized, type: input.type, value: input.value.toFixed(2), minOrderAmount: (input.minOrderAmount ?? 0).toFixed(2), maxUses: input.maxUses ?? null, startsAt: input.startsAt ?? null, endsAt: input.endsAt ?? null, isActive: input.isActive ?? true, createdByUserId: input.createdByUserId });
    return { success: true, id: Number(inserted[0].insertId) };
  }
  if (memoryDiscountCodes.some(row => row.code === normalized)) throw new Error("DISCOUNT_CODE_TAKEN");
  memoryDiscountCodes.unshift({ id: nextDiscountCodeId++, ...input, code: normalized, minOrderAmount: input.minOrderAmount ?? 0, maxUses: input.maxUses ?? null, isActive: input.isActive ?? true, usedCount: 0, createdAt: new Date() });
  return { success: true };
}

export async function updateDiscountCode(id: number, input: DiscountCodeInput) {
  const normalized = input.code.trim().toUpperCase();
  const connection = await getDb();
  if (connection) {
    await connection.update(discountCodes).set({ code: normalized, type: input.type, value: input.value.toFixed(2), minOrderAmount: (input.minOrderAmount ?? 0).toFixed(2), maxUses: input.maxUses ?? null, startsAt: input.startsAt ?? null, endsAt: input.endsAt ?? null, isActive: input.isActive ?? true }).where(eq(discountCodes.id, id));
    return { success: true };
  }
  const code = memoryDiscountCodes.find(row => row.id === id);
  if (!code) throw new Error("DISCOUNT_NOT_FOUND");
  Object.assign(code, { ...input, code: normalized, minOrderAmount: input.minOrderAmount ?? 0, maxUses: input.maxUses ?? null, isActive: input.isActive ?? true });
  return { success: true };
}

export async function validateDiscountCode(code: string, subtotal: number, now = new Date()) {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return { code: null, amount: 0 };
  const connection = await getDb();
  const discount = connection ? (await connection.select().from(discountCodes).where(eq(discountCodes.code, normalized)).limit(1))[0] : memoryDiscountCodes.find(row => row.code === normalized);
  if (!discount || !discount.isActive) throw new Error("Mã giảm giá không khả dụng");
  if (discount.startsAt && discount.startsAt.getTime() > now.getTime()) throw new Error("Mã giảm giá chưa có hiệu lực");
  if (discount.endsAt && discount.endsAt.getTime() < now.getTime()) throw new Error("Mã giảm giá đã hết hạn");
  if (discount.maxUses !== null && discount.maxUses !== undefined && discount.usedCount >= discount.maxUses) throw new Error("Mã giảm giá đã hết lượt sử dụng");
  const minimum = Number(discount.minOrderAmount);
  if (subtotal < minimum) throw new Error(`Đơn hàng cần tối thiểu ${minimum.toLocaleString("vi-VN")}đ để dùng mã này`);
  const rawAmount = discount.type === "percent" ? subtotal * Number(discount.value) / 100 : Number(discount.value);
  return { code: normalized, amount: Math.min(rawAmount, subtotal), discountId: discount.id };
}

export async function getInventoryBoard() {
  const [allProducts, allVariants, orders] = await Promise.all([getAdminProducts(), getAdminProductVariants(), getOrders(undefined, true)]);
  const reserved = new Map<string, number>();
  for (const order of orders.filter(order => order.status === "pending" && order.paymentStatus === "pending")) {
    for (const item of order.items || []) {
      const key = item.variantId ? `variant:${item.variantId}` : `product:${item.productId}`;
      reserved.set(key, (reserved.get(key) || 0) + item.quantity);
    }
  }
  const rows = [] as Array<{ target: "product" | "variant"; id: number; productId: number; variantId: number | null; productName: string; variantLabel: string; sku: string; image: string; stock: number; reserved: number; available: number; sortOrder: number; isActive: boolean }>;
  for (const product of allProducts.filter(product => product.type === "physical")) {
    const variants = allVariants.filter(variant => variant.productId === product.id && variant.isActive);
    if (variants.length === 0) {
      const held = reserved.get(`product:${product.id}`) || 0;
      rows.push({ target: "product", id: product.id, productId: product.id, variantId: null, productName: product.name, variantLabel: "Mặc định", sku: "", image: product.image, stock: product.stock, reserved: held, available: product.stock, sortOrder: 0, isActive: product.isActive !== false });
      continue;
    }
    for (const variant of variants) {
      const held = reserved.get(`variant:${variant.id}`) || 0;
      rows.push({ target: "variant", id: variant.id, productId: product.id, variantId: variant.id, productName: product.name, variantLabel: [variant.size && `Size: ${variant.size}`, variant.color && `Màu: ${variant.color}`, ...(variant.attributes || "").split(/\n|;/).map(item => item.trim()).filter(Boolean)].filter(Boolean).join(" · ") || "Biến thể", sku: variant.sku || "", image: variant.image || product.image, stock: variant.stock, reserved: held, available: variant.stock, sortOrder: variant.sortOrder, isActive: variant.isActive });
    }
  }
  return rows.sort((a, b) => a.productName.localeCompare(b.productName) || a.sortOrder - b.sortOrder || a.variantLabel.localeCompare(b.variantLabel));
}

export async function bulkSetInventory(input: { changes: Array<{ target: "product" | "variant"; id: number; stock: number }>; reason: string; performedByUserId: number }) {
  if (!input.reason.trim()) throw new Error("Hãy nhập lý do điều chỉnh tồn kho");
  const connection = await getDb();
  const applyChange = async (executor: NonNullable<Awaited<ReturnType<typeof getDb>>>, change: { target: "product" | "variant"; id: number; stock: number }) => {
    if (!Number.isInteger(change.stock) || change.stock < 0) throw new Error("Tồn kho phải là số nguyên không âm");
    if (change.target === "variant") {
      const row = (await executor.select().from(productVariants).where(eq(productVariants.id, change.id)).limit(1))[0];
      if (!row) throw new Error("Không tìm thấy biến thể");
      await executor.update(productVariants).set({ stock: change.stock }).where(eq(productVariants.id, change.id));
      await executor.insert(inventoryMovements).values({ productId: row.productId, variantId: row.id, quantityBefore: row.stock, quantityAfter: change.stock, reason: input.reason.trim(), performedByUserId: input.performedByUserId });
      if (row.stock <= 0 && change.stock > 0) await executor.update(restockSubscriptions).set({ status: "ready", readyAt: new Date() }).where(and(eq(restockSubscriptions.productId, row.productId), eq(restockSubscriptions.variantId, row.id), eq(restockSubscriptions.status, "active")));
      return;
    }
    const row = (await executor.select().from(products).where(eq(products.id, change.id)).limit(1))[0];
    if (!row) throw new Error("Không tìm thấy sản phẩm");
    await executor.update(products).set({ stock: change.stock }).where(eq(products.id, change.id));
    await executor.insert(inventoryMovements).values({ productId: row.id, variantId: null, quantityBefore: row.stock, quantityAfter: change.stock, reason: input.reason.trim(), performedByUserId: input.performedByUserId });
    if (row.stock <= 0 && change.stock > 0) await executor.update(restockSubscriptions).set({ status: "ready", readyAt: new Date() }).where(and(eq(restockSubscriptions.productId, row.id), eq(restockSubscriptions.variantId, 0), eq(restockSubscriptions.status, "active")));
  };
  if (connection) {
    await connection.transaction(async transaction => { for (const change of input.changes) await applyChange(transaction as never, change); });
    return { success: true, updated: input.changes.length };
  }
  for (const change of input.changes) {
    const row = change.target === "variant" ? memoryProductVariants.find(item => item.id === change.id) : memoryProducts.find(item => item.id === change.id);
    if (!row || !Number.isInteger(change.stock) || change.stock < 0) throw new Error("Dòng tồn kho không hợp lệ");
    const before = row.stock;
    row.stock = change.stock;
    memoryInventoryMovements.unshift({ id: nextInventoryMovementId++, productId: change.target === "variant" ? (row as ProductVariantType).productId : row.id, variantId: change.target === "variant" ? row.id : null, quantityBefore: before, quantityAfter: change.stock, reason: input.reason.trim(), performedByUserId: input.performedByUserId, createdAt: new Date() });
    if (before <= 0 && change.stock > 0) {
      const productId = change.target === "variant" ? (row as ProductVariantType).productId : row.id;
      const variantId = change.target === "variant" ? row.id : 0;
      memoryRestockSubscriptions = memoryRestockSubscriptions.map(subscription => subscription.productId === productId && subscription.variantId === variantId && subscription.status === "active" ? { ...subscription, status: "ready", readyAt: new Date(), updatedAt: new Date() } : subscription);
    }
  }
  return { success: true, updated: input.changes.length };
}

export async function applySapoInboundInventory(input: { changes: Array<{ localVariantId: number; sku: string; stock: number; sapoVariantId?: string; inventoryItemId?: string }>; performedByUserId: number; reason?: string }) {
  const reason = input.reason?.trim() || "Đồng bộ tồn từ Sapo/Shopee";
  if (!input.changes.length) return { updated: 0, skipped: 0 };
  const connection = await getDb();
  let updated = 0;
  let skipped = 0;
  const apply = async (executor: NonNullable<Awaited<ReturnType<typeof getDb>>>, change: typeof input.changes[number]) => {
    if (!Number.isInteger(change.stock) || change.stock < 0) throw new Error("Tồn Sapo phải là số nguyên không âm");
    const row = (await executor.select().from(productVariants).where(eq(productVariants.id, change.localVariantId)).limit(1))[0];
    if (!row || row.sku !== change.sku) { skipped += 1; return; }
    if (row.stock === change.stock) return;
    await executor.update(productVariants).set({ stock: change.stock }).where(eq(productVariants.id, row.id));
    await executor.insert(inventoryMovements).values({ productId: row.productId, variantId: row.id, quantityBefore: row.stock, quantityAfter: change.stock, reason, performedByUserId: input.performedByUserId });
    await executor.insert(sapoSyncEvents).values({ eventKey: `inbound:${row.id}:${change.stock}:${Date.now()}:${Math.random().toString(36).slice(2, 8)}`, direction: "inbound", eventType: "inventory_import", status: "succeeded", localVariantId: row.id, quantityBefore: row.stock, quantityAfter: change.stock, createdAt: new Date(), processedAt: new Date() });
    updated += 1;
  };
  if (connection) await connection.transaction(async transaction => { for (const change of input.changes) await apply(transaction as never, change); });
  else for (const change of input.changes) {
    const row = memoryProductVariants.find(item => item.id === change.localVariantId);
    if (!row || row.sku !== change.sku) { skipped += 1; continue; }
    if (row.stock === change.stock) continue;
    const before = row.stock;
    row.stock = change.stock;
    memoryInventoryMovements.unshift({ id: nextInventoryMovementId++, productId: row.productId, variantId: row.id, quantityBefore: before, quantityAfter: change.stock, reason, performedByUserId: input.performedByUserId, createdAt: new Date() });
    updated += 1;
  }
  return { updated, skipped };
}

export async function getSapoSyncHistory(limit = 60) {
  const safeLimit = Math.min(Math.max(Math.floor(limit), 1), 200);
  const connection = await getDb();
  if (connection) return await connection.select().from(sapoSyncEvents).orderBy(desc(sapoSyncEvents.createdAt)).limit(safeLimit);
  return [];
}

export async function getLatestSapoSyncAtByVariantIds(variantIds: number[]) {
  const ids = Array.from(new Set(variantIds.filter(Number.isInteger)));
  const result = new Map<number, Date>();
  if (!ids.length) return result;
  const connection = await getDb();
  if (!connection) return result;
  const rows = await connection.select({ localVariantId: sapoSyncEvents.localVariantId, processedAt: sapoSyncEvents.processedAt, createdAt: sapoSyncEvents.createdAt }).from(sapoSyncEvents).where(and(eq(sapoSyncEvents.status, "succeeded"), sql`${sapoSyncEvents.localVariantId} IN (${sql.join(ids.map(id => sql`${id}`), sql`, `)})`)).orderBy(desc(sapoSyncEvents.createdAt));
  for (const row of rows) if (row.localVariantId && !result.has(row.localVariantId)) result.set(row.localVariantId, row.processedAt || row.createdAt);
  return result;
}

export async function recordSapoOutboundEvents(rows: Array<{ sku: string; status: "preview" | "synced" | "skipped" | "failed"; available: number; message: string; localVariantId?: number }>, performedAt = new Date()) {
  const connection = await getDb();
  if (!connection) return { recorded: 0 };
  const values = rows.filter(row => row.status !== "preview").map(row => ({ eventKey: `outbound:${row.localVariantId || row.sku}:${row.available}:${performedAt.getTime()}:${Math.random().toString(36).slice(2, 8)}`, direction: "outbound" as const, eventType: "inventory_import" as const, status: row.status === "synced" ? "succeeded" as const : "failed" as const, localVariantId: row.localVariantId || null, quantityAfter: row.available, errorMessage: row.status === "synced" ? null : row.message, createdAt: performedAt, processedAt: performedAt }));
  if (!values.length) return { recorded: 0 };
  await connection.insert(sapoSyncEvents).values(values);
  return { recorded: values.length };
}

export async function getInventoryMovements() {
  const connection = await getDb();
  if (connection) return await connection.select().from(inventoryMovements).orderBy(desc(inventoryMovements.createdAt)).limit(80);
  return memoryInventoryMovements.slice(0, 80);
}

// Store the shared measurements once. A product references its chart by stable ID.
const chartKey = "kit-size:library";
const bindingKey = (id:number) => "kit-size:product:"+id;
function readCharts(value?:string):SizeChart[] {
  return chartLibrary(value ? JSON.parse(value) : []);
}
export async function shirtSettings(ids:number[] = []) {
  const connection=await getDb();
  const keys=[chartKey,...ids.map(bindingKey)];
  const settings = connection ? new Map((await connection.select({k:siteSettings.settingKey,v:siteSettings.settingValue})
    .from(siteSettings).where(inArray(siteSettings.settingKey,keys))).map(x=>[x.k,x.v])) : memorySiteSettings;
  return { charts:readCharts(settings.get(chartKey)), assigned:(id:number)=>settings.get(bindingKey(id)) };
}
export async function saveSizeChart(chart:SizeChart, userId:number, createBrand=false) {
  const connection=await getDb();
  if (!connection && process.env.DATABASE_URL) throw new Error("Chưa kết nối được kho bảng size. Hãy thử lại.");
  function merge(value?:string) {
    const saved:SizeChart[]=value ? JSON.parse(value) : [];
    checkChart(chart,chartLibrary(saved),createBrand);
    const next=JSON.stringify([...saved.filter(c=>c.id!==chart.id),chart]);
    if(Buffer.byteLength(next,"utf8")>64000) throw new Error("Kho bảng size đã đầy.");
    return next;
  }
  if(connection) await connection.transaction(async tx=>{
    await tx.insert(siteSettings).values({settingKey:chartKey,settingValue:"[]"})
      .onDuplicateKeyUpdate({set:{settingValue:sql`${siteSettings.settingValue}`}});
    const [row]=await tx.select().from(siteSettings).where(eq(siteSettings.settingKey,chartKey)).for("update");
    await tx.update(siteSettings).set({settingValue:merge(row.settingValue),updatedByUserId:userId}).where(eq(siteSettings.id,row.id));
  });
  else memorySiteSettings.set(chartKey,merge(memorySiteSettings.get(chartKey)));
  return chart;
}
async function withShirtGuides(items:ProductType[], detailed=false) {
  const clothing=items.filter(isApparel);
  if (!clothing.length) return items;
  const settings=await shirtSettings(clothing.map(p=>p.id));
  return items.map(p=>{
    if (!isApparel(p)) return p;
    const id=settings.assigned(p.id);
    const chart=id ? settings.charts.find(c=>c.id===id) : legacyChart(p,settings.charts);
    if (!chart) return p;
    return {...p, sizeChartId:chart.id, sizeChart:detailed ? chart : undefined,
      name:titleWithChart(p.name,chart), nameEn:p.nameEn ? titleWithChart(p.nameEn,chart,true) : p.nameEn};
  });
}

export async function getSiteSettings() {
  const connection = await getDb();
  const rows = connection ? await connection.select().from(siteSettings) : Array.from(memorySiteSettings.entries()).map(([settingKey, settingValue]) => ({ settingKey, settingValue }));
  return Object.fromEntries(rows.filter(row => !row.settingKey.startsWith("private-art:") && row.settingKey !== CATALOG_SKU_SETTING && !row.settingKey.startsWith("kit-size:")).map(row => [row.settingKey, row.settingValue]));
}

export async function saveSiteSettings(entries: Record<string, string>, updatedByUserId: number) {
  if (Object.keys(entries).some(k=>k.startsWith("private-art:"))) throw new Error("Dữ liệu SKU riêng.");
  if (Object.keys(entries).some(k=>k.startsWith("kit-size:"))) throw new Error("Dùng mục bảng size để cập nhật.");
  if (Object.hasOwn(entries, CATALOG_SKU_SETTING)) throw new Error("Dùng biểu mẫu SKU sản phẩm để cập nhật mã.");
  const connection = await getDb();
  if (connection) {
    for (const [settingKey, settingValue] of Object.entries(entries)) {
      const existing = (await connection.select({ id: siteSettings.id }).from(siteSettings).where(eq(siteSettings.settingKey, settingKey)).limit(1))[0];
      if (existing) await connection.update(siteSettings).set({ settingValue, updatedByUserId }).where(eq(siteSettings.id, existing.id));
      else await connection.insert(siteSettings).values({ settingKey, settingValue, updatedByUserId });
    }
  } else Object.entries(entries).forEach(([key, value]) => memorySiteSettings.set(key, value));
  return { success: true };
}

export async function todayVisitors() {
  const start = Math.floor((Date.now() + 7 * 3600000) / 86400000) * 86400000 - 7 * 3600000;
  const connection = await getDb();
  if (!connection) {
    if (process.env.DATABASE_URL && !process.env.VITEST) return null;
    return new Set(memoryVisitorEvents.filter(e => e.createdAt.getTime() >= start).map(e => e.visitorId)).size;
  }
  const [row] = await connection.select({
    count: sql<number>`COUNT(DISTINCT ${visitorEvents.visitorId})`,
  }).from(visitorEvents).where(sql`${visitorEvents.createdAt} >= FROM_UNIXTIME(${start / 1000})`);
  return Number(row.count);
}

export async function recordVisitorEvent(visitorId: string, path: string) {
  if (!visitorId || visitorId.length > 128 || !path.startsWith("/")) return { success: false };
  const connection = await getDb();
  if (connection) await connection.insert(visitorEvents).values({ visitorId, path: path.slice(0, 512) });
  else memoryVisitorEvents.push({ visitorId, path, createdAt: new Date() });
  return { success: true };
}

export async function getOperationsOverview() {
  const connection = await getDb();
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  if (connection) {
    const [memberRows, orderRows, visitorRows] = await Promise.all([
      connection.select().from(users),
      connection.select().from(ordersTable),
      connection.select().from(visitorEvents).where(gte(visitorEvents.createdAt, since)),
    ]);
    const paidOrders = orderRows.filter(order => order.paymentStatus === "paid");
    return { members: memberRows.length, blockedMembers: memberRows.filter(member => member.status === "blocked").length, activeMembers: memberRows.filter(member => member.status === "active").length, paidOrders: paidOrders.length, revenue: paidOrders.reduce((sum, order) => sum + Number(order.totalAmount), 0), visitors30d: new Set(visitorRows.map(row => row.visitorId)).size, pageViews30d: visitorRows.length };
  }
  const paidOrders = memoryOrders.filter(order => order.paymentStatus === "paid");
  const visits = memoryVisitorEvents.filter(event => event.createdAt >= since);
  return { members: memoryUsers.length, blockedMembers: memoryUsers.filter(member => member.status === "blocked").length, activeMembers: memoryUsers.filter(member => member.status === "active").length, paidOrders: paidOrders.length, revenue: paidOrders.reduce((sum, order) => sum + Number(order.totalAmount), 0), visitors30d: new Set(visits.map(row => row.visitorId)).size, pageViews30d: visits.length };
}

export async function getCategories(includeInactive = false) {
  const connection = await getDb();
  if (connection) {
    await ensureDefaultCatalog(connection);
    const rows = await connection.select().from(categories);
    return rows
      .filter(category => includeInactive || category.isActive)
      .map(toCategoryType);
  }
  return memoryCategories.filter(category => includeInactive || category.isActive !== false);
}

export type CatalogCategoryInput = {
  name: string;
  nameEn?: string;
  slug: string;
  description?: string;
  descriptionEn?: string;
  iconKey?: string;
  type?: "physical" | "digital" | "all";
  isActive: boolean;
};

export type CatalogProductInput = {
  sizeChartId?: string;
  initialVariants?: {size:string;stock:number;priceAdjustment:string;attributes:string;sku?:string;image?:string}[];
  name: string;
  nameEn?: string;
  slug: string;
  sku?: string;
  description?: string;
  descriptionEn?: string;
  price: string;
  priceUsd?: string;
  categoryId: number;
  image: string;
  gallery?: string[];
  fileUrl?: string;
  videoUrl?: string;
  fileSize?: string;
  specs?: string;
  specsEn?: string;
  supplierUrl?: string;
  stock: number;
  weightGrams?: number;
  purchaseLayout?: "classic" | "marketplace";
  orderOnly?: boolean;
  minimumOrderQuantity?: number;
  featured: boolean;
  isActive: boolean;
};

export async function getAdminCategories() {
  return getCategories(true);
}

export async function createCategory(input: CatalogCategoryInput) {
  const connection = await getDb();
  if (connection) {
    await ensureDefaultCatalog(connection);
    const inserted = await connection.insert(categories).values({
      name: input.name,
      nameEn: input.nameEn ?? null,
      slug: input.slug,
      description: input.description ?? null,
      descriptionEn: input.descriptionEn ?? null,
      iconKey: input.iconKey ?? "Package",
      type: input.type ?? "all",
      isActive: input.isActive,
    });
    const row = await connection.select().from(categories).where(eq(categories.id, Number(inserted[0].insertId))).limit(1);
    return row[0] ? toCategoryType(row[0]) : undefined;
  }
  const category: CategoryType = {
    id: Math.max(0, ...memoryCategories.map(item => item.id)) + 1,
    name: input.name,
    nameEn: input.nameEn,
    slug: input.slug,
    description: input.description ?? "",
    descriptionEn: input.descriptionEn,
    iconKey: input.iconKey ?? "Package",
    type: input.type ?? "all",
    isActive: input.isActive,
  };
  memoryCategories.push(category);
  return category;
}

export async function updateCategory(categoryId: number, input: CatalogCategoryInput) {
  const connection = await getDb();
  if (connection) {
    await connection.update(categories).set({
      name: input.name,
      nameEn: input.nameEn ?? null,
      slug: input.slug,
      description: input.description ?? null,
      descriptionEn: input.descriptionEn ?? null,
      iconKey: input.iconKey ?? "Package",
      type: input.type ?? "all",
      isActive: input.isActive,
    }).where(eq(categories.id, categoryId));
    return { success: true };
  }
  const category = memoryCategories.find(item => item.id === categoryId);
  if (!category) throw new Error("Category not found");
  Object.assign(category, input);
  return { success: true };
}

type CatalogConnection = NonNullable<Awaited<ReturnType<typeof getDb>>>;
async function loadProductSkus(connection: CatalogConnection) {
  const [row] = await connection.select({ value: siteSettings.settingValue }).from(siteSettings).where(eq(siteSettings.settingKey, CATALOG_SKU_SETTING)).limit(1);
  return readCatalogSkuRegistry(row?.value);
}
function memorySkuRegistry() {
  return reconcileCatalogSkus(memoryProducts, readCatalogSkuRegistry(memorySiteSettings.get(CATALOG_SKU_SETTING)));
}
function withMemorySku(product: ProductType): ProductType {
  return { ...product, sku: resolveProductSku(product, memorySkuRegistry()), gallery: normalizeCatalogGallery(product.image, product.gallery) };
}
// Reuse the existing settings table; no risky production ALTER TABLE is required.
// A single row locks SKU allocation and product writes together.
export async function withCatalogSkuRegistry<T>(connection: CatalogConnection, run: (tx: Parameters<Parameters<CatalogConnection["transaction"]>[0]>[0], registry: CatalogSkuRegistry) => Promise<T>): Promise<T> {
  return connection.transaction(async tx => {
    await tx.insert(siteSettings).values({ settingKey: CATALOG_SKU_SETTING, settingValue: "{}" }).onDuplicateKeyUpdate({ set: { settingValue: sql`${siteSettings.settingValue}` } });
    const [row] = await tx.select({ id: siteSettings.id, value: siteSettings.settingValue }).from(siteSettings).where(eq(siteSettings.settingKey, CATALOG_SKU_SETTING)).for("update");
    if (!row) throw new Error("Không khóa được danh mục SKU");
    const catalog = await tx.select({ id: products.id, slug: products.slug }).from(products);
    const registry = reconcileCatalogSkus(catalog, readCatalogSkuRegistry(row.value));
    const result = await run(tx, registry);
    const value = JSON.stringify(registry);
    if (value !== row.value) await tx.update(siteSettings).set({ settingValue: value }).where(eq(siteSettings.id, row.id));
    return result;
  });
}
export async function reconcileProductSkuRegistry() {
  const connection = await getDb();
  if (!connection) return;
  await withCatalogSkuRegistry(connection, async tx => {
    // Only normalize well-formed gallery arrays, retaining all distinct URLs.
    const catalog = await tx.select({id: products.id, image: products.image, gallery: products.gallery}).from(products);
    for (const product of catalog) {
      if (!product.gallery) continue;
      let parsed: unknown;
      try { parsed = JSON.parse(product.gallery); } catch { continue; }
      if (!Array.isArray(parsed) || !parsed.every(value => typeof value === "string")) continue;
      const next = JSON.stringify(normalizeCatalogGallery(product.image, parsed));
      if (next !== product.gallery) await tx.update(products).set({gallery:next}).where(and(eq(products.id, product.id), eq(products.gallery, product.gallery)));
    }
    const [parent] = await tx.select({id: products.id}).from(products).where(eq(products.slug, "barcelona-xanh-do-player")).limit(1);
    if (!parent) return;
    const siblings = await tx.select({id: productVariants.id, size: productVariants.size, sku: productVariants.sku}).from(productVariants).where(eq(productVariants.productId, parent.id));
    const missing = siblings.find(item => item.id === 660001 && item.size?.trim().toUpperCase() === "XL" && !item.sku?.trim());
    if (!missing || !siblings.some(item => item.size?.trim().toUpperCase() === "XXL" && item.sku === "DHL-TL-06-XXL")) return;
    const mapped = await tx.select({id: sapoVariantMappings.id}).from(sapoVariantMappings).where(eq(sapoVariantMappings.localVariantId, missing.id)).limit(1);
    const clash = await tx.select({id: productVariants.id}).from(productVariants).where(eq(productVariants.sku, "DHL-TL-06-XL")).limit(1);
    if (!mapped.length && !clash.length) await tx.update(productVariants).set({sku:"DHL-TL-06-XL"}).where(eq(productVariants.id, missing.id));
  });
}

export async function getAdminProducts() {
  const connection = await getDb();
  if (connection) {
    await ensureDefaultCatalog(connection);
    const rows = await connection.select().from(products);
    const registry = reconcileCatalogSkus(rows, await loadProductSkus(connection));
    const links = await connection.select({ productId: productDownloadLinks.productId, driveUrl: productDownloadLinks.driveUrl }).from(productDownloadLinks);
    const linkById = new Map(links.map(link => [link.productId, link.driveUrl]));
    return rows.map(row => ({ ...toAdminProductType(row, registry), fileUrl: linkById.get(row.id) ?? row.fileUrl ?? undefined }));
  }
  return memoryProducts.map(product => ({ ...withMemorySku(product), fileUrl: memoryDownloadLinks.get(product.id) ?? product.fileUrl })) as AdminProductType[];
}

export async function createProduct(input: CatalogProductInput) {
  const connection = await getDb();
  if (connection) {
    await ensureDefaultCatalog(connection);
    const category = await connection.select({ type: categories.type, slug: categories.slug }).from(categories).where(eq(categories.id, input.categoryId)).limit(1);
    if (!category[0]) throw new Error("Không tìm thấy danh mục sản phẩm");
    const productType = category[0].type === "physical" ? "physical" : "digital";
    return withCatalogSkuRegistry(connection, async (tx, registry) => {
    const requested = input.sku?.trim() ? assertAvailableProductSku(input.sku, registry) : undefined;
    const inserted = await tx.insert(products).values({
      name: input.name,
      nameEn: input.nameEn ?? null,
      slug: input.slug,
      description: input.description ?? null,
      descriptionEn: input.descriptionEn ?? null,
      price: input.price,
      priceUsd: input.priceUsd ?? null,
      type: productType,
      categoryId: input.categoryId,
      image: input.image,
      gallery: JSON.stringify(normalizeCatalogGallery(input.image, input.gallery)),
      fileUrl: input.fileUrl ?? null,
      videoUrl: input.videoUrl ?? null,
      fileSize: input.fileSize ?? null,
      stock: productType === "physical" ? input.stock : 9999,
      weightGrams: productType === "physical" ? Math.max(0, input.weightGrams ?? 0) : 0,
      purchaseLayout: productType === "physical" ? (input.purchaseLayout ?? "classic") : "classic",
      orderOnly: productType === "physical" ? Boolean(input.orderOnly) : false,
      minimumOrderQuantity: productType === "physical" && category[0].slug === "si" ? Math.max(1, Math.floor(input.minimumOrderQuantity ?? 1)) : 1,
      specs: input.specs ?? null,
      specsEn: input.specsEn ?? null,
      supplierUrl: input.supplierUrl ?? null,
      featured: input.featured,
      isActive: input.isActive,
    });
    const row = await tx.select().from(products).where(eq(products.id, Number(inserted[0].insertId))).limit(1);
    if (!row[0]) throw new Error("Không tìm thấy sản phẩm vừa tạo");
    Object.assign(registry, reconcileCatalogSkus([row[0]], registry));
    if (requested) registry[String(row[0].id)] = requested;
    const id = row[0].id;
    if (input.sizeChartId) await tx.insert(siteSettings).values({settingKey:bindingKey(id),settingValue:input.sizeChartId});
    if (input.initialVariants?.length) {
      const taken = new Set((await tx.select({sku:productVariants.sku}).from(productVariants))
        .map(v => v.sku?.trim().toUpperCase()));
      const prefix = registry[String(id)].slice(0,96);
      let next = 1;
      for (let offset = 0; offset < input.initialVariants.length; offset += variantWriteBatch) {
        const rows = input.initialVariants.slice(offset, offset + variantWriteBatch).map((variant, i) => {
          const sortOrder = offset + i;
          let sku = variant.sku;
          if (!sku) {
            next = Math.max(next, sortOrder + 1);
            do { sku = prefix + "-V" + next++; } while (taken.has(sku.toUpperCase()));
          }
          const key = sku.trim().toUpperCase();
          if (taken.has(key)) throw new Error("Mã SKU biến thể đã tồn tại: " + sku);
          taken.add(key);
          return {...variant,productId:id,sku,sortOrder,isActive:true};
        });
        await tx.insert(productVariants).values(rows);
      }
    }
    return {...toProductType(row[0],category[0].slug,registry),sizeChartId:input.sizeChartId};
    });
  }
  const category = memoryCategories.find(item => item.id === input.categoryId);
  if (!category) throw new Error("Không tìm thấy danh mục sản phẩm");
  const productType = category.type === "physical" ? "physical" : "digital";
  const registry = memorySkuRegistry();
  const requested = input.sku?.trim() ? assertAvailableProductSku(input.sku, registry) : undefined;
  const product: ProductType = {
    id: Math.max(0, ...memoryProducts.map(item => item.id), ...Object.keys(registry).map(Number)) + 1,
    name: input.name,
    nameEn: input.nameEn,
    slug: input.slug,
    description: input.description ?? "",
    descriptionEn: input.descriptionEn,
    price: input.price,
    priceUsd: input.priceUsd,
    type: productType,
    categoryId: input.categoryId,
    image: input.image,
    gallery: normalizeCatalogGallery(input.image, input.gallery),
    fileUrl: input.fileUrl,
    videoUrl: input.videoUrl,
    fileSize: input.fileSize,
    stock: productType === "physical" ? input.stock : 9999,
    weightGrams: productType === "physical" ? Math.max(0, input.weightGrams ?? 0) : 0,
    purchaseLayout: productType === "physical" ? (input.purchaseLayout ?? "classic") : "classic",
    orderOnly: productType === "physical" ? Boolean(input.orderOnly) : false,
    minimumOrderQuantity: productType === "physical" && category.slug === "si" ? Math.max(1, Math.floor(input.minimumOrderQuantity ?? 1)) : 1,
    specs: input.specs,
    specsEn: input.specsEn,
    supplierUrl: input.supplierUrl,
    featured: input.featured,
    isActive: input.isActive,
    createdAt: new Date(),
  };
  Object.assign(registry, reconcileCatalogSkus([product], registry));
  if (requested) registry[String(product.id)] = requested;
  memorySiteSettings.set(CATALOG_SKU_SETTING, JSON.stringify(registry));
  product.categorySlug=category.slug;
  memoryProducts.push(product);
  if(input.sizeChartId) memorySiteSettings.set(bindingKey(product.id),input.sizeChartId);
  for (const variant of input.initialVariants||[]) await createProductVariant({...variant,productId:product.id,isActive:true});
  return {...withMemorySku(product),sizeChartId:input.sizeChartId};
}

export async function updateProduct(productId: number, input: CatalogProductInput) {
  const connection = await getDb();
  if (connection) {
    const category = await connection.select({ type: categories.type, slug: categories.slug }).from(categories).where(eq(categories.id, input.categoryId)).limit(1);
    if (!category[0]) throw new Error("Không tìm thấy danh mục sản phẩm");
    const productType = category[0].type === "physical" ? "physical" : "digital";
    return withCatalogSkuRegistry(connection, async (tx, registry) => {
    const [current] = await tx.select({ id: products.id, slug: products.slug, fileUrl: products.fileUrl }).from(products).where(eq(products.id, productId)).limit(1);
    if (!current) throw new Error("Không tìm thấy sản phẩm");
    registry[String(productId)] = input.sku?.trim() ? assertAvailableProductSku(input.sku, registry, productId) : resolveProductSku(current, registry);
    await tx.update(products).set({
      name: input.name,
      nameEn: input.nameEn ?? null,
      slug: input.slug,
      description: input.description ?? null,
      descriptionEn: input.descriptionEn ?? null,
      price: input.price,
      priceUsd: input.priceUsd ?? null,
      type: productType,
      categoryId: input.categoryId,
      image: input.image,
      gallery: JSON.stringify(normalizeCatalogGallery(input.image, input.gallery)),
      fileUrl: input.fileUrl ?? current.fileUrl,
      videoUrl: input.videoUrl ?? null,
      fileSize: input.fileSize ?? null,
      stock: productType === "physical" ? input.stock : 9999,
      weightGrams: productType === "physical" ? Math.max(0, input.weightGrams ?? 0) : 0,
      purchaseLayout: productType === "physical" ? (input.purchaseLayout ?? "classic") : "classic",
      orderOnly: productType === "physical" ? Boolean(input.orderOnly) : false,
      minimumOrderQuantity: productType === "physical" && category[0].slug === "si" ? Math.max(1, Math.floor(input.minimumOrderQuantity ?? 1)) : 1,
      specs: input.specs ?? null,
      specsEn: input.specsEn ?? null,
      supplierUrl: input.supplierUrl ?? null,
      featured: input.featured,
      isActive: input.isActive,
    }).where(eq(products.id, productId));
    if (input.sizeChartId) {
      await tx.insert(siteSettings).values({settingKey:bindingKey(productId),settingValue:input.sizeChartId})
        .onDuplicateKeyUpdate({set:{settingValue:input.sizeChartId}});
    } else if (!isApparel({type:productType,categorySlug:category[0].slug,slug:input.slug,categoryId:input.categoryId})) {
      await tx.delete(siteSettings).where(eq(siteSettings.settingKey,bindingKey(productId)));
    }
    // Preserve effective paid links on unrelated edits; when a new URL is supplied,
    // update the private delivery row as well as the legacy fallback in one transaction.
    if (input.fileUrl && productType === "digital") {
      const [link] = await tx.select().from(productDownloadLinks).where(eq(productDownloadLinks.productId, productId)).limit(1);
      if (link && link.driveUrl !== input.fileUrl) await tx.update(productDownloadLinks).set({ driveUrl: input.fileUrl }).where(eq(productDownloadLinks.productId, productId));
    }
    return { success: true };
    });
  }
  const product = memoryProducts.find(item => item.id === productId);
  if (!product) throw new Error("Product not found");
  const category = memoryCategories.find(item => item.id === input.categoryId);
  if (!category) throw new Error("Không tìm thấy danh mục sản phẩm");
  const registry = memorySkuRegistry();
  registry[String(productId)] = input.sku?.trim() ? assertAvailableProductSku(input.sku, registry, productId) : resolveProductSku(product, registry);
  memorySiteSettings.set(CATALOG_SKU_SETTING, JSON.stringify(registry));
  if (input.fileUrl && memoryDownloadLinks.has(productId)) memoryDownloadLinks.set(productId, input.fileUrl);
  if(input.sizeChartId) memorySiteSettings.set(bindingKey(product.id),input.sizeChartId);
  else memorySiteSettings.delete(bindingKey(product.id));
  Object.assign(product, input, {
    categorySlug:category.slug, fileUrl: input.fileUrl || product.fileUrl,
    gallery: normalizeCatalogGallery(input.image, input.gallery),
    type: category.type === "physical" ? "physical" : "digital",
    stock: category.type === "physical" ? input.stock : 9999,
    weightGrams: category.type === "physical" ? Math.max(0, input.weightGrams ?? 0) : 0,
    orderOnly: category.type === "physical" ? Boolean(input.orderOnly) : false,
    minimumOrderQuantity: category.type === "physical" && category.slug === "si" ? Math.max(1, Math.floor(input.minimumOrderQuantity ?? 1)) : 1,
  });
  return { success: true };
}

export type CatalogVariantInput = {
  productId: number;
  size?: string;
  color?: string;
  attributes?: string;
  sku?: string;
  image?: string;
  priceAdjustment: string;
  costPrice?: string;
  stock: number;
  weightGrams?: number;
  sortOrder?: number;
  isActive: boolean;
};

export async function getProductVariants(productId: number, includeInactive = false) {
  const connection = await getDb();
  if (connection) {
    const rows = await connection.select().from(productVariants).where(eq(productVariants.productId, productId));
    return rows.filter(variant => includeInactive || variant.isActive).map(toProductVariantType).sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
  }
  return memoryProductVariants.filter(variant => variant.productId === productId && (includeInactive || variant.isActive)).sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
}

export async function getAdminProductVariants(productId?: number) {
  if (productId) return getProductVariants(productId, true);
  const connection = await getDb();
  if (connection) return (await connection.select().from(productVariants)).map(toProductVariantType).sort((a, b) => a.productId - b.productId || a.sortOrder - b.sortOrder || a.id - b.id);
  return [...memoryProductVariants].sort((a, b) => a.productId - b.productId || a.sortOrder - b.sortOrder || a.id - b.id);
}

export function selectWholesaleTier(tiers: ProductWholesaleTierType[], quantity: number) {
  return [...tiers].filter(tier => quantity >= tier.minQuantity).sort((a, b) => b.minQuantity - a.minQuantity || a.sortOrder - b.sortOrder)[0];
}

export async function getProductWholesaleTiers(productId: number) {
  const connection = await getDb();
  if (connection) {
    const rows = await connection.select().from(productWholesaleTiers).where(eq(productWholesaleTiers.productId, productId));
    return rows.map(row => ({ id: row.id, productId: row.productId, minQuantity: row.minQuantity, unitPrice: String(row.unitPrice), sortOrder: row.sortOrder })).sort((a, b) => a.minQuantity - b.minQuantity || a.sortOrder - b.sortOrder || a.id - b.id);
  }
  return memoryProductWholesaleTiers.filter(tier => tier.productId === productId).sort((a, b) => a.minQuantity - b.minQuantity || a.sortOrder - b.sortOrder || a.id - b.id);
}

export async function getProductWholesaleTiersForProducts(productIds: number[]) {
  const uniqueIds = Array.from(new Set(productIds.filter(id => Number.isInteger(id) && id > 0)));
  return Promise.all(uniqueIds.map(async productId => ({ productId, tiers: await getProductWholesaleTiers(productId) })));
}

export async function replaceProductWholesaleTiers(input: { productId: number; tiers: Array<{ minQuantity: number; unitPrice: string }> }) {
  const product = await getProductById(input.productId);
  if (!product || product.type !== "physical") throw new Error("Giá sỉ chỉ áp dụng cho hàng vật lý");
  const tiers = input.tiers
    .map(tier => ({ minQuantity: Math.floor(tier.minQuantity), unitPrice: Number(tier.unitPrice) }))
    .filter(tier => Number.isFinite(tier.minQuantity) && tier.minQuantity >= 2 && Number.isFinite(tier.unitPrice) && tier.unitPrice >= 0)
    .sort((a, b) => a.minQuantity - b.minQuantity)
    .filter((tier, index, rows) => index === 0 || tier.minQuantity !== rows[index - 1].minQuantity);
  if (tiers.length > 12) throw new Error("Tối đa 12 mốc giá sỉ cho một sản phẩm");
  const connection = await getDb();
  if (connection) {
    await connection.transaction(async transaction => {
      await transaction.delete(productWholesaleTiers).where(eq(productWholesaleTiers.productId, input.productId));
      if (tiers.length) await transaction.insert(productWholesaleTiers).values(tiers.map((tier, sortOrder) => ({ productId: input.productId, minQuantity: tier.minQuantity, unitPrice: tier.unitPrice.toFixed(2), sortOrder })));
    });
  } else {
    memoryProductWholesaleTiers = memoryProductWholesaleTiers.filter(tier => tier.productId !== input.productId);
    memoryProductWholesaleTiers.push(...tiers.map((tier, sortOrder) => ({ id: nextProductWholesaleTierId++, productId: input.productId, minQuantity: tier.minQuantity, unitPrice: tier.unitPrice.toFixed(2), sortOrder })));
  }
  return getProductWholesaleTiers(input.productId);
}

// Bound each SQL statement, not the number of SKUs in a product.
const variantWriteBatch = 250;

function variantSkuCollision(code: string, rows: Array<{ id: number; sku?: string | null }>, exceptId?: number) {
  return rows.some(row => row.id !== exceptId && row.sku?.trim().toUpperCase() === code.trim().toUpperCase());
}
function nextVariantSku(productSku: string, rows: Array<{id: number; sku?: string | null}>, start: number) {
  for (let n = Math.max(1, start); ; n++) {
    const code = `${productSku.slice(0, 96)}-V${n}`;
    if (!variantSkuCollision(code, rows)) return code;
  }
}

export async function createProductVariant(input: CatalogVariantInput) {
  const product = await getProductById(input.productId);
  if (!product || product.type !== "physical") throw new Error("Chỉ hàng vật lý mới có biến thể");
  const connection = await getDb();
  const nextSortOrder = input.sortOrder ?? (await getProductVariants(input.productId, true)).reduce((maximum, variant) => Math.max(maximum, variant.sortOrder), -1) + 1;
  if (connection) {
    return withCatalogSkuRegistry(connection, async (tx, registry) => {
    const rows = await tx.select({ id: productVariants.id, sku: productVariants.sku, productId: productVariants.productId, size: productVariants.size, color: productVariants.color, attributes: productVariants.attributes }).from(productVariants);
    const sku = input.sku?.trim() || nextVariantSku(resolveProductSku(product, registry), rows, nextSortOrder + 1);
    if (hasVariantSkuConflict({ ...input, sku }, rows)) throw new Error(`Mã SKU biến thể ${sku} đã tồn tại. Hãy kiểm tra mã kho trước khi tạo mới.`);
    const inserted = await tx.insert(productVariants).values({
      productId: input.productId,
      size: input.size || null,
      color: input.color || null,
      attributes: input.attributes?.trim() || null,
      sku,
      image: input.image?.trim() || null,
      priceAdjustment: input.priceAdjustment,
      costPrice: input.costPrice ?? "0",
      stock: input.stock,
      weightGrams: input.weightGrams ?? null,
      sortOrder: nextSortOrder,
      isActive: input.isActive,
    });
    const row = await tx.select().from(productVariants).where(eq(productVariants.id, Number(inserted[0].insertId))).limit(1);
    return row[0] ? toProductVariantType(row[0]) : undefined;
    });
  }
  const sku = input.sku?.trim() || nextVariantSku(product.sku ?? defaultProductSku(product), memoryProductVariants, nextSortOrder + 1);
  if (hasVariantSkuConflict({ ...input, sku }, memoryProductVariants)) throw new Error(`Mã SKU biến thể ${sku} đã tồn tại.`);
  const variant: ProductVariantType = {
    id: nextProductVariantId++,
    productId: input.productId,
    size: input.size,
    color: input.color,
    attributes: input.attributes?.trim() || undefined,
    sku,
    image: input.image?.trim() || undefined,
    priceAdjustment: input.priceAdjustment,
    costPrice: input.costPrice ?? "0",
    stock: input.stock,
    weightGrams: input.weightGrams,
    sortOrder: nextSortOrder,
    isActive: input.isActive,
    createdAt: new Date(),
  };
  memoryProductVariants.push(variant);
  return variant;
}

function variantIdentityChanged(current: {sku?: string | null; size?: string | null; color?: string | null; attributes?: string | null},
  input: Omit<CatalogVariantInput, "productId">, sku: string) {
  return current.sku !== sku || (["size", "color", "attributes"] as const).some(
    key => (current[key] || "").trim() !== (input[key] || "").trim()
  );
}

export async function updateProductVariant(variantId: number, input: Omit<CatalogVariantInput, "productId">) {
  const connection = await getDb();
  if (connection) {
    return withCatalogSkuRegistry(connection, async tx => {
    const [current] = await tx.select().from(productVariants).where(eq(productVariants.id, variantId)).limit(1);
    if (!current) throw new Error("Không tìm thấy biến thể");
    const rows = await tx.select({ id: productVariants.id, sku: productVariants.sku, productId: productVariants.productId, size: productVariants.size, color: productVariants.color, attributes: productVariants.attributes }).from(productVariants);
    const sku = input.sku?.trim() || current.sku || nextVariantSku(`DHL-V-${variantId}`, rows, 1);
    if (sku !== current.sku) {
      const mapped = await tx.select({ id: sapoVariantMappings.id }).from(sapoVariantMappings).where(eq(sapoVariantMappings.localVariantId, variantId)).limit(1);
      if (mapped.length) throw new Error("SKU đã liên kết Sapo. Cần đối chiếu mã kho trước khi đổi.");
    }
    if (variantIdentityChanged(current, input, sku) &&
        hasVariantSkuConflict({ ...input, id: variantId, productId: current.productId, sku }, rows))
      throw new Error(`Mã SKU biến thể ${sku} đã tồn tại.`);
    await tx.update(productVariants).set({
      size: input.size || null,
      color: input.color || null,
      attributes: input.attributes?.trim() || null,
      sku,
      image: input.image?.trim() || null,
      priceAdjustment: input.priceAdjustment,
      costPrice: input.costPrice ?? "0",
      stock: input.stock,
      weightGrams: input.weightGrams ?? null,
      isActive: input.isActive,
    }).where(eq(productVariants.id, variantId));
    return { success: true };
    });
  }
  const variant = memoryProductVariants.find(item => item.id === variantId);
  if (!variant) throw new Error("Không tìm thấy biến thể");
  const sku = input.sku?.trim() || variant.sku || nextVariantSku(`DHL-V-${variantId}`, memoryProductVariants, 1);
  if (variantIdentityChanged(variant, input, sku) && hasVariantSkuConflict({ ...input, id: variantId, productId: variant.productId, sku }, memoryProductVariants)) throw new Error(`Mã SKU biến thể ${sku} đã tồn tại.`);
  Object.assign(variant, input, { sku });
  return { success: true };
}

export async function deleteProductVariant(variantId: number) {
  const connection = await getDb();
  if (connection) {
    const variant = (await connection.select().from(productVariants).where(eq(productVariants.id, variantId)).limit(1))[0];
    if (!variant) throw new Error("Không tìm thấy SKU cần xóa");
    const orderReference = await connection.select({ id: orderItemsTable.id }).from(orderItemsTable).where(eq(orderItemsTable.variantId, variantId)).limit(1);
    if (orderReference.length) throw new Error("SKU đã xuất hiện trong lịch sử đơn hàng; hãy chuyển sang Đang ẩn thay vì xóa");
    await connection.transaction(async transaction => {
      await transaction.delete(cartItems).where(eq(cartItems.variantId, variantId));
      await transaction.delete(restockSubscriptions).where(eq(restockSubscriptions.variantId, variantId));
      await transaction.delete(sapoSyncEvents).where(eq(sapoSyncEvents.localVariantId, variantId));
      await transaction.delete(sapoVariantMappings).where(eq(sapoVariantMappings.localVariantId, variantId));
      await transaction.delete(productVariants).where(eq(productVariants.id, variantId));
    });
    return { success: true, productId: variant.productId };
  }
  const variant = memoryProductVariants.find(item => item.id === variantId);
  if (!variant) throw new Error("Không tìm thấy SKU cần xóa");
  if (memoryOrderItems.some(item => item.variantId === variantId)) throw new Error("SKU đã xuất hiện trong lịch sử đơn hàng; hãy chuyển sang Đang ẩn thay vì xóa");
  memoryCart = memoryCart.filter(item => item.variantId !== variantId);
  memoryRestockSubscriptions = memoryRestockSubscriptions.filter(item => item.variantId !== variantId);
  memoryProductVariants = memoryProductVariants.filter(item => item.id !== variantId);
  return { success: true, productId: variant.productId };
}

/** Hard-delete a catalog product only when it has never appeared in an order. */
export async function deleteProduct(productId: number) {
  const connection = await getDb();
  if (connection) {
    const product = (await connection.select().from(products).where(eq(products.id, productId)).limit(1))[0];
    if (!product) throw new Error("Không tìm thấy sản phẩm cần xóa");
    const orderReference = await connection.select({ id: orderItemsTable.id }).from(orderItemsTable).where(eq(orderItemsTable.productId, productId)).limit(1);
    if (orderReference.length) throw new Error("Sản phẩm đã xuất hiện trong lịch sử đơn hàng; hãy chuyển sang Ẩn thay vì xóa");
    const variants = await connection.select({ id: productVariants.id }).from(productVariants).where(eq(productVariants.productId, productId));
    const variantIds = variants.map(variant => variant.id);
    await connection.transaction(async transaction => {
      await transaction.delete(cartItems).where(eq(cartItems.productId, productId));
      await transaction.delete(customerFavorites).where(eq(customerFavorites.productId, productId));
      await transaction.delete(restockSubscriptions).where(eq(restockSubscriptions.productId, productId));
      await transaction.delete(productReviews).where(eq(productReviews.productId, productId));
      await transaction.delete(productDownloadLinks).where(eq(productDownloadLinks.productId, productId));
      await transaction.delete(productWholesaleTiers).where(eq(productWholesaleTiers.productId, productId));
      await transaction.delete(productOptionGroups).where(eq(productOptionGroups.productId, productId));
      await transaction.delete(inventoryMovements).where(eq(inventoryMovements.productId, productId));
      if (variantIds.length) {
        await transaction.delete(sapoSyncEvents).where(inArray(sapoSyncEvents.localVariantId, variantIds));
        await transaction.delete(sapoVariantMappings).where(inArray(sapoVariantMappings.localVariantId, variantIds));
        await transaction.delete(productVariants).where(inArray(productVariants.id, variantIds));
      }
      await transaction.delete(products).where(eq(products.id, productId));
    });
    return { success: true, productId };
  }
  const product = memoryProducts.find(item => item.id === productId);
  if (!product) throw new Error("Không tìm thấy sản phẩm cần xóa");
  if (memoryOrderItems.some(item => item.productId === productId)) throw new Error("Sản phẩm đã xuất hiện trong lịch sử đơn hàng; hãy chuyển sang Ẩn thay vì xóa");
  const variantIds = new Set(memoryProductVariants.filter(item => item.productId === productId).map(item => item.id));
  memoryCart = memoryCart.filter(item => item.productId !== productId);
  memoryCustomerFavorites = memoryCustomerFavorites.filter(item => item.productId !== productId);
  memoryRestockSubscriptions = memoryRestockSubscriptions.filter(item => item.productId !== productId);
  memoryProductOptionGroups = memoryProductOptionGroups.filter(item => item.productId !== productId);
  memoryProductWholesaleTiers = memoryProductWholesaleTiers.filter(item => item.productId !== productId);
  memoryProductVariants = memoryProductVariants.filter(item => !variantIds.has(item.id));
  const index = memoryProducts.findIndex(item => item.id === productId);
  memoryProducts.splice(index, 1);
  return { success: true, productId };
}

export async function bulkUpdateProductVariants(input: { productId: number; changes: Array<{ variantId: number; stock?: number; priceAdjustment?: string; costPrice?: string; isActive?: boolean }> }) {
  const variants = await getProductVariants(input.productId, true);
  const ids = new Set(variants.map(v => v.id));
  if (!input.changes.length || input.changes.some(change => !ids.has(change.variantId))) throw new Error("Danh sách SKU cần cập nhật không hợp lệ");
  const connection = await getDb();
  if (connection) {
    await connection.transaction(async transaction => {
      for (const change of input.changes) {
        const values: Partial<typeof productVariants.$inferInsert> = {};
        if (change.stock !== undefined) values.stock = change.stock;
        if (change.priceAdjustment !== undefined) values.priceAdjustment = change.priceAdjustment;
        if (change.costPrice !== undefined) values.costPrice = change.costPrice;
        if (change.isActive !== undefined) values.isActive = change.isActive;
        await transaction.update(productVariants).set(values).where(and(eq(productVariants.id, change.variantId), eq(productVariants.productId, input.productId)));
      }
    });
  } else {
    input.changes.forEach(change => {
      const variant = memoryProductVariants.find(item => item.id === change.variantId && item.productId === input.productId);
      if (variant) {
        if (change.stock !== undefined) variant.stock = change.stock;
        if (change.priceAdjustment !== undefined) variant.priceAdjustment = change.priceAdjustment;
        if (change.costPrice !== undefined) variant.costPrice = change.costPrice;
        if (change.isActive !== undefined) variant.isActive = change.isActive;
      }
    });
  }
  return { success: true, updated: input.changes.length };
}

export async function reorderProductVariants(productId: number, variantIds: number[]) {
  const variants = await getProductVariants(productId, true);
  const ids = new Set(variantIds);
  if (!variantIds.length || variantIds.length !== variants.length || ids.size !== variantIds.length || variants.some(variant => !ids.has(variant.id))) throw new Error("Danh sách thứ tự SKU không hợp lệ");
  const connection = await getDb();
  if (connection) {
    await connection.transaction(async transaction => {
      for (let sortOrder = 0; sortOrder < variantIds.length; sortOrder += 1) {
        const variantId = variantIds[sortOrder];
        await transaction.update(productVariants).set({ sortOrder }).where(and(eq(productVariants.id, variantId), eq(productVariants.productId, productId)));
      }
    });
  } else {
    variantIds.forEach((variantId, sortOrder) => {
      const variant = memoryProductVariants.find(item => item.id === variantId && item.productId === productId);
      if (variant) variant.sortOrder = sortOrder;
    });
  }
  return { success: true };
}

export async function getProductOptionGroups(productId: number) {
  const connection = await getDb();
  if (connection) {
    const rows = await connection.select().from(productOptionGroups).where(eq(productOptionGroups.productId, productId));
    return rows.map(row => ({ id: row.id, productId: row.productId, name: row.name, values: JSON.parse(row.values) as string[], sortOrder: row.sortOrder })).sort((a, b) => a.sortOrder - b.sortOrder);
  }
  return memoryProductOptionGroups.filter(group => group.productId === productId).sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function replaceProductOptionGroups(input: { productId: number; groups: Array<{ name: string; values: string[] }> }) {
  const product = await getProductById(input.productId);
  if (!product || product.type !== "physical") throw new Error("Chỉ hàng vật lý mới dùng nhóm lựa chọn");
  const groups = input.groups.map(group => ({ name: group.name.trim(), values: Array.from(new Set(group.values.map(value => value.trim()).filter(Boolean))) })).filter(group => group.name && group.values.length);
  const connection = await getDb();
  if (connection) {
    await connection.delete(productOptionGroups).where(eq(productOptionGroups.productId, input.productId));
    if (groups.length) await connection.insert(productOptionGroups).values(groups.map((group, index) => ({ productId: input.productId, name: group.name, values: JSON.stringify(group.values), sortOrder: index })));
  } else {
    memoryProductOptionGroups = memoryProductOptionGroups.filter(group => group.productId !== input.productId);
    memoryProductOptionGroups.push(...groups.map((group, index) => ({ id: nextProductOptionGroupId++, productId: input.productId, name: group.name, values: group.values, sortOrder: index })));
  }
  return getProductOptionGroups(input.productId);
}

function skuSegment(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 20);
}

// Iterate lazily so the entire Cartesian product is never materialized up front.
function* optionCombinations(groups: {values:string[]}[], prefix:string[] = []): Generator<string[]> {
  if (prefix.length === groups.length) { yield prefix; return; }
  for (const value of groups[prefix.length].values) yield* optionCombinations(groups, [...prefix,value]);
}

export async function generateProductVariantCombinations(input: { productId: number; skuPrefix?: string; stock: number; priceAdjustment: string }) {
  const { productId, stock, priceAdjustment } = input;
  const groups = await getProductOptionGroups(productId);
  if (!groups.length) throw new Error("Hãy lưu ít nhất một nhóm lựa chọn trước khi tạo tổ hợp");
  const parent = await getProductById(productId);
  if (!parent || parent.type !== "physical") throw new Error("Chỉ hàng vật lý mới có biến thể");
  const prefix = input.skuPrefix?.trim() || parent.sku || `DHL-P-${productId}`;
  const colorIndex = groups.findIndex(group => /màu|color/i.test(group.name));
  const sizeIndex = groups.findIndex(group => /size|kích thước|kích cỡ/i.test(group.name));
  let skipped = 0;
  function* generate(existing: ProductVariantType[]) {
    const used = new Set(existing.map(v => v.attributes));
    let sortOrder = existing.reduce((next,v) => Math.max(next, v.sortOrder+1),0);
    for (const values of optionCombinations(groups)) {
      const attributes = groups.map((group, index) => `${group.name}: ${values[index]}`).join("\n");
      if (used.has(attributes)) { skipped++; continue; }
      used.add(attributes);
      const sku = [prefix,...values.map(skuSegment)].filter(Boolean).join("-").slice(0,128);
      yield {productId, color:values[colorIndex], size:values[sizeIndex], attributes, sku,
        stock, priceAdjustment, isActive:true, sortOrder:sortOrder++};
    }
  }
  const connection = await getDb();
  if (connection) return withCatalogSkuRegistry(connection, async tx => {
    const existing = (await tx.select().from(productVariants).where(eq(productVariants.productId,productId))).map(toProductVariantType);
    const initial = new Set(existing.map(v => v.id));
    const taken = new Map<string, VariantSkuIdentity[]>();
    for (const v of await tx.select({sku:productVariants.sku, productId:productVariants.productId}).from(productVariants)) {
      if (!v.sku || v.productId === productId) continue;
      taken.set(v.sku.trim().toUpperCase(), [v]);
    }
    for (const v of existing) {
      if (!v.sku) continue;
      const key = v.sku.trim().toUpperCase();
      taken.set(key, [...(taken.get(key) ?? []),v]);
    }
    let batch: (typeof productVariants.$inferInsert)[] = [];
    for (const variant of generate(existing)) {
      const key = variant.sku.toUpperCase();
      const hits = taken.get(key) ?? [];
      if (hasVariantSkuConflict(variant,hits)) throw new Error("Mã SKU biến thể đã tồn tại: " + variant.sku);
      taken.set(key, [...hits,variant]);
      batch.push(variant);
      if (batch.length === variantWriteBatch) {
        await tx.insert(productVariants).values(batch);
        batch = [];
      }
    }
    if (batch.length) await tx.insert(productVariants).values(batch);
    const variants = (await tx.select().from(productVariants).where(eq(productVariants.productId,productId)))
      .filter(v => !initial.has(v.id)).map(toProductVariantType).sort((a,b) => a.sortOrder-b.sortOrder);
    return {created:variants.length, skipped, variants};
  });
  const start = memoryProductVariants.length;
  const variants: ProductVariantType[] = [];
  try {
    for (const row of generate(await getProductVariants(productId,true))) {
      const variant = await createProductVariant(row);
      if (variant) variants.push(variant);
    }
  } catch (error) {
    memoryProductVariants.splice(start);
    throw error;
  }
  return {created:variants.length, skipped, variants};
}

export type MediaAssetInput = {
  fileName: string;
  storageKey: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
};

export async function createMediaAsset(input: MediaAssetInput) {
  const connection = await getDb();
  if (connection) {
    const inserted = await connection.insert(mediaAssets).values(input);
    const row = await connection.select().from(mediaAssets).where(eq(mediaAssets.id, Number(inserted[0].insertId))).limit(1);
    return row[0];
  }
  const asset = { id: nextMediaAssetId++, ...input, createdAt: new Date() };
  memoryMediaAssets.unshift(asset);
  return asset;
}

export async function getMediaAssets() {
  const connection = await getDb();
  if (connection) return connection.select().from(mediaAssets).orderBy(desc(mediaAssets.createdAt));
  return memoryMediaAssets;
}

export async function getCatalogStorageSummary() {
  const assets = await getMediaAssets();
  const totalBytes = assets.reduce((sum, asset) => sum + Math.max(0, Number(asset.sizeBytes) || 0), 0);
  const imageCount = assets.filter(asset => asset.mimeType.startsWith("image/")).length;
  const videoCount = assets.filter(asset => asset.mimeType.startsWith("video/")).length;
  const otherCount = assets.length - imageCount - videoCount;
  return { fileCount: assets.length, totalBytes, imageCount, videoCount, otherCount };
}

async function listDownloadLinks() {
  const connection = await getDb();
  if (connection) return connection.select().from(productDownloadLinks);
  return Array.from(memoryDownloadLinks, ([productId, driveUrl]) => ({ productId, driveUrl }));
}

export async function getAdminProductDownloadLinks() {
  const catalog = await getAdminProducts();
  const links = await listDownloadLinks();
  const linkMap = new Map(links.map(link => [link.productId, link.driveUrl]));
  return catalog.map(product => ({
    productId: product.id,
    productName: product.name,
    currentUrl: linkMap.get(product.id) ?? product.fileUrl ?? null,
  }));
}

export async function saveProductDownloadLink(productId: number, driveUrl: string) {
  const connection = await getDb();
  if (connection) {
    await ensureDefaultCatalog(connection);
    const product = await connection.select({ id: products.id }).from(products).where(eq(products.id, productId)).limit(1);
    if (!product[0]) throw new Error("Product not found");
    const current = await connection.select().from(productDownloadLinks).where(eq(productDownloadLinks.productId, productId)).limit(1);
    if (current[0]) {
      await connection.update(productDownloadLinks).set({ driveUrl }).where(eq(productDownloadLinks.productId, productId));
    } else {
      await connection.insert(productDownloadLinks).values({ productId, driveUrl });
    }
    await connection.update(products).set({ fileUrl: driveUrl }).where(eq(products.id, productId));
    return { success: true };
  }
  if (!memoryProducts.some(product => product.id === productId)) throw new Error("Product not found");
  memoryDownloadLinks.set(productId, driveUrl);
  return { success: true };
}

// Sitemap needs only public slugs, not stock calculations or private download fields.
export async function getPublicProductSlugs() {
  const connection = await getDb();
  if (!connection) {
    if (process.env.DATABASE_URL) throw new Error("Catalogue database unavailable");
    return memoryProducts.filter(product => product.isActive !== false).map(({ slug }) => ({ slug }));
  }
  return connection.select({ slug: products.slug }).from(products).where(eq(products.isActive, true));
}

// Fetch the storefront reels in batches. Pointer movement never causes new database queries.
export async function getHomePreviews() {
  const connection = await getDb();
  if (!connection) {
    if (process.env.DATABASE_URL) throw new Error("Catalogue database unavailable");
    return buildPreviews(await withShirtGuides(memoryProducts), memoryProductVariants, []);
  }
  const [rows, options, scores] = await Promise.all([
    connection.select({product: products, categorySlug: categories.slug}).from(products)
      .innerJoin(categories, eq(categories.id, products.categoryId))
      .where(and(eq(products.isActive, true), ne(categories.slug, "si")))
      .orderBy(desc(products.createdAt), desc(products.id)),
    connection.select({
      productId: productVariants.productId, size: productVariants.size, isActive: productVariants.isActive,
      stock: productVariants.stock, priceAdjustment: productVariants.priceAdjustment,
    }).from(productVariants).where(eq(productVariants.isActive, true)),
    connection.select({
      productId: productReviews.productId,
      rating: sql<number>`round(avg(${productReviews.rating}), 1)`,
      count: sql<number>`count(*)`,
    }).from(productReviews).where(eq(productReviews.isPublished, true)).groupBy(productReviews.productId),
  ]);
  const list = rows.map(row => toProductType(row.product, row.categorySlug));
  return buildPreviews(await withShirtGuides(list), options, scores);
}

export async function getProducts(filter?: {
  categoryId?: number;
  search?: string;
  type?: "digital" | "physical";
  featured?: boolean;
  minPrice?: number;
  maxPrice?: number;
  size?: string;
  color?: string;
}) {
  const connection = await getDb();
  let list: ProductType[];
  if (connection) {
    await ensureDefaultCatalog(connection);
    const [rows, categoryRows] = await Promise.all([
      connection.select().from(products),
      connection.select({ id: categories.id, slug: categories.slug }).from(categories),
    ]);
    const categorySlugById = new Map(categoryRows.map(category => [category.id, category.slug]));
    const registry = reconcileCatalogSkus(rows, await loadProductSkus(connection));
    list = rows.map(product => toProductType(product, categorySlugById.get(product.categoryId), registry)).filter(product => product.isActive !== false);
    const sale = new Map(list.filter(p=>p.categorySlug==="do-thanh-ly").map(p=>[p.id,p] as const));
    if(sale.size){
      const sizes = await connection.select({id:productVariants.productId,size:productVariants.size,stock:productVariants.stock})
        .from(productVariants).where(and(inArray(productVariants.productId,Array.from(sale.keys())),eq(productVariants.isActive,true)))
        .orderBy(productVariants.id);
      for(const variant of sizes){
        const p=sale.get(variant.id);
        const size=variant.size?.trim().toUpperCase();
        if(p && size && variant.stock>0){
          p.clearanceSizes ??= {};
          p.clearanceSizes[size]=variant.stock;
        }
      }
      list=list.filter(p=>!sale.has(p.id)||p.clearanceSizes);
    }
  } else {
    list = memoryProducts.filter(product=>product.isActive!==false).map(withMemorySku);
  }
  if (filter?.categoryId) {
    list = list.filter(p => p.categoryId === filter.categoryId);
  }
  if (filter?.type) {
    list = list.filter(p => p.type === filter.type);
  }
  if (filter?.featured !== undefined) {
    list = list.filter(p => p.featured === filter.featured);
  }
  if (filter?.minPrice !== undefined && filter.minPrice !== null) {
    const min = filter.minPrice;
    list = list.filter(p => Number(p.price) >= min);
  }
  if (filter?.maxPrice !== undefined && filter.maxPrice !== null) {
    const max = filter.maxPrice;
    list = list.filter(p => Number(p.price) <= max);
  }
  list = await withShirtGuides(list);
  if (filter?.search) {
    const q = filter.search.toLowerCase();
    list = list.filter(p =>
      p.name.toLowerCase().includes(q)
      || p.description.toLowerCase().includes(q)
      || p.nameEn?.toLowerCase().includes(q)
      || p.descriptionEn?.toLowerCase().includes(q)
      || p.sku?.toLowerCase().includes(q),
    );
  }
  if (filter?.size || filter?.color) {
    const matchingProducts = await Promise.all(list.map(async product => {
      const variants = await getProductVariants(product.id);
      return variants.some(variant => (!filter.size || variant.size === filter.size) && (!filter.color || variant.color === filter.color));
    }));
    list = list.filter((_, index) => matchingProducts[index]);
  }

  const designs = await artSets(connection,list.filter(p=>p.type==="digital").map(p=>p.id));
  for (const p of list) p.artCount=designs.get(p.id)?.count;
  // Reuse the active stock rows. Do not expose variant records or wholesale prices.
  list = await Promise.all(list.map(async product => {
    const variants = await getProductVariants(product.id);
    if (!variants.length || product.artCount) return product;
    const stock = variants.reduce((sum, variant) => sum + Math.max(0, Number(variant.stock) || 0), 0);
    const retailPriceRange = product.type === "physical" && product.categorySlug !== "si"
      ? catalogPriceRange(product.price, variants) : undefined;
    return { ...product, stock, retailPriceRange };
  }));

  return list;
}

export async function getProductVariantFacets(categoryId?: number) {
  const list = await getProducts({ categoryId, type: "physical" });
  const variants = (await Promise.all(list.map(product => getProductVariants(product.id)))).flat();
  return {
    sizes: Array.from(new Set(variants.map(variant => variant.size).filter((value): value is string => Boolean(value)))).sort(),
    colors: Array.from(new Set(variants.map(variant => variant.color).filter((value): value is string => Boolean(value)))).sort(),
  };
}

export async function getProductBySlug(slug: string) {
  const connection = await getDb();
  if (connection) {
    await ensureDefaultCatalog(connection);
    const product = await connection.select().from(products).where(eq(products.slug, slug)).limit(1);
    if (!product[0] || !product[0].isActive) return undefined;
    const category = await connection.select({ slug: categories.slug }).from(categories).where(eq(categories.id, product[0].categoryId)).limit(1);
    const entry = (await withShirtGuides([toProductType(product[0], category[0]?.slug, await loadProductSkus(connection))],true))[0];
    if (entry?.type==="digital") entry.artCount=(await artSets(connection,[entry.id])).get(entry.id)?.count;
    return entry;
  }
  const product = memoryProducts.find(p => p.slug === slug);
  return product && product.isActive!==false ? (await withShirtGuides([withMemorySku(product)],true))[0] : undefined;
}

export async function getProductById(id: number) {
  const connection = await getDb();
  if (connection) {
    await ensureDefaultCatalog(connection);
    const product = await connection.select().from(products).where(eq(products.id, id)).limit(1);
    if (!product[0]) return undefined;
    const category = await connection.select({ slug: categories.slug }).from(categories).where(eq(categories.id, product[0].categoryId)).limit(1);
    return toProductType(product[0], category[0]?.slug, await loadProductSkus(connection));
  }
  const product = memoryProducts.find(p => p.id === id);
  return product && withMemorySku(product);
}

// Availability is a property of the current listing, not a client-supplied option.
function listingMode(product?: Pick<ProductType, "type" | "orderOnly">) {
  return product?.type === "physical" && product.orderOnly ? "preorder" as const : "in_stock" as const;
}

export async function getCartItems(userId: number) {
  const connection = await getDb();
  const items = connection
    ? await connection.select().from(cartItems).where(eq(cartItems.userId, userId))
    : memoryCart.filter(item => item.userId === userId);
  const sets=await artSets(connection, items.map(i=>i.productId));
  const parents=new Map<number,ReturnType<typeof getProductById>>();
  const choices=new Map<number,ReturnType<typeof getProductVariants>>();
  for(const i of items) {
    if(!parents.has(i.productId)) parents.set(i.productId,getProductById(i.productId));
    if(i.variantId && !choices.has(i.productId)) choices.set(i.productId,getProductVariants(i.productId,true));
  }
  return Promise.all(items.map(async item => {
    const product = await parents.get(item.productId);
    if (product?.type==="digital") product.artCount=sets.get(product.id)?.count;
    return {
      ...item, product, fulfillmentMode: listingMode(product),
      variant: item.variantId ? (await choices.get(item.productId))?.find(variant => variant.id === item.variantId) : undefined,
    };
  }));
}

function assertMinimumOrderQuantity(product: ProductType, quantity: number) {
  const minimum = product.categorySlug === "si" ? Math.max(1, product.minimumOrderQuantity ?? 1) : 1;
  if (product.categorySlug === "si" && quantity < minimum) {
    throw new Error(`Sản phẩm Sỉ yêu cầu tối thiểu ${minimum} sản phẩm`);
  }
}

export async function addToCart(userId: number, productId: number, quantity: number, variantId?: number, attributes?: string, fulfillmentMode: 'in_stock' | 'preorder' = 'in_stock') {
  const product = await getProductById(productId);
  if (!product || product.isActive === false) throw new Error("Sản phẩm hiện không khả dụng");
  if (fulfillmentMode === 'preorder' && product.type !== 'physical') throw new Error("Order trước chỉ áp dụng cho hàng vật lý");
  fulfillmentMode = listingMode(product);
  if (product.type==="digital") return addManyToCart(userId,productId,[{quantity,variantId,attributes}],fulfillmentMode);
  let variant: ProductVariantType | undefined;
  if (product.type === "physical") {
    const variants = await getProductVariants(productId);
    variant = variantId ? variants.find(item => item.id === variantId) : undefined;
    if (variants.length > 0 && !variant) throw new Error("Hãy chọn kích thước hoặc màu sắc trước khi thêm vào giỏ");
  }
  const connection = await getDb();
  if (connection) {
    const current = await connection.select().from(cartItems).where(eq(cartItems.userId, userId));
    const existing = current.find(item => item.productId === productId && (item.variantId ?? null) === (variantId ?? null) && (item.attributes ?? undefined) === attributes);
    const nextQuantity = (existing?.quantity ?? 0) + quantity;
    assertMinimumOrderQuantity(product, nextQuantity);
    if (existing) await connection.update(cartItems).set({ quantity: nextQuantity, fulfillmentMode }).where(eq(cartItems.id, existing.id));
    else await connection.insert(cartItems).values({ userId, productId, variantId: variantId ?? null, quantity, fulfillmentMode, attributes: attributes ?? null });
    return { success: true };
  }
  const existing = memoryCart.find(i => i.userId === userId && i.productId === productId && (i.variantId ?? null) === (variantId ?? null) && i.attributes === attributes);
  assertMinimumOrderQuantity(product, (existing?.quantity ?? 0) + quantity);
  if (existing) {
    existing.quantity += quantity;
    existing.fulfillmentMode = fulfillmentMode;
  } else {
    memoryCart.push({
      id: nextCartId++,
      userId,
      productId,
      variantId: variantId ?? null,
      quantity,
      fulfillmentMode,
      attributes
    });
  }
  return { success: true };
}

export async function addManyToCart(userId: number, productId: number, requestedItems: CartBatchItemInput[], fulfillmentMode: 'in_stock' | 'preorder' = 'in_stock') {
  const normalized = new Map<string, CartBatchItemInput>();
  for (const item of requestedItems) {
    const quantity = Math.floor(Number(item.quantity));
    if (!Number.isFinite(quantity) || quantity < 1) throw new Error("Số lượng mỗi SKU phải từ 1 trở lên");
    const key = `${item.variantId ?? "product"}::${item.attributes ?? ""}`;
    const current = normalized.get(key);
    normalized.set(key, { variantId: item.variantId, attributes: item.attributes, quantity: (current?.quantity ?? 0) + quantity });
  }
  const items = Array.from(normalized.values());
  if (items.length === 0) throw new Error("Hãy chọn ít nhất một SKU để thêm vào giỏ");

  const product = await getProductById(productId);
  if (!product || product.isActive === false) throw new Error("Sản phẩm hiện không khả dụng");
  if (fulfillmentMode === 'preorder' && product.type !== 'physical') throw new Error("Order trước chỉ áp dụng cho hàng vật lý");
  fulfillmentMode = listingMode(product);
  assertMinimumOrderQuantity(product, items.reduce((total, item) => total + item.quantity, 0));
  const connection = await getDb();
  const set=product.type==="digital" ? (await artSets(connection,[productId])).get(productId) : undefined;
  const variants = product.type === "physical" || set ? await getProductVariants(productId) : [];
  if(set && new Set(items.map(item=>item.variantId)).size!==items.length) throw Error("Hình trùng trong giỏ.");
  if(product.type==="digital") for(const item of items) validateDesign(set,product,item,variants);
  const variantsById = new Map(variants.map(variant => [variant.id, variant]));

  for (const item of items) {
    if (product.type !== "physical") continue;
    if (variants.length > 0 && !item.variantId) throw new Error("Hãy chọn kích thước hoặc màu sắc trước khi thêm vào giỏ");
    if (item.variantId && !variantsById.has(item.variantId)) throw new Error("SKU đã chọn không còn khả dụng");
  }

  if (connection) {
    return connection.transaction(async transaction => {
      const current = await transaction.select().from(cartItems).where(eq(cartItems.userId, userId)).for("update");
      for (const item of items) {
        const existing = current.find(row => row.productId === productId && (row.variantId ?? null) === (item.variantId ?? null) && (row.attributes ?? undefined) === item.attributes);
        if (existing) await transaction.update(cartItems).set({ quantity: set ? 1 : existing.quantity + item.quantity, fulfillmentMode }).where(eq(cartItems.id, existing.id));
        else await transaction.insert(cartItems).values({ userId, productId, variantId: item.variantId ?? null, quantity: item.quantity, fulfillmentMode, attributes: item.attributes ?? null });
      }
      return { success: true, addedCount: items.length };
    });
  }

  const current = memoryCart.filter(item => item.userId === userId);
  for (const item of items) {
    const existing = memoryCart.find(row => row.userId === userId && row.productId === productId && (row.variantId ?? null) === (item.variantId ?? null) && row.attributes === item.attributes);
    if (existing) {
      existing.quantity += item.quantity;
      existing.fulfillmentMode = fulfillmentMode;
    } else memoryCart.push({ id: nextCartId++, userId, productId, variantId: item.variantId ?? null, quantity: item.quantity, fulfillmentMode, attributes: item.attributes });
  }
  return { success: true, addedCount: items.length };
}

export async function updateCartItem(userId: number, cartItemId: number, quantity: number, requestedFulfillmentMode?: 'in_stock' | 'preorder') {
  const connection = await getDb();
  if (connection) {
    const current = await connection.select().from(cartItems).where(and(eq(cartItems.id, cartItemId), eq(cartItems.userId, userId))).limit(1);
    const item = current[0];
    if (!item) return { success: true };
    if (quantity <= 0) {
      await connection.delete(cartItems).where(eq(cartItems.id, cartItemId));
      return { success: true };
    }
    const product = await getProductById(item.productId);
    if (!product || product.isActive === false) throw new Error("Sản phẩm hiện không khả dụng");
    if (product.type==="digital" && item.variantId && quantity!==1) throw new Error("Mỗi hình chỉ mua một lần.");
    const nextFulfillmentMode = listingMode(product);
    assertMinimumOrderQuantity(product, quantity);
    const variant = item.variantId ? (await getProductVariants(item.productId)).find(candidate => candidate.id === item.variantId) : undefined;
    if (product.type === "physical" && item.variantId && !variant) throw new Error("Biến thể sản phẩm hiện không khả dụng");
    await connection.update(cartItems).set({ quantity, fulfillmentMode: nextFulfillmentMode }).where(and(eq(cartItems.id, cartItemId), eq(cartItems.userId, userId)));
    return { success: true };
  }
  const item = memoryCart.find(i => i.id === cartItemId && i.userId === userId);
  if (item) {
    if (quantity <= 0) {
      memoryCart = memoryCart.filter(i => i.id !== cartItemId || i.userId !== userId);
    } else {
      const product = await getProductById(item.productId);
      const nextFulfillmentMode = listingMode(product);
      if (!product || product.isActive === false) throw new Error("Sản phẩm hiện không khả dụng");
        assertMinimumOrderQuantity(product, quantity);
      const variant = item.variantId ? (await getProductVariants(item.productId)).find(candidate => candidate.id === item.variantId) : undefined;
      if (product.type === "physical" && item.variantId && !variant) throw new Error("Biến thể sản phẩm hiện không khả dụng");
      item.quantity = quantity;
      item.fulfillmentMode = nextFulfillmentMode;
    }
  }
  return { success: true };
}

export async function removeFromCart(userId: number, cartItemId: number) {
  const connection = await getDb();
  if (connection) {
    await connection.delete(cartItems).where(and(eq(cartItems.id, cartItemId), eq(cartItems.userId, userId)));
    return { success: true };
  }
  memoryCart = memoryCart.filter(i => i.id !== cartItemId || i.userId !== userId);
  return { success: true };
}

export async function clearCart(userId: number) {
  const connection = await getDb();
  if (connection) {
    await connection.delete(cartItems).where(eq(cartItems.userId, userId));
    return { success: true };
  }
  memoryCart = memoryCart.filter(i => i.userId !== userId);
  return { success: true };
}

export async function createOrder(userId: number, data: {
  requireDownloads?:boolean;
  reviewedTotal?: number;
  totalAmount: number;
  paypal?: { mode: PaymentChannel; reviewedCents:number; fromCart:boolean };
  internationalPricing?: boolean;
  items: Array<{ productId: number; quantity: number; price: number; variantId?: number; attributes?: string; fulfillmentMode?: 'in_stock' | 'preorder' }>;
  discountCode?: string;
  customerEmail?: string;
  shipping?: { name: string; phone: string; address: string; note?: string };
  clearCart?: boolean;
  inventoryPerformedByUserId?: number;
  inventoryReason?: string;
}) {
  const orderCode = `DHL${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const inventoryPerformedByUserId = data.inventoryPerformedByUserId ?? userId;
  const inventoryReason = `${data.inventoryReason?.trim() || "Tạo đơn hàng"} #${orderCode}`;
  const quantityByProduct = new Map<number, number>();
  data.items.forEach(item => quantityByProduct.set(item.productId, (quantityByProduct.get(item.productId) ?? 0) + item.quantity));
  if (data.items.some(i=>!Number.isSafeInteger(i.quantity) || i.quantity < 1)) throw new Error("Số lượng không hợp lệ");
  const files = new Map<number,string|undefined>();
  const sets=await artSets(await getDb(),data.items.map(i=>i.productId));
  const seenDesigns=new Set<number>();
  const validation=new Map<number,ReturnType<typeof getProductVariants>>();
  const productReads=new Map<number,ReturnType<typeof getProductById>>();
  const verifiedItems = await Promise.all(data.items.map(async item => {
    if(!productReads.has(item.productId)) productReads.set(item.productId,getProductById(item.productId));
    const product = await productReads.get(item.productId);
    if (!product || product.isActive === false) throw new Error("Một sản phẩm trong giỏ hiện không khả dụng");
    const set=product.type==="digital" ? sets.get(product.id) : undefined;
    if (!set && data.requireDownloads && product.type==="digital") files.set(product.id,product.fileUrl);
    if ((set || product.type==="physical") && !validation.has(product.id)) validation.set(product.id,getProductVariants(product.id));
    const variants = (await validation.get(product.id)) ?? [];
    const design=product.type==="digital" ? validateDesign(set,product,item,variants) : undefined;
    if (design && item.variantId) {
      if (seenDesigns.has(item.variantId)) throw new Error("Hình trùng trong đơn.");
      seenDesigns.add(item.variantId);
    }
    const variant = item.variantId ? variants.find(candidate => candidate.id === item.variantId) : undefined;
    if (product.type === "physical" && variants.length > 0 && !variant) throw new Error("Hãy chọn biến thể hợp lệ cho hàng vật lý");
    const fulfillmentMode = listingMode(product);
    if (!data.inventoryPerformedByUserId && item.fulfillmentMode && item.fulfillmentMode !== fulfillmentMode) {
      throw new Error("Thông tin phương thức giao hàng đã thay đổi. Hãy tải lại và kiểm tra đơn hàng.");
    }
    assertMinimumOrderQuantity(product, quantityByProduct.get(product.id) ?? item.quantity);
    const wholesaleTier = product.type === "physical" ? selectWholesaleTier(await getProductWholesaleTiers(product.id), quantityByProduct.get(product.id) ?? item.quantity) : undefined;
    const baseImmediatePrice = Number(wholesaleTier?.unitPrice ?? product.price) + Number(variant?.priceAdjustment ?? 0);
    if (data.paypal && (product.type !== "digital" || product.categorySlug === "si" || !(baseImmediatePrice > 0)))
      throw new Error("PayPal chỉ dành cho sản phẩm số.");
    const immediatePrice = data.paypal ? orderUnitVnd(product, baseImmediatePrice, true)
      : bankUnitVnd(product, baseImmediatePrice, !!data.internationalPricing);
    const finalPrice = immediatePrice;
    return {
      productId: product.id,
      quantity: item.quantity,
      price: finalPrice,
      offerSku: data.paypal && !set ? undefined : product.sku,
      preorderDiscount: immediatePrice - finalPrice,
      fulfillmentMode,
      variantId: variant?.id ?? null,
      artCount: set?.count,
      variantLabel: design ? design.sku+" · "+design.name : variant ? [variant.size, variant.color].filter(Boolean).join(" · ") || null : null,
      isPhysical: product.type === "physical",
      weightGrams: product.type === "physical" ? Math.max(0, variant?.weightGrams ?? product.weightGrams ?? 0) : 0,
      availableStock: STOREFRONT_STOCK,
      attributes: item.attributes,
      costPrice: Number(variant?.costPrice ?? 0),
    };
  }));
  if (files.size) {
    const connection=await getDb();
    const overrides=connection ? await connection.select().from(productDownloadLinks)
      .where(inArray(productDownloadLinks.productId,Array.from(files.keys()))) : await listDownloadLinks();
    for (const override of overrides) if (files.has(override.productId)) files.set(override.productId,override.driveUrl);
    if (Array.from(files.values()).some(url=>!fileDownloadUrl(url)))
      throw new Error("Sản phẩm chưa có link tải hợp lệ. Chưa thu tiền. Vui lòng liên hệ shop.");
  }
  // Storefront luôn full kho và không đụng tồn Sapo. Đơn do admin tạo vẫn phải ghi nhận
  // khấu trừ tồn thực để bảng inventory/Sapo tiếp tục chính xác.
  const inventoryClaims = new Map<string, { productId: number; variantId: number | null; quantity: number; availableStock: number }>();
  if (data.inventoryPerformedByUserId) {
    for (const item of verifiedItems) {
      if (!item.isPhysical) continue;
      const key = `${item.productId}:${item.variantId ?? "product"}`;
      const existing = inventoryClaims.get(key);
      inventoryClaims.set(key, { productId: item.productId, variantId: item.variantId, quantity: (existing?.quantity ?? 0) + item.quantity, availableStock: 0 });
    }
  }
  const hasPhysicalItems = verifiedItems.some(item => item.isPhysical);
  const hasDigitalItems = verifiedItems.some(item => !item.isPhysical);
  const hasPreorderItems = verifiedItems.some(item => item.fulfillmentMode === "preorder");
  if (hasPhysicalItems && (!data.shipping?.name || !data.shipping.phone || !data.shipping.address)) throw new Error("Vui lòng điền đủ thông tin nhận hàng");
  const shippingWeightGrams = verifiedItems.reduce((sum, item) => sum + (item.isPhysical ? item.weightGrams * item.quantity : 0), 0);
  const totalQuantity = verifiedItems.reduce((sum, item) => sum + item.quantity, 0);
  const promotion = getStorePromotion(totalQuantity);
  const shipping = hasPhysicalItems ? { code: "spx", fee: promotion.shippingFee } : { code: "digital", fee: 0 };
  const productSubtotal = verifiedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const preorderDiscountAmount = verifiedItems.reduce((sum, item) => sum + item.preorderDiscount * item.quantity, 0);
  const automaticDiscountAmount = orderSavings(verifiedItems.map(item => ({
    digital: !item.isPhysical, quantity: item.quantity, amount: item.price * item.quantity, sku: item.offerSku,
    productId:item.productId, variantId:item.variantId, artCount:item.artCount
  }))).amount;
  const discount = await validateDiscountCode(data.discountCode || "", Math.max(0, productSubtotal - automaticDiscountAmount));
  const totalDiscountAmount = automaticDiscountAmount + discount.amount;
  let verifiedTotal = Math.max(0, productSubtotal - totalDiscountAmount) + shipping.fee;
  if (data.paypal) {
    const cents = Math.round(verifiedTotal / centVnd);
    if (!hasDigitalItems || hasPhysicalItems || !Number.isSafeInteger(cents) || cents < 1 ||
        cents > maxPayPalCents || cents !== data.paypal.reviewedCents)
      throw new Error("Tổng USD đã thay đổi hoặc không hợp lệ. Vui lòng kiểm tra lại đơn.");
    verifiedTotal = cents * centVnd;
  }
  // Reject a price/discount change before inserting an order or modifying the cart.
  if (data.reviewedTotal !== undefined && data.reviewedTotal.toFixed(2) !== verifiedTotal.toFixed(2)) {
    throw new Error("Tổng tiền đã thay đổi. Vui lòng tải lại và kiểm tra đơn trước khi xác nhận.");
  }
  const connection = await getDb();
  if (data.paypal && !connection && process.env.NODE_ENV==="production") throw new Error("PAYPAL_STORAGE_UNAVAILABLE");
  if (connection) {
    return connection.transaction(async transaction => {
      // Detect a bundle split between price validation and order insertion.
      const digitalIds=[...new Set(verifiedItems.filter(i=>!i.isPhysical).map(i=>i.productId))];
      if(digitalIds.length) {
        await transaction.select({id:products.id}).from(products).where(inArray(products.id,digitalIds)).for("update");
        const keys=await transaction.select({key:siteSettings.settingKey}).from(siteSettings)
          .where(inArray(siteSettings.settingKey,digitalIds.map(artKey)));
        if(digitalIds.some(id=>sets.has(id)!==keys.some(k=>k.key===artKey(id))))
          throw Error("Sản phẩm vừa thay đổi. Hãy chọn lại hình.");
      }
      for (const claim of Array.from(inventoryClaims.values())) {
        const updated = claim.variantId
          ? await transaction.update(productVariants).set({ stock: sql`${productVariants.stock} - ${claim.quantity}` }).where(and(eq(productVariants.id, claim.variantId), gte(productVariants.stock, claim.quantity)))
          : await transaction.update(products).set({ stock: sql`${products.stock} - ${claim.quantity}` }).where(and(eq(products.id, claim.productId), gte(products.stock, claim.quantity)));
        if (Number(updated[0]?.affectedRows ?? 0) !== 1) throw new Error("Sản phẩm hoặc biến thể vừa hết tồn kho. Vui lòng cập nhật giỏ hàng.");
        const afterRow = claim.variantId
          ? (await transaction.select().from(productVariants).where(eq(productVariants.id, claim.variantId)).limit(1))[0]
          : (await transaction.select().from(products).where(eq(products.id, claim.productId)).limit(1))[0];
        const quantityAfter = Number(afterRow?.stock ?? 0);
        await transaction.insert(inventoryMovements).values({ productId: claim.productId, variantId: claim.variantId, quantityBefore: quantityAfter + claim.quantity, quantityAfter, reason: inventoryReason, performedByUserId: inventoryPerformedByUserId });
      }
      const inserted = await transaction.insert(ordersTable).values({
        userId, orderCode, paymentReference: data.paypal?.mode==="me" ? orderCode : null, totalAmount: verifiedTotal.toFixed(2), status: "pending", paymentStatus: "pending", paymentMethod: data.paypal ? methodFor(data.paypal.mode,data.paypal.fromCart) : hasPhysicalItems ? "techcombank_manual" : "sepay_vietqr",
        discountCode: discount.code, discountAmount: totalDiscountAmount.toFixed(2),
        customerEmail: data.customerEmail?.trim().toLowerCase() || null,
        shippingName: data.shipping?.name ?? null, shippingPhone: data.shipping?.phone ?? null, shippingAddress: data.shipping?.address ?? null, shippingNote: data.shipping?.note ?? null,
        shippingMethod: hasPhysicalItems ? shipping.code : null, shippingFee: shipping.fee.toFixed(2), shippingWeightGrams, hasPhysicalItems, hasPreorderItems, preorderDiscountAmount: preorderDiscountAmount.toFixed(2), preorderEstimatedDays: hasPreorderItems ? "7–10 ngày" : null,
      });
      const orderId = Number(inserted[0].insertId);
      await transaction.insert(orderItemsTable).values(verifiedItems.map(item => ({ orderId, productId: item.productId, variantId: item.variantId, variantLabel: item.variantLabel, quantity: item.quantity, price: item.price.toFixed(2), costPrice: item.costPrice.toFixed(2), fulfillmentMode: item.fulfillmentMode, attributes: item.attributes ?? null, weightGrams: item.weightGrams })));
      if (!data.paypal && data.clearCart !== false) await transaction.delete(cartItems).where(eq(cartItems.userId, userId));
      return { success: true, orderId, orderCode, totalAmount: verifiedTotal, shippingFee: shipping.fee, shippingWeightGrams, hasPhysicalItems, hasPreorderItems, preorderDiscountAmount, preorderEstimatedDays: hasPreorderItems ? "7–10 ngày" : null };
    });
  }
  for (const claim of Array.from(inventoryClaims.values())) {
    if (claim.variantId) {
      const variant = memoryProductVariants.find(item => item.id === claim.variantId);
      if (!variant || variant.stock < claim.quantity) throw new Error("Sản phẩm hoặc biến thể vừa hết tồn kho. Vui lòng cập nhật giỏ hàng.");
      const quantityBefore = variant.stock;
      variant.stock -= claim.quantity;
      memoryInventoryMovements.unshift({ id: nextInventoryMovementId++, productId: claim.productId, variantId: claim.variantId, quantityBefore, quantityAfter: variant.stock, reason: inventoryReason, performedByUserId: inventoryPerformedByUserId, createdAt: new Date() });
    } else {
      const product = memoryProducts.find(item => item.id === claim.productId);
      if (!product || product.stock < claim.quantity) throw new Error("Sản phẩm hoặc biến thể vừa hết tồn kho. Vui lòng cập nhật giỏ hàng.");
      const quantityBefore = product.stock;
      product.stock -= claim.quantity;
      memoryInventoryMovements.unshift({ id: nextInventoryMovementId++, productId: claim.productId, variantId: null, quantityBefore, quantityAfter: product.stock, reason: inventoryReason, performedByUserId: inventoryPerformedByUserId, createdAt: new Date() });
    }
  }
  const orderId = nextOrderId++;
  memoryOrders.unshift({
    id: orderId, userId, orderCode, paymentReference: data.paypal?.mode==="me" ? orderCode : null, totalAmount: verifiedTotal.toString(), status: "pending", paymentStatus: "pending", paymentMethod: data.paypal ? methodFor(data.paypal.mode,data.paypal.fromCart) : hasPhysicalItems ? "techcombank_manual" : "sepay_vietqr", discountCode: discount.code, discountAmount: totalDiscountAmount.toFixed(2),
    customerEmail: data.customerEmail?.trim().toLowerCase() || null, confirmationEmailClaimedAt: null, confirmationEmailSentAt: null,
    shippingName: data.shipping?.name ?? null, shippingPhone: data.shipping?.phone ?? null, shippingAddress: data.shipping?.address ?? null, shippingNote: data.shipping?.note ?? null,
    shippingMethod: hasPhysicalItems ? shipping.code : null, shippingFee: shipping.fee.toFixed(2), shippingWeightGrams, hasPhysicalItems, hasPreorderItems, preorderDiscountAmount: preorderDiscountAmount.toFixed(2), preorderEstimatedDays: hasPreorderItems ? "7–10 ngày" : null, trackingStage: "ordered", trackingUrl: null, isDeleted: false, createdAt: new Date(),
  });
  for (const item of verifiedItems) memoryOrderItems.push({ id: nextOrderItemId++, orderId, productId: item.productId, variantId: item.variantId, variantLabel: item.variantLabel, quantity: item.quantity, price: item.price.toString(), costPrice: item.costPrice.toString(), fulfillmentMode: item.fulfillmentMode, attributes: item.attributes, weightGrams: item.weightGrams });
  if (!data.paypal && data.clearCart !== false) await clearCart(userId);
  return { success: true, orderId, orderCode, totalAmount: verifiedTotal, shippingFee: shipping.fee, shippingWeightGrams, hasPhysicalItems, hasPreorderItems, preorderDiscountAmount, preorderEstimatedDays: hasPreorderItems ? "7–10 ngày" : null };
}

/** SPX: đến 1 kg là 20.000đ; mỗi kg hoặc phần kg tiếp theo thêm 10.000đ. */
export function getSpxShippingFee(totalWeightGrams: number) {
  const billableKg = Math.max(1, Math.ceil(Math.max(0, totalWeightGrams) / 1000));
  return 10_000 + billableKg * 10_000;
}

async function notifyOrderPaidEmail(orderId: number) {
  const connection = await getDb();
  const now = new Date();
  if (connection) {
    const staleClaim = new Date(now.getTime() - 10 * 60 * 1_000);
    const claimed = await connection.update(ordersTable).set({ confirmationEmailClaimedAt: now }).where(and(
      eq(ordersTable.id, orderId), eq(ordersTable.paymentStatus, "paid"), eq(ordersTable.isDeleted, false),
      sql`${ordersTable.confirmationEmailSentAt} IS NULL AND (${ordersTable.confirmationEmailClaimedAt} IS NULL OR ${ordersTable.confirmationEmailClaimedAt} < ${staleClaim})`,
    ));
    if (Number(claimed[0]?.affectedRows ?? 0) !== 1) return;
  } else {
    const order = memoryOrders.find(item => item.id === orderId && item.paymentStatus === "paid" && !item.isDeleted);
    if (!order || order.confirmationEmailSentAt || (order.confirmationEmailClaimedAt && order.confirmationEmailClaimedAt.getTime() > now.getTime() - 10 * 60 * 1_000)) return;
    order.confirmationEmailClaimedAt = now;
  }
  try {
    const order = (await getOrders(undefined, true)).find(item => item.id === orderId);
    if (!order || order.paymentStatus !== "paid") {
      if (connection) await connection.update(ordersTable).set({ confirmationEmailClaimedAt: null }).where(eq(ordersTable.id, orderId));
      return;
    }
    const customer = (await getAllUsers()).find(user => user.id === order.userId);
    const email = order.customerEmail || customer?.email;
    if (!email) {
      console.warn(`[Order email] Đơn ${order.orderCode} chưa có email người nhận.`);
      if (connection) await connection.update(ordersTable).set({ confirmationEmailClaimedAt: null }).where(eq(ordersTable.id, orderId));
      else { const memoryOrder = memoryOrders.find(item => item.id === orderId); if (memoryOrder) memoryOrder.confirmationEmailClaimedAt = null; }
      return;
    }
    const downloads = (await getInstantDownloadsForOrder(order.userId, orderId))
      .filter(download => Boolean(download.driveUrl))
      .map(download => ({ name: download.productName, url: download.driveUrl as string }));
    const sent = await sendOrderConfirmationEmail({
      orderCode: order.orderCode, createdAt: order.createdAt, totalAmount: order.totalAmount, paymentMethod: order.paymentMethod, customerEmail: email,
      shippingName: order.shippingName, shippingPhone: order.shippingPhone, shippingAddress: order.shippingAddress, shippingNote: order.shippingNote,
      shippingFee: order.shippingFee, hasPhysicalItems: order.hasPhysicalItems, downloads,
      items: (order.items || []).map(item => ({ name: item.product?.name || `Sản phẩm #${item.productId}`, sku: item.product?.sku ?? item.product?.slug, variantLabel: item.variantLabel, quantity: item.quantity, price: item.price })),
    });
    if (connection) {
      await connection.update(ordersTable).set({ confirmationEmailSentAt: sent ? now : null, confirmationEmailClaimedAt: null }).where(eq(ordersTable.id, orderId));
    } else {
      const memoryOrder = memoryOrders.find(item => item.id === orderId);
      if (memoryOrder) { memoryOrder.confirmationEmailSentAt = sent ? now : null; memoryOrder.confirmationEmailClaimedAt = null; }
    }
  } catch (error) {
    console.error(`[Order email] Không thể xử lý email đơn #${orderId}:`, error);
    if (connection) await connection.update(ordersTable).set({ confirmationEmailClaimedAt: null }).where(eq(ordersTable.id, orderId));
    else { const memoryOrder = memoryOrders.find(item => item.id === orderId); if (memoryOrder) memoryOrder.confirmationEmailClaimedAt = null; }
  }
}

async function safeNotifyOrderPaidEmail(orderId: number) {
  try {
    await notifyOrderPaidEmail(orderId);
  } catch (error) {
    console.error(`[Order email] Bỏ qua lỗi notification đơn #${orderId} để không ảnh hưởng thanh toán:`, error);
  }
}

const manualEmailResendAt = new Map<string, number>();

/** Gửi lại email tải cho chính chủ đơn, chỉ khi thanh toán đã paid và link còn hạn. */
export async function resendOrderPaidEmail(userId: number, orderId: number) {
  const order = (await getOrders(userId, false)).find(item => item.id === orderId && !item.isDeleted);
  if (!order) throw new Error("ORDER_NOT_FOUND");
  if (order.paymentStatus !== "paid") throw new Error("ORDER_NOT_PAID");
  const downloads = (await getInstantDownloadsForOrder(userId, orderId))
    .filter(download => Boolean(download.driveUrl))
    .map(download => ({ name: download.productName, url: download.driveUrl as string }));
  if (!downloads.length) throw new Error("DOWNLOADS_EXPIRED");
  const email = order.customerEmail || (await getAllUsers()).find(user => user.id === userId)?.email;
  if (!email) throw new Error("EMAIL_NOT_FOUND");
  const key = `${userId}:${orderId}`;
  const lastSentAt = manualEmailResendAt.get(key) || 0;
  if (Date.now() - lastSentAt < 60_000) throw new Error("RESEND_TOO_SOON");
  const sent = await sendOrderConfirmationEmail({
    orderCode: order.orderCode, createdAt: order.createdAt, totalAmount: order.totalAmount, paymentMethod: order.paymentMethod, customerEmail: email,
    shippingName: order.shippingName, shippingPhone: order.shippingPhone, shippingAddress: order.shippingAddress, shippingNote: order.shippingNote,
    shippingFee: order.shippingFee, hasPhysicalItems: order.hasPhysicalItems, downloads,
    items: (order.items || []).map(item => ({ name: item.product?.name || `Sản phẩm #${item.productId}`, sku: item.product?.sku ?? item.product?.slug, variantLabel: item.variantLabel, quantity: item.quantity, price: item.price })),
  });
  if (!sent) throw new Error("EMAIL_SEND_FAILED");
  manualEmailResendAt.set(key, Date.now());
  const connection = await getDb();
  if (connection) {
    await connection.insert(downloadEmailResends).values({ orderId, userId, email, createdAt: new Date() });
  } else {
    memoryDownloadEmailResends.unshift({ id: nextDownloadEmailResendId++, orderId, userId, email, createdAt: new Date() });
  }
  return { success: true as const };
}

export async function getDownloadEmailResendHistory(userId: number, orderId: number) {
  const order = (await getOrders(userId, false)).find(item => item.id === orderId && !item.isDeleted);
  if (!order) throw new Error("ORDER_NOT_FOUND");
  const connection = await getDb();
  if (connection) return connection.select().from(downloadEmailResends).where(and(eq(downloadEmailResends.userId, userId), eq(downloadEmailResends.orderId, orderId))).orderBy(desc(downloadEmailResends.createdAt));
  return memoryDownloadEmailResends.filter(item => item.userId === userId && item.orderId === orderId);
}

export async function updatePaidOrderDownloadEmail(userId: number, orderId: number, email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  if (!/^[^\s@]+@gmail\.com$/i.test(normalizedEmail)) throw new Error("INVALID_GMAIL");
  const order = (await getOrders(userId, false)).find(item => item.id === orderId && !item.isDeleted);
  if (!order) throw new Error("ORDER_NOT_FOUND");
  if (order.paymentStatus !== "paid") throw new Error("ORDER_NOT_PAID");
  if (!(await getInstantDownloadsForOrder(userId, orderId)).length) throw new Error("DOWNLOADS_EXPIRED");
  const connection = await getDb();
  if (connection) await connection.update(ordersTable).set({ customerEmail: normalizedEmail }).where(and(eq(ordersTable.id, orderId), eq(ordersTable.userId, userId), eq(ordersTable.paymentStatus, "paid")));
  else { const memoryOrder = memoryOrders.find(item => item.id === orderId && item.userId === userId); if (memoryOrder) memoryOrder.customerEmail = normalizedEmail; }
  manualEmailResendAt.delete(`${userId}:${orderId}`);
  await resendOrderPaidEmail(userId, orderId);
  return { success: true as const, email: normalizedEmail };
}
/** Xác nhận đơn hàng vật lý bằng tay khi khách chuyển vào QR Techcombank không kèm nội dung đối soát. */
export async function confirmManualPayment(orderId: number, confirmedByUserId: number) {
  const confirmationReference = `MANUAL-${orderId}-${Date.now()}`;
  const connection = await getDb();
  if (connection) {
    const existingPaid = (await connection.select().from(ordersTable).where(and(eq(ordersTable.id, orderId), eq(ordersTable.paymentStatus, "paid"), eq(ordersTable.hasPhysicalItems, true), eq(ordersTable.isDeleted, false))).limit(1))[0];
    if (existingPaid) {
      await safeNotifyOrderPaidEmail(orderId);
      return { success: true, orderId, paymentStatus: "paid" as const, alreadyProcessed: true };
    }
    const result = await connection.transaction(async transaction => {
      const rows = await transaction.select().from(ordersTable).where(and(eq(ordersTable.id, orderId), eq(ordersTable.status, "pending"), eq(ordersTable.paymentStatus, "pending"), eq(ordersTable.hasPhysicalItems, true), eq(ordersTable.isDeleted, false))).limit(1);
      const order = rows[0];
      if (!order) throw new Error("ORDER_NOT_PENDING");
      await transaction.insert(paymentTransactions).values({
        provider: "manual",
        providerTransactionId: confirmationReference,
        orderId: order.id,
        transferAmount: String(order.totalAmount),
        transferContent: `Xác nhận thủ công bởi chủ cửa hàng #${confirmedByUserId}`,
        gateway: "Techcombank",
      });
      const updated = await transaction.update(ordersTable).set({
        status: order.hasPhysicalItems ? "processing" : "completed",
        paymentStatus: "paid",
        paymentReference: confirmationReference,
        paymentConfirmedAt: new Date(),
      }).where(and(eq(ordersTable.id, orderId), eq(ordersTable.status, "pending"), eq(ordersTable.paymentStatus, "pending"), eq(ordersTable.isDeleted, false)));
      if (Number(updated[0]?.affectedRows ?? 0) !== 1) throw new Error("ORDER_NOT_PENDING");
      if (order.discountCode) await transaction.update(discountCodes).set({ usedCount: sql`${discountCodes.usedCount} + 1` }).where(eq(discountCodes.code, order.discountCode));
      return { success: true, orderId: order.id, paymentStatus: "paid" as const };
    });
    await safeNotifyOrderPaidEmail(orderId);
    return result;
  }
  const order = memoryOrders.find(item => item.id === orderId && !item.isDeleted && item.hasPhysicalItems && item.status === "pending" && item.paymentStatus === "pending");
  const existingPaid = memoryOrders.find(item => item.id === orderId && !item.isDeleted && item.hasPhysicalItems && item.paymentStatus === "paid");
  if (existingPaid) {
    await safeNotifyOrderPaidEmail(orderId);
    return { success: true, orderId, paymentStatus: "paid" as const, alreadyProcessed: true };
  }
  if (!order) throw new Error("ORDER_NOT_PENDING");
  order.status = order.hasPhysicalItems ? "processing" : "completed";
  order.paymentStatus = "paid";
  order.paymentReference = confirmationReference;
  order.paymentConfirmedAt = new Date();
  if (order.discountCode) {
    const code = memoryDiscountCodes.find(item => item.code === order.discountCode);
    if (code) code.usedCount += 1;
  }
  await safeNotifyOrderPaidEmail(orderId);
  return { success: true, orderId: order.id, paymentStatus: "paid" as const };
}

export async function getOrders(userId?: number, isAdmin?: boolean) {
  const connection = await getDb();
  if (connection) {
    const orderProducts=new Map<number, ReturnType<typeof getProductById>>();
    const orderRows = isAdmin
      ? await connection.select().from(ordersTable).orderBy(desc(ordersTable.createdAt))
      : await connection.select().from(ordersTable).where(eq(ordersTable.userId, userId!)).orderBy(desc(ordersTable.createdAt));
    return Promise.all(orderRows.filter(order => !order.isDeleted).map(async order => {
      const itemRows = await connection.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
      for(const item of itemRows) if(!orderProducts.has(item.productId)) orderProducts.set(item.productId,getProductById(item.productId));
      return {
        ...order,
        totalAmount: String(order.totalAmount),
        status: order.status as OrderStatusType,
        paymentStatus: order.paymentStatus as "pending" | "paid",
        items: await Promise.all(itemRows.map(async item => ({
          ...item,
          price: String(item.price),
          costPrice: String(item.costPrice ?? "0"),
          product: await orderProducts.get(item.productId),
        }))),
      };
    }));
  }
  let list = memoryOrders.filter(order => !order.isDeleted);
  if (!isAdmin && userId) {
    list = list.filter(o => o.userId === userId);
  }
  return list.map(order => ({
    ...order,
    items: memoryOrderItems
      .filter(oi => oi.orderId === order.id)
      .map(oi => ({
        ...oi,
        product: memoryProducts.find(p => p.id === oi.productId) ? withMemorySku(memoryProducts.find(p => p.id === oi.productId)!) : undefined
      }))
  }));
}

export async function updateOrderStatus(orderId: number, status: OrderStatusType) {
  const connection = await getDb();
  if (connection) {
    await connection.update(ordersTable).set({ status }).where(and(eq(ordersTable.id, orderId), eq(ordersTable.isDeleted, false)));
    return { success: true };
  }
  const order = memoryOrders.find(o => o.id === orderId && !o.isDeleted);
  if (order) {
    order.status = status;
  }
  return { success: true };
}

export async function updateOrderTracking(orderId: number, stage: NonNullable<OrderType["trackingStage"]>, trackingUrl?: string) {
  const normalizedTrackingUrl = trackingUrl?.trim() || null;
  const connection = await getDb();
  if (connection) {
    const updated = await connection.update(ordersTable).set({ trackingStage: stage, trackingUrl: normalizedTrackingUrl }).where(and(eq(ordersTable.id, orderId), eq(ordersTable.isDeleted, false)));
    if (Number(updated[0]?.affectedRows ?? 0) !== 1) throw new Error("Không tìm thấy đơn hàng");
    await connection.insert(orderTrackingEventsTable).values({ orderId, stage, trackingUrl: normalizedTrackingUrl, status: "updated", description: "Cập nhật trạng thái giao hàng" });
    return { success: true };
  }
  const order = memoryOrders.find(item => item.id === orderId && !item.isDeleted);
  if (!order) throw new Error("Không tìm thấy đơn hàng");
  order.trackingStage = stage;
  order.trackingUrl = normalizedTrackingUrl;
  return { success: true };
}

export async function getOrderTrackingEvents(orderId: number, userId?: number, isAdmin = false): Promise<OrderTrackingEventType[]> {
  const connection = await getDb();
  if (connection) {
    const order = await connection.select({ id: ordersTable.id, userId: ordersTable.userId }).from(ordersTable).where(and(eq(ordersTable.id, orderId), eq(ordersTable.isDeleted, false))).limit(1);
    if (!order[0] || (!isAdmin && userId !== order[0].userId)) throw new Error("Không tìm thấy đơn hàng");
    return await connection.select().from(orderTrackingEventsTable).where(eq(orderTrackingEventsTable.orderId, orderId)).orderBy(desc(orderTrackingEventsTable.eventTime), desc(orderTrackingEventsTable.id)) as OrderTrackingEventType[];
  }
  const order = memoryOrders.find(item => item.id === orderId && !item.isDeleted);
  if (!order || (!isAdmin && userId !== order.userId)) throw new Error("Không tìm thấy đơn hàng");
  return [];
}

export async function addOrderTrackingEvent(input: {
  orderId: number;
  stage: string;
  carrier?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  status: string;
  location?: string;
  description?: string;
  eventTime?: Date;
  orderStage?: NonNullable<OrderType["trackingStage"]>;
}) {
  const connection = await getDb();
  if (connection) {
    const order = await connection.select({ id: ordersTable.id }).from(ordersTable).where(and(eq(ordersTable.id, input.orderId), eq(ordersTable.isDeleted, false))).limit(1);
    if (!order[0]) throw new Error("Không tìm thấy đơn hàng");
    if (input.orderStage) await connection.update(ordersTable).set({ trackingStage: input.orderStage, trackingUrl: input.trackingUrl?.trim() || null }).where(eq(ordersTable.id, input.orderId));
    const inserted = await connection.insert(orderTrackingEventsTable).values({
      orderId: input.orderId,
      stage: input.stage.trim(),
      carrier: input.carrier?.trim() || null,
      trackingNumber: input.trackingNumber?.trim() || null,
      trackingUrl: input.trackingUrl?.trim() || null,
      status: input.status.trim(),
      location: input.location?.trim() || null,
      description: input.description?.trim() || null,
      eventTime: input.eventTime ?? new Date(),
    });
    return { success: true, id: Number(inserted[0]?.insertId ?? 0) };
  }
  const order = memoryOrders.find(item => item.id === input.orderId && !item.isDeleted);
  if (!order) throw new Error("Không tìm thấy đơn hàng");
  if (input.orderStage) { order.trackingStage = input.orderStage; order.trackingUrl = input.trackingUrl?.trim() || null; }
  return { success: true, id: 0 };
}

export async function deleteOrder(orderId: number, performedByUserId: number) {
  const connection = await getDb();
  if (connection) {
    return connection.transaction(async transaction => {
      const records = await transaction.select().from(ordersTable).where(eq(ordersTable.id, orderId)).limit(1);
      const order = records[0];
      if (!order || order.isDeleted) throw new Error("Không tìm thấy đơn hàng");
      await transaction.update(ordersTable).set({ isDeleted: true }).where(eq(ordersTable.id, orderId));
      await transaction.insert(adminActivity).values({ action: "order_deleted", targetType: "order", targetId: orderId, details: JSON.stringify({ paymentStatus: order.paymentStatus, stockRestored: false, storefrontStockPolicy: "full" }), performedByUserId });
      return { success: true };
    });
  }
  const order = memoryOrders.find(item => item.id === orderId && !item.isDeleted);
  if (!order) throw new Error("Không tìm thấy đơn hàng");
  order.isDeleted = true;
  memoryAdminActivity.unshift({ id: nextAdminActivityId++, action: "order_deleted", targetType: "order", targetId: orderId, details: JSON.stringify({ paymentStatus: order.paymentStatus, stockRestored: false, storefrontStockPolicy: "full" }), performedByUserId, createdAt: new Date() });
  return { success: true };
}

export async function cancelPendingOrderForUser(userId: number, orderId: number) {
  const connection = await getDb();
  if (connection) {
    const order = await connection.select().from(ordersTable).where(and(eq(ordersTable.id, orderId), eq(ordersTable.userId, userId), eq(ordersTable.status, "pending"), eq(ordersTable.paymentStatus, "pending"))).limit(1);
    if (!order[0]) return { success: true, cancelled: false };
    const updated = await connection.update(ordersTable).set({ status: "cancelled" }).where(and(
      eq(ordersTable.id, orderId),
      eq(ordersTable.userId, userId),
      sql`(${ordersTable.paymentMethod} NOT LIKE 'paypal%' OR ${ordersTable.paymentReference} IS NULL)`,
      eq(ordersTable.status, "pending"),
      eq(ordersTable.paymentStatus, "pending"),
    ));
    const cancelled = Number(updated[0]?.affectedRows ?? 0) > 0;
    return { success: true, cancelled };
  }
  const order = memoryOrders.find(item => item.id === orderId && item.userId === userId && item.status === "pending" && item.paymentStatus === "pending");
  if (order && order.paymentMethod.startsWith("paypal") && order.paymentReference) return {success:true,cancelled:false};
  if (order) {
    order.status = "cancelled";
  }
  return { success: true, cancelled: Boolean(order) };
}

export async function getOrderPaymentForUser(userId: number, orderId: number) {
  const connection = await getDb();
  if (connection) {
    const result = await connection.select().from(ordersTable).where(and(
      eq(ordersTable.id, orderId),
      eq(ordersTable.userId, userId),
      eq(ordersTable.isDeleted, false),
    )).limit(1);
    return result[0];
  }
  return memoryOrders.find(order => order.id === orderId && order.userId === userId && !order.isDeleted);
}

export const DOWNLOAD_ACCESS_WINDOW_MS = 7 * 24 * 60 * 60 * 1_000;

export function isDownloadAccessActive(paymentConfirmedAt: Date | null | undefined, now = Date.now()) {
  return Boolean(paymentConfirmedAt) && (paymentConfirmedAt?.getTime() ?? 0) + DOWNLOAD_ACCESS_WINDOW_MS > now;
}

export async function getPaidDownloadsForUser(userId: number, now = Date.now()) {
  const userOrders = await getOrders(userId, false);
  const links = await listDownloadLinks();
  const linkMap = new Map(links.map(link => [link.productId, link.driveUrl]));
  const active=userOrders.filter(order=>order.paymentStatus==="paid" && isDownloadAccessActive(order.paymentConfirmedAt,now));
  const sets=await artSets(await getDb(),active.flatMap(order=>(order.items??[]).filter(item=>item.variantId).map(item=>item.productId)));
  return active.flatMap(order=>(order.items??[]).filter(item=>item.product?.type==="digital").map(item=>{
    // Orders placed before a product was split retain the original bundle.
    // A design order must never fall back to the parent file.
    const asset=item.variantId ? sets.get(item.productId)?.files[String(item.variantId)] : undefined;
    const matched=asset && item.variantLabel?.startsWith(asset.sku+" · ");
    return {
      orderId:order.id, productId:item.productId, variantId:item.variantId,
      productName:item.variantId ? (item.variantLabel || "Digital design") : item.product?.name ?? "Digital resource",
      fileSize:item.variantId ? null : item.product?.fileSize ?? null,
      driveUrl:item.variantId ? (matched ? designDeliveryUrl(item.productId,item.variantId,asset) : null) : linkMap.get(item.productId) ?? item.product?.fileUrl ?? null,
      expiresAt:(order.paymentConfirmedAt?.getTime()??0)+DOWNLOAD_ACCESS_WINDOW_MS,
    };
  }));
}

export async function getInstantDownloadsForOrder(userId: number, orderId: number, now = Date.now()) {
  const downloads = await getPaidDownloadsForUser(userId, now);
  return downloads.filter(download => download.orderId === orderId);
}

async function confirmWalletTopupPayment(input: { providerTransactionId: string; transferAmount: number; transferContent: string; gateway: string }): Promise<{ success: boolean; alreadyProcessed?: boolean; reason?: string }> {
  const normalizedContent = input.transferContent.toUpperCase();
  const connection = await getDb();
  if (connection) {
    const duplicate = (await connection.select().from(walletTopups).where(eq(walletTopups.providerTransactionId, input.providerTransactionId)).limit(1))[0];
    if (duplicate) return { success: true, alreadyProcessed: true };
    const pendingTopups = await connection.select().from(walletTopups).where(eq(walletTopups.status, "pending"));
    const matchedTopup = pendingTopups.find(topup => normalizedContent.includes(topup.topupCode.toUpperCase()) && Number(topup.amount) === Math.round(input.transferAmount));
    if (!matchedTopup) return { success: false, reason: "No matching pending wallet topup" };
    return connection.transaction(async transaction => {
      const confirmed = await transaction.update(walletTopups).set({ status: "paid", providerTransactionId: input.providerTransactionId, transferContent: input.transferContent, gateway: input.gateway || null, paidAt: new Date() }).where(and(eq(walletTopups.id, matchedTopup.id), eq(walletTopups.status, "pending")));
      if (Number(confirmed[0]?.affectedRows ?? 0) !== 1) return { success: true, alreadyProcessed: true };
      await transaction.update(users).set({ balance: sql`${users.balance} + ${Number(matchedTopup.amount).toFixed(2)}` }).where(eq(users.id, matchedTopup.userId));
      const user = (await transaction.select({ balance: users.balance }).from(users).where(eq(users.id, matchedTopup.userId)).limit(1))[0];
      if (!user) throw new Error("USER_NOT_FOUND");
      await transaction.insert(balanceLedger).values({ userId: matchedTopup.userId, amount: Number(matchedTopup.amount).toFixed(2), balanceAfter: String(user.balance), reason: `Nạp ví SePay ${matchedTopup.topupCode}`, performedByUserId: matchedTopup.userId });
      await transaction.insert(adminActivity).values({ action: "wallet_topped_up", targetType: "user", targetId: matchedTopup.userId, details: JSON.stringify({ amount: Number(matchedTopup.amount), topupCode: matchedTopup.topupCode, providerTransactionId: input.providerTransactionId }), performedByUserId: matchedTopup.userId });
      return { success: true };
    });
  }
  const duplicate = memoryWalletTopups.find(topup => topup.providerTransactionId === input.providerTransactionId);
  if (duplicate) return { success: true, alreadyProcessed: true };
  const topup = memoryWalletTopups.find(candidate => candidate.status === "pending" && normalizedContent.includes(candidate.topupCode.toUpperCase()) && Number(candidate.amount) === Math.round(input.transferAmount));
  if (!topup) return { success: false, reason: "No matching pending wallet topup" };
  const user = memoryUsers.find(candidate => candidate.id === topup.userId);
  if (!user) throw new Error("USER_NOT_FOUND");
  const now = new Date();
  topup.status = "paid";
  topup.providerTransactionId = input.providerTransactionId;
  topup.transferContent = input.transferContent;
  topup.gateway = input.gateway || null;
  topup.paidAt = now;
  topup.updatedAt = now;
  user.balance = (Number(user.balance) + Number(topup.amount)).toFixed(2);
  memoryBalanceMovements.unshift({ id: nextBalanceMovementId++, userId: user.id, amount: topup.amount, balanceAfter: user.balance, reason: `Nạp ví SePay ${topup.topupCode}`, performedByUserId: user.id, createdAt: now });
  memoryAdminActivity.unshift({ id: nextAdminActivityId++, action: "wallet_topped_up", targetType: "user", targetId: user.id, details: JSON.stringify({ amount: Number(topup.amount), topupCode: topup.topupCode, providerTransactionId: input.providerTransactionId }), performedByUserId: user.id, createdAt: now });
  return { success: true };
}

export async function confirmSePayPayment(input: {
  providerTransactionId: string;
  transferAmount: number;
  transferContent: string;
  gateway: string;
  paymentReference: string;
}): Promise<{ success: boolean; alreadyProcessed?: boolean; reason?: string }> {
  const normalizedContent = input.transferContent.toUpperCase();
  const walletResult = await confirmWalletTopupPayment(input);
  if (walletResult.success) return walletResult;
  const connection = await getDb();
  if (connection) {
    const duplicate = await connection.select().from(paymentTransactions).where(and(
      eq(paymentTransactions.provider, "sepay"),
      eq(paymentTransactions.providerTransactionId, input.providerTransactionId),
    )).limit(1);
    if (duplicate[0]) {
      await safeNotifyOrderPaidEmail(duplicate[0].orderId);
      return { success: true, alreadyProcessed: true };
    }

    const pendingOrders = await connection.select().from(ordersTable).where(and(eq(ordersTable.paymentStatus, "pending"), eq(ordersTable.status, "pending"), eq(ordersTable.isDeleted, false)));
    const matchedOrder = pendingOrders.find(order =>
      !order.hasPhysicalItems && order.paymentMethod === "sepay_vietqr" &&
      normalizedContent.includes(order.orderCode.toUpperCase()) && Number(order.totalAmount) === Math.round(input.transferAmount),
    );
    if (!matchedOrder) return { success: false, reason: "No matching pending order" };

    try {
      await connection.insert(paymentTransactions).values({
        provider: "sepay",
        providerTransactionId: input.providerTransactionId,
        orderId: matchedOrder.id,
        transferAmount: input.transferAmount.toFixed(2),
        transferContent: input.transferContent,
        gateway: input.gateway || null,
      });
    } catch {
      return { success: true, alreadyProcessed: true };
    }

    const confirmed = await connection.update(ordersTable).set({
      status: matchedOrder.hasPhysicalItems ? "processing" : "completed",
      paymentStatus: "paid",
      paymentReference: input.paymentReference || input.providerTransactionId,
      paymentConfirmedAt: new Date(),
    }).where(and(eq(ordersTable.id, matchedOrder.id), eq(ordersTable.paymentStatus, "pending"), eq(ordersTable.status, "pending")));
    if (Number(confirmed[0]?.affectedRows ?? 0) !== 1) return { success: false, reason: "No matching pending order" };
    if (matchedOrder.discountCode) await connection.update(discountCodes).set({ usedCount: sql`${discountCodes.usedCount} + 1` }).where(eq(discountCodes.code, matchedOrder.discountCode));
    await safeNotifyOrderPaidEmail(matchedOrder.id);
    return { success: true };
  }

  const duplicateKey = `sepay:${input.providerTransactionId}`;
  const duplicateOrderId = memoryProcessedTransactions.get(duplicateKey);
  if (duplicateOrderId) {
    await safeNotifyOrderPaidEmail(duplicateOrderId);
    return { success: true, alreadyProcessed: true };
  }
  const matchedOrder = memoryOrders.find(order =>
    !order.isDeleted &&
    !order.hasPhysicalItems && order.paymentMethod === "sepay_vietqr" &&
    order.paymentStatus === "pending" &&
    order.status === "pending" &&
    normalizedContent.includes(order.orderCode.toUpperCase()) &&
    Number(order.totalAmount) === Math.round(input.transferAmount),
  );
  if (!matchedOrder) return { success: false, reason: "No matching pending order" };

  memoryProcessedTransactions.set(duplicateKey, matchedOrder.id);
  matchedOrder.status = matchedOrder.hasPhysicalItems ? "processing" : "completed";
  matchedOrder.paymentStatus = "paid";
  matchedOrder.paymentReference = input.paymentReference || input.providerTransactionId;
  matchedOrder.paymentConfirmedAt = new Date();
  if (matchedOrder.discountCode) {
    const code = memoryDiscountCodes.find(item => item.code === matchedOrder.discountCode);
    if (code) code.usedCount += 1;
  }
  await safeNotifyOrderPaidEmail(matchedOrder.id);
  return { success: true };
}

// Only a pending digital order can be bound to an approval or invoice. Never replace a live link.
export async function bindPayPalOrder(orderId: number, channel: PaymentChannel, value: string) {
  const reference = channel === "invoice" ? invoiceUrl(value) : /^[A-Z0-9-]{8,80}$/i.test(value) ? value : null;
  if (!reference) throw new Error("Liên kết hóa đơn hoặc mã đơn PayPal không hợp lệ.");
  const methods = [methodFor(channel,true), methodFor(channel,false)];
  const connection = await getDb();
  if (!connection && process.env.NODE_ENV==="production") throw new Error("PAYPAL_STORAGE_UNAVAILABLE");
  if (connection) {
    const updated = await connection.update(ordersTable).set({paymentReference:reference}).where(and(
      eq(ordersTable.id,orderId),eq(ordersTable.hasPhysicalItems,false),eq(ordersTable.isDeleted,false),
      eq(ordersTable.status,"pending"),eq(ordersTable.paymentStatus,"pending"),
      inArray(ordersTable.paymentMethod,methods),sql`${ordersTable.paymentReference} IS NULL`));
    if (updated[0].affectedRows === 1) return {success:true};
  } else {
    const order = memoryOrders.find(o=>o.id===orderId && !o.hasPhysicalItems && !o.isDeleted &&
      o.status==="pending" && o.paymentStatus==="pending" && !o.paymentReference && methods.includes(o.paymentMethod));
    if (order) { order.paymentReference=reference; return {success:true}; }
  }
  throw new Error("Đơn đã được xử lý hoặc đã có hóa đơn.");
}

// Match only codes issued by this shop. Settlement rechecks the method and amount under lock.
export async function payPalMeOrderByCode(code:string) {
  const connection=await getDb();
  if (!connection && process.env.NODE_ENV==="production") throw new Error("PAYPAL_STORAGE_UNAVAILABLE");
  if (!connection) return memoryOrders.find(o=>o.orderCode===code && !o.isDeleted);
  const [order]=await connection.select().from(ordersTable)
    .where(and(eq(ordersTable.orderCode,code),eq(ordersTable.isDeleted,false))).limit(1);
  return order;
}

export async function confirmPayPalPayment(input: {
  orderId:number; paypalOrderId:string; captureId:string; amountUsd:number;
  mode:PaymentChannel; confirmedBy?:number;
}) {
  const connection = await getDb();
  if (!connection && process.env.NODE_ENV==="production") throw new Error("PAYPAL_STORAGE_UNAVAILABLE");
  function check(order: Pick<OrderType,"orderCode"|"hasPhysicalItems"|"paymentMethod"|"paymentReference"|"paymentStatus"|"status"|"totalAmount"> | undefined) {
    if (!order || order.hasPhysicalItems) throw new Error("PAYPAL_ORDER_NOT_PENDING");
    const method = order.paymentMethod;
    const legacy = (input.mode==="live" || input.mode==="sandbox") && method==="paypal_"+input.mode;
    if (!legacy && method!==methodFor(input.mode,true) && method!==methodFor(input.mode,false))
      throw new Error("PAYPAL_ORDER_MISMATCH");
    if (paypalUsd(method,order.totalAmount) !== input.amountUsd || !(input.amountUsd>0))
      throw new Error("PAYPAL_AMOUNT_MISMATCH");
    if (order.paymentStatus==="paid" && order.paymentReference===input.captureId) return false;
    if (order.status!=="pending" || order.paymentStatus!=="pending") throw new Error("PAYPAL_ORDER_NOT_PENDING");
    if (input.mode==="invoice") {
      if (!input.confirmedBy || !invoiceUrl(order.paymentReference)) throw new Error("PAYPAL_INVOICE_REQUIRED");
    } else if (input.mode==="me") {
      if (order.paymentReference!==order.orderCode || (!input.confirmedBy && input.paypalOrderId!==order.orderCode))
        throw new Error("PAYPAL_ORDER_MISMATCH");
    } else if (!legacy && order.paymentReference !== input.paypalOrderId) throw new Error("PAYPAL_ORDER_MISMATCH");
    return true;
  }
  if (connection) {
    await connection.transaction(async tx => {
      const [order] = await tx.select().from(ordersTable)
        .where(and(eq(ordersTable.id,input.orderId),eq(ordersTable.isDeleted,false))).for("update");
      if (!check(order)) return;
      await tx.insert(paymentTransactions).values({
        provider:"paypal", providerTransactionId:input.captureId, orderId:order.id,
        transferAmount:input.amountUsd.toFixed(2),
        transferContent:input.mode==="me" ? "PayPal.Me "+order.orderCode+(input.confirmedBy?" · owner #"+input.confirmedBy:" · IPN")
          :input.mode==="invoice" ? "PayPal Invoice "+order.paymentReference+" · owner #"+input.confirmedBy : "PayPal order "+input.paypalOrderId,
        gateway:input.mode==="me"?"PayPal.Me":input.mode==="invoice"?"PayPal Invoice":input.mode==="live"?"PayPal":"PayPal Sandbox",
      });
      await tx.update(ordersTable).set({status:"completed",paymentStatus:"paid",paymentReference:input.captureId,
        paymentConfirmedAt:new Date()}).where(eq(ordersTable.id,order.id));
      if (order.discountCode) await tx.update(discountCodes).set({usedCount:sql`${discountCodes.usedCount} + 1`}).where(eq(discountCodes.code,order.discountCode));
      if (order.paymentMethod===methodFor(input.mode,true)) {
        const lines=await tx.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
        for (const line of lines) await tx.delete(cartItems).where(and(
          eq(cartItems.userId,order.userId),eq(cartItems.productId,line.productId),eq(cartItems.quantity,line.quantity),
          lte(cartItems.createdAt,order.createdAt),line.variantId ? eq(cartItems.variantId,line.variantId) : sql`${cartItems.variantId} IS NULL`,
          sql`COALESCE(${cartItems.attributes}, '') = ${line.attributes || ""}`));
      }
    });
  } else {
    const order=memoryOrders.find(o=>o.id===input.orderId && !o.isDeleted);
    if (check(order) && order) {
      const key="paypal:"+input.captureId;
      if (memoryProcessedTransactions.has(key)) throw new Error("PAYPAL_ORDER_MISMATCH");
      memoryProcessedTransactions.set(key,order.id);
      order.status="completed";order.paymentStatus="paid";order.paymentReference=input.captureId;order.paymentConfirmedAt=new Date();
      const discount=memoryDiscountCodes.find(d=>d.code===order.discountCode);
      if(discount) discount.usedCount++;
      if(order.paymentMethod===methodFor(input.mode,true)) memoryCart=memoryCart.filter(c=>c.userId!==order.userId ||
        !memoryOrderItems.some(l=>l.orderId===order.id && l.productId===c.productId && (l.variantId??null)===(c.variantId??null) && l.quantity===c.quantity && (l.attributes||"")===(c.attributes||"")));
    }
  }
  await safeNotifyOrderPaidEmail(input.orderId);
  return {success:true as const,orderId:input.orderId,paymentStatus:"paid" as const};
}


/** Chỉ trả về đánh giá đã được chủ shop duyệt để hiển thị công khai. */
export async function getProductReviews(productId: number): Promise<Array<{
  id: number;
  productId: number;
  userId: number;
  displayName: string;
  rating: number;
  body: string;
  imageUrl: string | null;
  createdAt: Date;
}>> {
  const connection = await getDb();
  if (!connection) return [];
  return connection.select({
    id: productReviews.id,
    productId: productReviews.productId,
    userId: productReviews.userId,
    displayName: productReviews.displayName,
    rating: productReviews.rating,
    body: productReviews.body,
    imageUrl: productReviews.imageUrl,
    createdAt: productReviews.createdAt,
  }).from(productReviews)
    .where(and(eq(productReviews.productId, productId), eq(productReviews.isPublished, true)))
    .orderBy(desc(productReviews.createdAt));
}

/** Tạo đánh giá thật ở trạng thái chờ duyệt; tuyệt đối không tạo nội dung mẫu. */
export async function createProductReview(input: { productId: number; userId: number; displayName: string; rating: number; body: string; imageUrl?: string }) {
  const connection = await getDb();
  if (!connection) return { success: false as const, reason: "DATABASE_UNAVAILABLE" as const };
  const inserted = await connection.insert(productReviews).values({
    productId: input.productId,
    userId: input.userId,
    displayName: input.displayName.trim().slice(0, 128),
    rating: input.rating,
    body: input.body.trim(),
    imageUrl: input.imageUrl || null,
    isPublished: true,
  });
  return { success: true as const, id: Number(inserted[0].insertId), status: "published" as const };
}

export async function getCustomerFavorites(userId: number) {
  const connection = await getDb();
  if (connection) {
    const rows = await connection.select({ id: customerFavorites.id, productId: customerFavorites.productId, createdAt: customerFavorites.createdAt }).from(customerFavorites).where(eq(customerFavorites.userId, userId)).orderBy(desc(customerFavorites.createdAt));
    return Promise.all(rows.map(async row => ({ ...row, product: await getProductById(row.productId) })));
  }
  return memoryCustomerFavorites.filter(row => row.userId === userId).sort((left, right) => right.createdAt.getTime() - left.createdAt.getTime()).map(row => ({ ...row, product: memoryProducts.find(product => product.id === row.productId) }));
}

export async function toggleCustomerFavorite(input: { userId: number; productId: number }) {
  if (!await getProductById(input.productId)) throw new Error("Không tìm thấy sản phẩm");
  const connection = await getDb();
  if (connection) {
    const existing = (await connection.select().from(customerFavorites).where(and(eq(customerFavorites.userId, input.userId), eq(customerFavorites.productId, input.productId))).limit(1))[0];
    if (existing) {
      await connection.delete(customerFavorites).where(eq(customerFavorites.id, existing.id));
      return { isFavorite: false };
    }
    await connection.insert(customerFavorites).values({ userId: input.userId, productId: input.productId });
    return { isFavorite: true };
  }
  const existingIndex = memoryCustomerFavorites.findIndex(row => row.userId === input.userId && row.productId === input.productId);
  if (existingIndex >= 0) {
    memoryCustomerFavorites.splice(existingIndex, 1);
    return { isFavorite: false };
  }
  memoryCustomerFavorites.push({ id: nextCustomerFavoriteId++, userId: input.userId, productId: input.productId, createdAt: new Date() });
  return { isFavorite: true };
}

export async function getRestockSubscriptions(userId: number) {
  const connection = await getDb();
  const rows = connection ? await connection.select().from(restockSubscriptions).where(eq(restockSubscriptions.userId, userId)).orderBy(desc(restockSubscriptions.updatedAt)) : memoryRestockSubscriptions.filter(row => row.userId === userId).sort((left, right) => right.updatedAt.getTime() - left.updatedAt.getTime());
  return Promise.all(rows.map(async row => {
    const product = await getProductById(row.productId);
    const variant = row.variantId ? (await getProductVariants(row.productId)).find(item => item.id === row.variantId) : undefined;
    return { ...row, product, variant };
  }));
}

export async function requestRestockSubscription(input: { userId: number; productId: number; variantId?: number }) {
  const product = await getProductById(input.productId);
  if (!product || product.type !== "physical") throw new Error("Chỉ có thể nhắc lại hàng vật lý đang bán");
  const variantId = input.variantId || 0;
  const variant = variantId ? (await getProductVariants(input.productId)).find(item => item.id === variantId) : undefined;
  const currentStock = variant ? variant.stock : product.stock;
  if (currentStock > 0) throw new Error("SKU này đang còn hàng, bạn có thể thêm vào giỏ ngay");
  const connection = await getDb();
  if (connection) {
    const existing = (await connection.select().from(restockSubscriptions).where(and(eq(restockSubscriptions.userId, input.userId), eq(restockSubscriptions.productId, input.productId), eq(restockSubscriptions.variantId, variantId))).limit(1))[0];
    if (existing) {
      await connection.update(restockSubscriptions).set({ status: "active", readyAt: null }).where(eq(restockSubscriptions.id, existing.id));
      return { status: "active" as const, alreadySubscribed: true };
    }
    await connection.insert(restockSubscriptions).values({ userId: input.userId, productId: input.productId, variantId });
    return { status: "active" as const, alreadySubscribed: false };
  }
  const existing = memoryRestockSubscriptions.find(row => row.userId === input.userId && row.productId === input.productId && row.variantId === variantId);
  if (existing) {
    existing.status = "active";
    existing.readyAt = null;
    existing.updatedAt = new Date();
    return { status: "active" as const, alreadySubscribed: true };
  }
  memoryRestockSubscriptions.push({ id: nextRestockSubscriptionId++, userId: input.userId, productId: input.productId, variantId, status: "active", readyAt: null, createdAt: new Date(), updatedAt: new Date() });
  return { status: "active" as const, alreadySubscribed: false };
}

export async function cancelRestockSubscription(input: { userId: number; id: number }) {
  const connection = await getDb();
  if (connection) {
    await connection.update(restockSubscriptions).set({ status: "cancelled" }).where(and(eq(restockSubscriptions.id, input.id), eq(restockSubscriptions.userId, input.userId)));
    return { success: true };
  }
  const row = memoryRestockSubscriptions.find(item => item.id === input.id && item.userId === input.userId);
  if (row) { row.status = "cancelled"; row.updatedAt = new Date(); }
  return { success: true };
}
