import BrandLibrary from "@/components/BrandLibrary";
import ArtImport from "@/components/ArtImport";
import { preorderTable } from "../../../shared/preorder-table";
import DriveListingImport from "@/components/DriveListingImport";
import { GumroadEditor } from "@/components/GumroadEditor";
import PayPalConnection from "@/components/PayPalConnection";
import { isInvoice, isPayPalMe, paypalPrice } from "@shared/digital-payment";
import PayPalInvoiceAdmin from "@/components/PayPalInvoiceAdmin";
import { ChartAdmin, ChartSelect, ShirtSetup, salePlan, type ShirtDraft } from "@/components/SizeChartAdmin";
import { chartForSave, chartLibrary, titleWithChart, legacyChart, resolveChart, kitVariants, isTrainingWear, kitVariantCount, type KitPlan } from "../../../shared/size-charts";
import { isApparel } from "@/lib/departments";
import { printMode } from "@/lib/retail-variant-selection";
import { ChangeEvent, FormEvent, useEffect, useRef, useState, useId } from "react";
import StoreLayout from "@/components/StoreLayout";
import CustomerAddressBook from "@/components/CustomerAddressBook";
import AdminOrderCreatedPanel from "@/components/AdminOrderCreatedPanel";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertTriangle, Archive, ArrowDown, ArrowUp, Check, ChevronLeft, CircleOff, CloudUpload, DollarSign, FileArchive, FileSpreadsheet, Image, Link2, Package, Pencil, Plus, Printer, Search, ShieldCheck, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { CATEGORY_ICON_OPTIONS, getCategoryIcon } from "@/lib/category-icons";
import { catalogPriceLabel, productCardGallery } from "@/components/ProductCard";
import { ProductSku } from "@/components/ProductSku";
import { catalogPriceRange, hasVariantSkuConflict, normalizeCatalogGallery, normalizeProductSku, validProductSku } from "../../../shared/catalog-sku";
import { buildProductImageUrls, selectRepresentativeImage } from "@/lib/product-image-selection";

type CategoryDraft = { name: string; nameEn: string; slug: string; description: string; descriptionEn: string; iconKey: string; type: "physical" | "digital" | "all"; isActive: boolean };
type ProductDraft = ShirtDraft & {
  preorderRows?:string;
  fromDrive?:boolean;
  name: string;
  nameEn: string;
  slug: string;
  sku: string;
  description: string;
  descriptionEn: string;
  price: string;
  priceUsd: string;
  categoryId: number;
  image: string;
  gallery: string;
  fileUrl: string;
  videoUrl: string;
  fileSize: string;
  specs: string;
  specsEn: string;
  supplierUrl: string;
  stock: string;
  weightGrams: string;
  purchaseLayout: "classic" | "marketplace";
  orderOnly: boolean;
  minimumOrderQuantity: string;
  featured: boolean;
  isActive: boolean;
};
type VariantDraft = { size: string; color: string; attributes: string; sku: string; image: string; priceAdjustment: string; costPrice: string; stock: string; weightGrams?: string; isActive: boolean };
type WholesaleTierDraft = { minQuantity: string; unitPrice: string };
type ExcelPreview = { checkedCategoryId: number | null; skipDuplicates: boolean; pendingCount: number; sheetName: string; rowCount: number; productCount: number; variantCount: number; errors: Array<{ row: number; message: string }>; imageWarnings: string[]; duplicates: string[]; products: Array<{
  sizeChartId?:string; productSku?: string; maxPrice: number; physical: boolean | null;
  variantRows: Array<{ row: number; sku: string; price: number; options: string }>;
  name: string; slug: string; price: number; image: string; imageCount: number; hasImage: boolean; tags: string; stock: number; variants: number; options: Array<{ name: string; values: string[] }> }> };

const emptyCategory: CategoryDraft = { name: "", nameEn: "", slug: "", description: "", descriptionEn: "", iconKey: "Package", type: "all", isActive: true };

async function downloadSkuTemplate() {
  try {
    const XLSX = await import("xlsx");
    const headers = ["Đường dẫn/Alias", "Tên sản phẩm*", "Mã SKU sản phẩm", "Mã SKU biến thể",
      "Giá", "Thuộc tính 1", "Giá trị thuộc tính 1", "Thuộc tính 2", "Giá trị thuộc tính 2",
      "Thuộc tính 3", "Giá trị thuộc tính 3", "Ảnh đại diện", "Ảnh phiên bản", "Ảnh 1", "Ảnh 2",
      "Mô tả sản phẩm", "Thông số", "Tags", "Bảng size"];
    const workbook = XLSX.utils.book_new();
    const sheet = XLSX.utils.aoa_to_sheet([headers]);
    sheet["!cols"] = headers.map((label, i) => ({ wch: i === 1 ? 36 : Math.max(18, label.length + 6) }));
    XLSX.utils.book_append_sheet(workbook, sheet, "Sản phẩm");
    const guide = XLSX.utils.aoa_to_sheet([
      ["Ví dụ minh họa. Chỉ trang Sản phẩm được nhập."],
      ["Dùng một dòng cho mỗi biến thể. Giữ nguyên Alias và SKU sản phẩm trong cùng nhóm."],
      ["Để trống mã nếu muốn hệ thống tự cấp. Chọn định dạng Văn bản trước khi nhập mã có số 0 ở đầu."],
      ["Nhập giá bán từng biến thể bằng đồng Việt Nam. Ảnh bìa và ảnh phiên bản dùng liên kết trực tiếp."],
      ["Áo tự nhận bảng theo tên. Có thể nhập Player, Fan, HD hoặc tên hãng vào cột Bảng size."],
      [], headers,
      ["ao-do", "Áo đỏ", "AO-DO", "AO-DO-M", 119000, "Kiểu in", "Không in", "Size", "M"],
      ["ao-do", "", "AO-DO", "AO-DO-IN-M", 149000, "Kiểu in", "Có in", "Size", "M"],
      ["ao-do", "", "AO-DO", "AO-DO-L", 119000, "Kiểu in", "Không in", "Size", "L"],
      ["ao-do", "", "AO-DO", "AO-DO-IN-L", 149000, "Kiểu in", "Có in", "Size", "L"],
      ["ao-clb", "Áo CLB", "AO-CLB", "CLB-01-S", 119000, "Mẫu", "01", "Kiểu in", "Không in", "Size", "S"],
      ["ao-clb", "", "AO-CLB", "CLB-01-IN-S", 149000, "Mẫu", "01", "Kiểu in", "Có in", "Size", "S"],
      ["ao-clb", "", "AO-CLB", "CLB-02-S", 119000, "Mẫu", "02", "Kiểu in", "Không in", "Size", "S"],
      ["ao-clb", "", "AO-CLB", "CLB-02-IN-S", 149000, "Mẫu", "02", "Kiểu in", "Có in", "Size", "S"],
    ]);
    guide["!cols"] = sheet["!cols"];
    XLSX.utils.book_append_sheet(workbook, guide, "Hướng dẫn");
    XLSX.writeFile(workbook, "DHL-Stores-SKU.xlsx");
  } catch {
    toast.error("Không tạo được tệp Excel mẫu. Hãy thử lại.");
  }
}

const EXCEL_TEMPLATE_OPTIONS = [
  { key: "sku", label: "Sản phẩm và SKU biến thể", description: "Mỗi biến thể một dòng, có cột mã sản phẩm và mã biến thể riêng. Xem ví dụ ở trang Hướng dẫn.", categorySlug: "", downloadUrl: "" },
  { key: "common", label: "Mẫu Excel chung", description: "Nhiều tab sản phẩm, thông số, phân loại, nội dung và link ảnh.", categorySlug: "", downloadUrl: "" },
  { key: "football-hd", label: "Quần Áo Bóng Đá HD", description: "Mẫu phẳng cho áo/quần bóng đá: Kiểu, Kích cỡ, SKU, giá, tồn, ảnh và gallery.", categorySlug: "quan-ao-bong-da-hd", downloadUrl: "/templates/quan-ao-bong-da-hd.xlsx" },
] as const;
const emptyProduct: ProductDraft = {
  name: "", nameEn: "", slug: "", sku: "", description: "", descriptionEn: "", price: "", priceUsd: "", categoryId: 0, image: "generated:catalog-cover", gallery: "", fileUrl: "", videoUrl: "", fileSize: "", specs: "", specsEn: "", supplierUrl: "", stock: "0", weightGrams: "0", purchaseLayout: "classic", orderOnly: false, minimumOrderQuantity: "1", featured: false, isActive: true,
};
const emptyVariant: VariantDraft = { size: "", color: "", attributes: "", sku: "", image: "", priceAdjustment: "0", costPrice: "0", stock: "0", weightGrams: "", isActive: true };

function slugify(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/đ/g, "d").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function formatCurrency(value: string | number) {
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(Number(value));
}

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function escapePrintText(value: unknown) {
  return String(value ?? "").replace(/[&<>'"]/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[character] || character));
}

function OrderTrackingTimeline({ orderId }: { orderId: number }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ stage: "Đã rời kho người bán", carrier: "J&T", trackingNumber: "", trackingUrl: "", status: "in_transit" as "pending" | "in_transit" | "delivered" | "exception" | "updated", location: "", description: "", eventTime: "" });
  const eventsQuery = trpc.store.trackingEvents.useQuery({ orderId }, { enabled: open });
  const addEvent = trpc.store.addTrackingEvent.useMutation({
    onSuccess: () => {
      toast.success("Đã thêm chặng vận chuyển");
      eventsQuery.refetch();
      setDraft(current => ({ ...current, trackingNumber: "", trackingUrl: "", location: "", description: "", eventTime: "" }));
    },
    onError: error => toast.error(error.message),
  });
  return <div className="mt-4 border-t border-slate-200 pt-3"><Button type="button" size="sm" variant="outline" className="border-indigo-200 text-indigo-700 hover:bg-indigo-50" onClick={() => setOpen(current => !current)}>{open ? "Ẩn timeline" : "Xem timeline & thêm chặng"}</Button>{open && <div className="mt-3 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(19rem,.8fr)]"><div className="rounded-xl border border-indigo-100 bg-white"><div className="border-b border-indigo-100 bg-indigo-50/60 px-4 py-3"><p className="text-xs font-black text-indigo-900">Timeline vận chuyển</p><p className="mt-1 text-[11px] text-slate-500">Theo dõi riêng từng chặng 1688, YTO, J&T và kho trung chuyển.</p></div><div className="divide-y divide-slate-100">{eventsQuery.isLoading ? <p className="p-4 text-xs text-slate-500">Đang tải timeline…</p> : !(eventsQuery.data || []).length ? <p className="p-4 text-xs text-slate-500">Chưa có chặng nào. Thêm mã vận đơn đầu tiên ở bên cạnh.</p> : (eventsQuery.data || []).map(event => <div key={event.id} className="flex gap-3 p-3"><div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-indigo-500" /><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className="text-xs font-black text-slate-900">{event.stage}</p>{event.carrier && <Badge className="bg-slate-100 text-slate-700">{event.carrier}</Badge>}{event.status === "delivered" && <Badge className="bg-emerald-100 text-emerald-700">Đã giao</Badge>}</div><p className="mt-1 text-[11px] text-slate-500">{[event.trackingNumber, event.location, event.description].filter(Boolean).join(" · ") || "Chưa có ghi chú"}</p><time className="mt-1 block text-[10px] text-slate-400">{new Date(event.eventTime).toLocaleString("vi-VN")}</time></div>{event.trackingUrl && <a href={event.trackingUrl} target="_blank" rel="noreferrer" className="shrink-0 text-[11px] font-bold text-indigo-700 hover:underline">Tra cứu</a>}</div>)}</div></div><form className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4" onSubmit={event => { event.preventDefault(); addEvent.mutate({ orderId, ...draft, eventTime: draft.eventTime || undefined, orderStage: draft.status === "delivered" ? "tracking" : undefined }); }}><p className="text-xs font-black text-slate-900">Thêm chặng vận chuyển</p><Input value={draft.stage} onChange={event => setDraft(current => ({ ...current, stage: event.target.value }))} placeholder="Ví dụ: Đã rời kho Nam Ninh" required /><div className="grid gap-2 sm:grid-cols-2"><Input value={draft.carrier} onChange={event => setDraft(current => ({ ...current, carrier: event.target.value }))} placeholder="Đơn vị: J&T / YTO / 1688" /><select value={draft.status} onChange={event => setDraft(current => ({ ...current, status: event.target.value as typeof current.status }))} className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm"><option value="pending">Chờ xử lý</option><option value="in_transit">Đang vận chuyển</option><option value="delivered">Đã giao</option><option value="exception">Có vấn đề</option></select></div><Input value={draft.trackingNumber} onChange={event => setDraft(current => ({ ...current, trackingNumber: event.target.value }))} placeholder="Mã vận đơn chặng này" /><Input value={draft.trackingUrl} onChange={event => setDraft(current => ({ ...current, trackingUrl: event.target.value }))} placeholder="Link tra cứu (nếu có)" type="url" /><div className="grid gap-2 sm:grid-cols-2"><Input value={draft.location} onChange={event => setDraft(current => ({ ...current, location: event.target.value }))} placeholder="Vị trí hiện tại" /><Input type="datetime-local" value={draft.eventTime} onChange={event => setDraft(current => ({ ...current, eventTime: event.target.value }))} /></div><Textarea value={draft.description} onChange={event => setDraft(current => ({ ...current, description: event.target.value }))} placeholder="Ghi chú trạng thái, dự kiến giao…" /><Button type="submit" disabled={addEvent.isPending} className="w-full bg-indigo-600 font-black text-white hover:bg-indigo-700">{addEvent.isPending ? "Đang lưu…" : "Lưu chặng vận chuyển"}</Button></form></div>}</div>;
}

export default function AdminOrders() {
  const { user, isAuthenticated } = useAuth();
  const [location, setLocation] = useLocation();
  const utils = trpc.useUtils();
  const uploadRef = useRef<HTMLInputElement>(null);
  const excelInputRef = useRef<HTMLInputElement>(null);
  const [categoryText,setCategoryText]=useState("");
  const [categoryType,setCategoryType]=useState("any");
  const [categoryDraft, setCategoryDraft] = useState<CategoryDraft>(emptyCategory);
  const [productDraft, setProductDraft] = useState<ProductDraft>(emptyProduct);
  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(null);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [selectedVariantProductId, setSelectedVariantProductId] = useState<number | null>(null);
  const [editingVariantId, setEditingVariantId] = useState<number | null>(null);
  const [variantDraft, setVariantDraft] = useState<VariantDraft>(emptyVariant);
  const [draggedVariantId, setDraggedVariantId] = useState<number | null>(null);
  const [selectedSkuIds, setSelectedSkuIds] = useState<number[]>([]);
  const [skuDrafts, setSkuDrafts] = useState<Record<number, Pick<VariantDraft, "priceAdjustment" | "costPrice" | "stock" | "isActive">>>({});
  const [skuSortMode, setSkuSortMode] = useState<"manual" | "name" | "priceLow" | "priceHigh">("manual");
  const [variantOrderDraft, setVariantOrderDraft] = useState<number[]>([]);
  const [skuSearch, setSkuSearch] = useState("");
  const [skuFilter, setSkuFilter] = useState<"all" | "attention" | "low" | "out" | "hidden" | "noImage">("all");
  const [bulkSkuStock, setBulkSkuStock] = useState("");
  const [bulkSkuPrice, setBulkSkuPrice] = useState("");
  const [bulkSkuCost, setBulkSkuCost] = useState("");
  const [wholesaleTierDrafts, setWholesaleTierDrafts] = useState<WholesaleTierDraft[]>([{ minQuantity: "10", unitPrice: "" }, { minQuantity: "25", unitPrice: "" }, { minQuantity: "50", unitPrice: "" }]);
  const [orderTrackingDrafts, setOrderTrackingDrafts] = useState<Record<number, string>>({});
  const [orderTrackingStageDrafts, setOrderTrackingStageDrafts] = useState<Record<number, "ordered" | "central_warehouse" | "ready_hanoi" | "tracking">>({});
  const [uploadTarget, setUploadTarget] = useState<"image" | "file" | null>(null);
  const [activeTab, setActiveTab] = useState(()=>{
    const tab=new URLSearchParams(window.location.search).get("tab");
    return tab && ["orders","brands","sizes","categories"].includes(tab) ? tab : "products";
  });
  const [focusChart,focusOnChart]=useState("");
  const [returnToProduct,setReturnToProduct]=useState(false);
  const [apparelCategory,setApparelCategory]=useState(false);
  const editChart=(id:string)=>{focusOnChart(id);setActiveTab("sizes")};
  const addCategory=(fromProduct:boolean)=>{
    setReturnToProduct(fromProduct);
    setApparelCategory(false);
    setEditingCategoryId(null);
    setCategoryDraft({...emptyCategory,type:"physical"});
    setActiveTab("categories");
    requestAnimationFrame(()=>document.getElementById("new-category")?.scrollIntoView({block:"start"}));
  };
  const [inventorySearch, setInventorySearch] = useState("");
  const [catalogSearch, setCatalogSearch] = useState("");
  const [catalogCategoryFilter, setCatalogCategoryFilter] = useState(0);
  const [inventoryReason, setInventoryReason] = useState("Kiểm kê kho");
  const [inventoryDraftStocks, setInventoryDraftStocks] = useState<Record<string, string>>({});
  const [selectedInventoryRows, setSelectedInventoryRows] = useState<string[]>([]);
  const [catalogInventoryFilter, setCatalogInventoryFilter] = useState<"all" | "inStock" | "low" | "out" | "attention">("all");
  const [catalogInventorySort, setCatalogInventorySort] = useState<"attention" | "stockAsc" | "stockDesc" | "name">("attention");
  const [expandedCatalogInventoryId, setExpandedCatalogInventoryId] = useState<number | null>(null);
  const [inventoryHistoryProductId, setInventoryHistoryProductId] = useState(0);
  const [adminOrderCustomerId, setAdminOrderCustomerId] = useState(0);
  const [adminOrderSearch, setAdminOrderSearch] = useState("");
  const [adminOrderQuantities, setAdminOrderQuantities] = useState<Record<string, string>>({});
  const [adminOrderShipping, setAdminOrderShipping] = useState({ name: "", phone: "", address: "", note: "" });
  const [adminOrderAddressId, setAdminOrderAddressId] = useState(0);
  const [adminOrderAddressMode, setAdminOrderAddressMode] = useState<"saved" | "new">("saved");
  const [lastCreatedOrderCode, setLastCreatedOrderCode] = useState<string | null>(null);
  const [optionGroupsDraft, setOptionGroupsDraft] = useState("");
  const [combinationDefaults, setCombinationDefaults] = useState({ skuPrefix: "", stock: "0", priceAdjustment: "0" });
  const excelReadId = useRef(0);
  const [excelImportFile, setExcelImportFile] = useState<{ fileName: string; base64: string } | null>(null);
  const [excelPreview, setExcelPreview] = useState<ExcelPreview | null>(null);
  const [chartChoices,setChartChoices] = useState<{slug:string;id:string}[]>([]);
  const [excelCategoryId, setExcelCategoryId] = useState(0);
  const [excelTemplateKey, setExcelTemplateKey] = useState<(typeof EXCEL_TEMPLATE_OPTIONS)[number]["key"]>("sku");
  const [revenueRange, setRevenueRange] = useState<"today" | "7d" | "30d" | "month" | "year">("month");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<"all" | "pending" | "processing" | "shipping" | "completed" | "cancelled">("all");

  const isAdmin = isAuthenticated && user?.role === "owner";
  const categoriesQuery = trpc.catalogAdmin.categories.useQuery(undefined, { enabled: isAdmin });
  const chartQuery=trpc.catalogAdmin.sizeCharts.useQuery(undefined,{enabled:isAdmin});
  const charts=chartQuery.data||chartLibrary();
  const productsQuery = trpc.catalogAdmin.products.useQuery(undefined, { enabled: isAdmin });
  const variantsQuery = trpc.catalogAdmin.productVariants.useQuery({ productId: selectedVariantProductId || undefined }, { enabled: isAdmin && Boolean(selectedVariantProductId) });
  const wholesaleTiersQuery = trpc.catalogAdmin.productWholesaleTiers.useQuery({ productId: selectedVariantProductId || 1 }, { enabled: isAdmin && Boolean(selectedVariantProductId) });
  const optionGroupsQuery = trpc.catalogAdmin.productOptionGroups.useQuery({ productId: selectedVariantProductId || 1 }, { enabled: isAdmin && Boolean(selectedVariantProductId) });
  const mediaQuery = trpc.catalogAdmin.media.useQuery(undefined, { enabled: isAdmin });
  const ordersQuery = trpc.store.orders.useQuery(undefined, { enabled: isAdmin });
  const usersQuery = trpc.store.usersList.useQuery(undefined, { enabled: isAdmin });
  const customerAddressesQuery = trpc.store.customerShippingAddresses.useQuery({ customerId: adminOrderCustomerId }, { enabled: isAdmin && Boolean(adminOrderCustomerId) });
  const inventoryQuery = trpc.operations.inventory.useQuery(undefined, { enabled: isAdmin });
  const inventoryMovementsQuery = trpc.operations.inventoryMovements.useQuery(undefined, { enabled: isAdmin });
  const categories = categoriesQuery.data || [];
  useEffect(() => {
    const template = EXCEL_TEMPLATE_OPTIONS.find(option => option.key === excelTemplateKey);
    if (!template?.categorySlug) return;
    const category = categories.find(item => item.slug === template.categorySlug && item.type === "physical");
    if (category) setExcelCategoryId(category.id);
  }, [categories, excelTemplateKey]);
  const products = productsQuery.data || [];
  const variants = variantsQuery.data || [];
  const allVariantsQuery = trpc.catalogAdmin.productVariants.useQuery(undefined, { enabled: isAdmin });
  const allVariants = allVariantsQuery.data || [];
  const skuGroups = new Map<string, typeof allVariants>();
  for (const variant of allVariants) { const key = variant.sku?.trim().toUpperCase(); if (key) skuGroups.set(key, [...(skuGroups.get(key) || []), variant]); }
  const duplicateVariantGroups = Array.from(skuGroups.entries()).filter(([, group]) =>
    group.length > 1 && group.some(variant => hasVariantSkuConflict(variant, group)));
  const missingVariantSkus = allVariants.filter(variant => !variant.sku?.trim());
  const missingProductSkus = products.filter(product => !product.sku || !validProductSku(product.sku));
  const productSkuCounts = new Map<string, number>();
  for (const product of products) if (product.sku) productSkuCounts.set(product.sku, (productSkuCounts.get(product.sku) || 0) + 1);
  const duplicateProductSkuCount = Array.from(productSkuCounts.values()).filter(count => count > 1).length;
  const wholesaleTiers = wholesaleTiersQuery.data || [];
  const media = mediaQuery.data || [];
  const orders = ordersQuery.data || [];
  const users = usersQuery.data || [];
  const ownerUser = user?.role === "owner" ? user : null;
  const orderSearchTerm = orderSearch.trim().toLocaleLowerCase("vi");
  const filteredAdminOrders = orders.filter(order => {
    const customer = users.find(member => member.id === order.userId);
    const customerText = `${customer?.name || ""} ${customer?.username || ""} ${customer?.email || ""} ${order.shippingName || ""} ${order.orderCode || ""} #${order.id}`.toLocaleLowerCase("vi");
    const matchesSearch = !orderSearchTerm || customerText.includes(orderSearchTerm);
    const matchesStatus = orderStatusFilter === "all" || (orderStatusFilter === "pending" ? order.paymentStatus === "pending" : order.status === orderStatusFilter);
    return matchesSearch && matchesStatus;
  });
  const orderOverview = {
    total: orders.length,
    pending: orders.filter(order => order.paymentStatus === "pending" || order.status === "pending").length,
    active: orders.filter(order => ["processing", "shipping"].includes(order.status)).length,
    recentCustomers: new Set(orders.filter(order => Date.now() - new Date(order.createdAt).getTime() <= 7 * 24 * 60 * 60 * 1000).map(order => order.userId)).size,
  };
  const allInventoryRows = inventoryQuery.data || [];
  const inventoryRows = allInventoryRows.filter(row => `${row.productName} ${row.variantLabel} ${row.sku}`.toLowerCase().includes(inventorySearch.toLowerCase()));
  const selectedInventoryChanges = allInventoryRows.filter(row => selectedInventoryRows.includes(`${row.target}:${row.id}`)).map(row => ({ target: row.target, id: row.id, stock: Number(inventoryDraftStocks[`${row.target}:${row.id}`] ?? row.stock) }));
  const catalogInventoryByProduct = new Map<number, { totalStock: number; skuCount: number; lowCount: number; outCount: number }>();
  for (const row of allInventoryRows) {
    const current = catalogInventoryByProduct.get(row.productId) || { totalStock: 0, skuCount: 0, lowCount: 0, outCount: 0 };
    catalogInventoryByProduct.set(row.productId, { totalStock: current.totalStock + Math.max(0, Number(row.stock) || 0), skuCount: current.skuCount + 1, lowCount: current.lowCount + Number(row.stock > 0 && row.stock <= 5), outCount: current.outCount + Number(row.stock <= 0) });
  }
  const getCatalogInventoryStatus = (product: typeof products[number]) => {
    const inventory = catalogInventoryByProduct.get(product.id);
    if (product.type !== "physical") return { label: "Tài nguyên số", tone: "bg-blue-100 text-blue-800", rank: 4 };
    if (!inventory || inventory.totalStock <= 0) return { label: "Hết hàng", tone: "bg-rose-100 text-rose-700", rank: 0 };
    if (inventory.lowCount > 0) return { label: `${inventory.lowCount} SKU sắp hết`, tone: "bg-sky-100 text-sky-800", rank: 1 };
    return { label: `Còn ${inventory.totalStock}`, tone: "bg-emerald-100 text-emerald-800", rank: 2 };
  };
  const catalogInventoryCounts = {
    all: products.length,
    inStock: products.filter(product => product.type === "physical" && (catalogInventoryByProduct.get(product.id)?.totalStock || 0) > 0).length,
    low: products.filter(product => product.type === "physical" && (catalogInventoryByProduct.get(product.id)?.lowCount || 0) > 0).length,
    out: products.filter(product => product.type === "physical" && (catalogInventoryByProduct.get(product.id)?.totalStock || 0) <= 0).length,
  };
  const visibleCatalogProducts = products.filter(product => {
    if (catalogCategoryFilter > 0 && product.categoryId !== catalogCategoryFilter) return false;
    const inventory = catalogInventoryByProduct.get(product.id);
    if (catalogInventoryFilter === "all") return true;
    if (product.type !== "physical") return false;
    if (catalogInventoryFilter === "inStock") return (inventory?.totalStock || 0) > 0;
    if (catalogInventoryFilter === "low") return (inventory?.lowCount || 0) > 0;
    if (catalogInventoryFilter === "out") return (inventory?.totalStock || 0) <= 0;
    return (inventory?.totalStock || 0) <= 0 || (inventory?.lowCount || 0) > 0;
  }).sort((left, right) => {
    const leftInventory = catalogInventoryByProduct.get(left.id)?.totalStock || 0;
    const rightInventory = catalogInventoryByProduct.get(right.id)?.totalStock || 0;
    if (catalogInventorySort === "name") return left.name.localeCompare(right.name, "vi");
    if (catalogInventorySort === "stockAsc") return leftInventory - rightInventory || left.name.localeCompare(right.name, "vi");
    if (catalogInventorySort === "stockDesc") return rightInventory - leftInventory || left.name.localeCompare(right.name, "vi");
    return getCatalogInventoryStatus(left).rank - getCatalogInventoryStatus(right).rank || leftInventory - rightInventory || left.name.localeCompare(right.name, "vi");
  });
  const visibleCatalogInventoryRowKeys = allInventoryRows.filter(row => visibleCatalogProducts.some(product => product.id === row.productId)).map(row => `${row.target}:${row.id}`);
  const selectedInventoryChangedCount = selectedInventoryChanges.filter(change => {
    const row = allInventoryRows.find(item => item.target === change.target && item.id === change.id);
    return row ? row.stock !== change.stock : false;
  }).length;
  const inventoryMovementRows = (inventoryMovementsQuery.data || []).filter(movement => !inventoryHistoryProductId || movement.productId === inventoryHistoryProductId).map(movement => {
    const product = products.find(item => item.id === movement.productId);
    const inventoryRow = movement.variantId ? allInventoryRows.find(row => row.target === "variant" && row.id === movement.variantId) : allInventoryRows.find(row => row.target === "product" && row.id === movement.productId);
    const delta = movement.quantityAfter - movement.quantityBefore;
    return { ...movement, productName: product?.name || `Sản phẩm #${movement.productId}`, variantLabel: inventoryRow?.variantLabel || (movement.variantId ? `SKU #${movement.variantId}` : "Kho mặc định"), sku: inventoryRow?.sku || "", delta };
  });
  const adminOrderInventoryRows = allInventoryRows.filter(row => `${row.productName} ${row.variantLabel} ${row.sku}`.toLocaleLowerCase("vi").includes(adminOrderSearch.trim().toLocaleLowerCase("vi")));
  const adminOrderItems = allInventoryRows.flatMap(row => {
    const key = `${row.target}:${row.id}`;
    const quantity = Number(adminOrderQuantities[key] || 0);
    return Number.isInteger(quantity) && quantity > 0 ? [{ productId: row.productId, variantId: row.variantId ?? undefined, quantity, row, key }] : [];
  });
  const adminOrderHasInsufficientStock = adminOrderItems.some(item => item.quantity > item.row.stock);
  const adminOrderOverstockItems = adminOrderItems.filter(item => item.quantity > item.row.stock);
  const adminOrderSuggestions = adminOrderSearch.trim() ? adminOrderInventoryRows.slice(0, 6) : [];
  const customerAddresses = customerAddressesQuery.data || [];
  const selectedCustomerAddress = customerAddresses.find(address => address.id === adminOrderAddressId) || customerAddresses.find(address => address.isDefault) || customerAddresses[0];
  useEffect(() => {
    if (!adminOrderCustomerId || adminOrderAddressMode !== "saved" || !selectedCustomerAddress) return;
    setAdminOrderAddressId(current => current || selectedCustomerAddress.id);
    setAdminOrderShipping(current => current.name === selectedCustomerAddress.recipientName && current.phone === selectedCustomerAddress.phone && current.address === selectedCustomerAddress.address ? current : { ...current, name: selectedCustomerAddress.recipientName, phone: selectedCustomerAddress.phone, address: selectedCustomerAddress.address });
  }, [adminOrderCustomerId, adminOrderAddressMode, selectedCustomerAddress?.id, selectedCustomerAddress?.recipientName, selectedCustomerAddress?.phone, selectedCustomerAddress?.address]);
  const printOrderInvoice = (order: typeof orders[number]) => {
    const printWindow = window.open("", `dhlstores-invoice-${order.orderCode}`, "noopener,noreferrer,width=860,height=900");
    if (!printWindow) {
      toast.error("Trình duyệt đang chặn cửa sổ in. Hãy cho phép pop-up rồi thử lại.");
      return;
    }
    const rows = (order.items || []).map(item => {
      const product = item.product || products.find(candidate => candidate.id === item.productId);
      const label = `${product?.name || `Sản phẩm #${item.productId}`}${item.variantLabel ? ` · ${item.variantLabel}` : ""}`;
      const lineTotal = Number(item.price || 0) * Number(item.quantity || 0);
      return `<tr><td>${escapePrintText(label)}</td><td class="number">${escapePrintText(item.quantity)}</td><td class="number">${escapePrintText(formatCurrency(item.price || 0))}</td><td class="number">${escapePrintText(formatCurrency(lineTotal))}</td></tr>`;
    }).join("");
    const recipient = [order.shippingName, order.shippingPhone, order.shippingAddress].filter(Boolean).map(escapePrintText).join("<br />") || "Chưa cập nhật thông tin giao hàng";
    const payment = order.paymentStatus === "paid" ? "Đã thanh toán" : "Chờ thanh toán";
    printWindow.document.write(`<!doctype html><html lang="vi"><head><meta charset="utf-8" /><title>Hóa đơn ${escapePrintText(order.orderCode)}</title><style>body{font-family:Arial,'Noto Sans',sans-serif;color:#0f172a;margin:0;padding:36px;line-height:1.45}.top{display:flex;justify-content:space-between;gap:24px;border-bottom:3px solid #38bdf8;padding-bottom:20px}.brand{font-size:26px;font-weight:900;letter-spacing:-.04em}.eyebrow{font-size:11px;font-weight:800;letter-spacing:.12em;color:#b45309;text-transform:uppercase}.invoice{font-size:22px;font-weight:900;text-align:right}.muted{font-size:12px;color:#64748b}.grid{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin:28px 0}.card{border:1px solid #cbd5e1;border-radius:12px;padding:16px}.label{font-size:10px;color:#64748b;font-weight:800;letter-spacing:.1em;text-transform:uppercase;margin-bottom:6px}table{width:100%;border-collapse:collapse;margin-top:18px}th{font-size:10px;text-transform:uppercase;letter-spacing:.08em;text-align:left;background:#f8fafc;color:#475569}th,td{padding:11px;border-bottom:1px solid #e2e8f0}.number{text-align:right;white-space:nowrap}.totals{margin-top:18px;margin-left:auto;width:280px}.total-row{display:flex;justify-content:space-between;padding:7px 0}.grand{border-top:2px solid #0f172a;font-size:18px;font-weight:900;margin-top:4px;padding-top:10px}@media print{body{padding:20px}}</style></head><body><div class="top"><div><div class="eyebrow">DHL Stores · Digital Resource Hub</div><div class="brand">DHL STORES</div><div class="muted">Hóa đơn bán hàng / Phiếu tạo đơn quản trị</div></div><div><div class="invoice">#${escapePrintText(order.orderCode)}</div><div class="muted">${escapePrintText(new Date(order.createdAt).toLocaleString("vi-VN"))}</div></div></div><div class="grid"><section class="card"><div class="label">Người nhận</div><strong>${recipient}</strong>${order.shippingNote ? `<div class="muted" style="margin-top:8px">Ghi chú: ${escapePrintText(order.shippingNote)}</div>` : ""}</section><section class="card"><div class="label">Trạng thái đơn</div><strong>${escapePrintText(payment)}</strong><div class="muted" style="margin-top:8px">${order.shippingMethod ? `Vận chuyển: ${escapePrintText(order.shippingMethod.toUpperCase())}` : "Không yêu cầu vận chuyển"}</div></section></div><table><thead><tr><th>Sản phẩm / SKU</th><th class="number">SL</th><th class="number">Đơn giá</th><th class="number">Thành tiền</th></tr></thead><tbody>${rows || "<tr><td colspan=\"4\">Không có dòng hàng.</td></tr>"}</tbody></table><div class="totals"><div class="total-row"><span>Phí giao hàng</span><strong>${escapePrintText(formatCurrency(order.shippingFee || 0))}</strong></div><div class="total-row grand"><span>Tổng thanh toán</span><span>${escapePrintText(formatCurrency(order.totalAmount))}</span></div></div><p class="muted" style="margin-top:42px">Chứng từ được tạo từ đơn hàng thực tế trên DHL Stores. Dùng hộp thoại in của trình duyệt để in hoặc chọn “Lưu dưới dạng PDF”.</p><script>window.onload=()=>{window.focus();window.print()}</script></body></html>`);
    printWindow.document.close();
  };
  const selectedCategoryName = (categoryId: number) => categories.find(category => category.id === categoryId)?.name || "Chưa phân loại";
  const selectedProductCategory = categories.find(category => category.id === productDraft.categoryId);
  const shirtForm=!!selectedProductCategory && isApparel({...productDraft,type:selectedProductCategory.type,categorySlug:selectedProductCategory.slug});
  const excelCategory=categories.find(c=>c.id===excelCategoryId);
  const excelShirts=!!excelCategory && isApparel({type:excelCategory.type,categorySlug:excelCategory.slug,categoryId:excelCategory.id,slug:""});
  const draftTitle={...productDraft,categorySlug:selectedProductCategory?.slug};
  const allowPrint = !isTrainingWear(draftTitle);
  const draftChart=shirtForm ? resolveChart(draftTitle,charts,productDraft.sizeChartId) : undefined;
  const createShirt=!!draftChart?.rows.length && !editingProductId && !productDraft.manual;
  const catalogSearchTerm = catalogSearch.trim().toLocaleLowerCase("vi");
  const catalogSearchResults = !catalogSearchTerm ? [] : products.filter(product => {
    const productText = `${product.name} ${product.slug} ${product.sku || ""} ${selectedCategoryName(product.categoryId)}`.toLocaleLowerCase("vi");
    if (productText.includes(catalogSearchTerm)) return true;
    return (inventoryQuery.data || []).some(row => row.productName === product.name && `${row.variantLabel} ${row.sku}`.toLocaleLowerCase("vi").includes(catalogSearchTerm));
  });
  const savedVariantOrder = variants.map(variant => variant.id);
  const orderedVariants = variantOrderDraft.length === variants.length ? variantOrderDraft.map(id => variants.find(variant => variant.id === id)).filter((variant): variant is typeof variants[number] => Boolean(variant)) : [...variants];
  const hasPendingSkuOrder = variantOrderDraft.length === savedVariantOrder.length && variantOrderDraft.some((id, index) => id !== savedVariantOrder[index]);
  const skuSearchTerm = skuSearch.trim().toLocaleLowerCase("vi");
  const skuHealth = { low: variants.filter(variant => variant.stock > 0 && variant.stock <= 5).length, out: variants.filter(variant => variant.stock <= 0).length, hidden: variants.filter(variant => !variant.isActive).length, noImage: variants.filter(variant => !variant.image).length };
  const changedSkuCount = variants.filter(variant => {
    const draft = skuDrafts[variant.id];
    return Boolean(draft) && (String(draft.stock) !== String(variant.stock) || String(draft.costPrice) !== String(variant.costPrice) || String(draft.priceAdjustment) !== String(variant.priceAdjustment) || draft.isActive !== variant.isActive);
  }).length;
  const filteredSkuVariants = orderedVariants.filter(variant => {
    const matchesSearch = !skuSearchTerm || `${variant.sku || ""} ${variant.color || ""} ${variant.size || ""} ${variant.attributes || ""}`.toLocaleLowerCase("vi").includes(skuSearchTerm);
    if (!matchesSearch) return false;
    if (skuFilter === "low") return variant.stock > 0 && variant.stock <= 5;
    if (skuFilter === "out") return variant.stock <= 0;
    if (skuFilter === "hidden") return !variant.isActive;
    if (skuFilter === "noImage") return !variant.image;
    if (skuFilter === "attention") return variant.stock <= 5 || !variant.isActive || !variant.image;
    return true;
  });
  const visibleSkuVariants = [...filteredSkuVariants].sort((a, b) => {
    if (skuSortMode === "name") return `${a.color || ""} ${a.size || ""} ${a.sku || ""}`.localeCompare(`${b.color || ""} ${b.size || ""} ${b.sku || ""}`, "vi");
    if (skuSortMode === "priceLow") return Number(a.priceAdjustment) - Number(b.priceAdjustment) || a.sortOrder - b.sortOrder;
    if (skuSortMode === "priceHigh") return Number(b.priceAdjustment) - Number(a.priceAdjustment) || a.sortOrder - b.sortOrder;
    return a.sortOrder - b.sortOrder || a.id - b.id;
  });

  const selectProductForEdit = (product: typeof products[number]) => {
    setEditingProductId(product.id);
    setSelectedVariantProductId(product.type === "physical" ? product.id : null);
    setEditingVariantId(null);
    setVariantDraft(emptyVariant);
    const tag={...product,categorySlug:categories.find(c=>c.id===product.categoryId)?.slug};
    const sizeChartId=product.sizeChartId || (isApparel(tag) && !resolveChart(tag,charts) ? legacyChart(tag,charts)?.id : undefined);
    setProductDraft({ sizeChartId, name: product.name, nameEn: product.nameEn || "", slug: product.slug, sku: product.sku || "", description: product.description || "", descriptionEn: product.descriptionEn || "", price: product.price, priceUsd: product.priceUsd || "", categoryId: product.categoryId, image: product.image, gallery: (product.gallery || []).join("\n"), fileUrl: product.fileUrl || "", videoUrl: product.videoUrl || "", fileSize: product.fileSize || "", specs: product.specs || "", specsEn: product.specsEn || "", supplierUrl: product.supplierUrl || "", stock: String(product.stock), weightGrams: String(product.weightGrams || 0), purchaseLayout: product.purchaseLayout || "classic", orderOnly: product.orderOnly === true, minimumOrderQuantity: String(product.minimumOrderQuantity || 1), featured: product.featured, isActive: product.isActive !== false });
  };

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const targetId = Number(query.get("editProduct"));
    const target = products.find(product => product.id === targetId);
    if (target) {
      selectProductForEdit(target);
      setActiveTab("products");
    }
    const variantProductId = Number(query.get("variantProduct"));
    if (variantProductId) {
      setSelectedVariantProductId(variantProductId);
      setActiveTab("variants");
    }
  }, [location, products]);

  useEffect(() => {
    const editVariantId = Number(new URLSearchParams(window.location.search).get("editVariant"));
    const variant = variants.find(item => item.id === editVariantId);
    if (variant) {
      setEditingVariantId(variant.id);
      setVariantDraft({ size: variant.size || "", color: variant.color || "", attributes: variant.attributes || "", sku: variant.sku || "", image: variant.image || "", priceAdjustment: variant.priceAdjustment, costPrice: variant.costPrice, stock: String(variant.stock), weightGrams: variant.weightGrams === undefined ? "" : String(variant.weightGrams), isActive: variant.isActive });
    }
  }, [location, variants]);

  useEffect(() => {
    if (inventoryQuery.data) setInventoryDraftStocks(Object.fromEntries(inventoryQuery.data.map(row => [`${row.target}:${row.id}`, String(row.stock)])));
  }, [inventoryQuery.data]);

  useEffect(() => {
    if (optionGroupsQuery.data) setOptionGroupsDraft(optionGroupsQuery.data.map(group => `${group.name}: ${group.values.join(", ")}`).join("\n"));
  }, [optionGroupsQuery.data]);

  useEffect(() => {
    setSelectedSkuIds([]);
    setSkuDrafts(Object.fromEntries(variants.map(variant => [variant.id, { priceAdjustment: variant.priceAdjustment, costPrice: variant.costPrice, stock: String(variant.stock), isActive: variant.isActive }])));
    setVariantOrderDraft(variants.map(variant => variant.id));
  }, [selectedVariantProductId, variantsQuery.data]);

  useEffect(() => {
    if (skuSortMode === "manual" || variants.length === 0) return;
    const ordered = [...variants].sort((a, b) => {
      if (skuSortMode === "name") return `${a.color || ""} ${a.size || ""} ${a.sku || ""}`.localeCompare(`${b.color || ""} ${b.size || ""} ${b.sku || ""}`, "vi") || a.sortOrder - b.sortOrder;
      if (skuSortMode === "priceLow") return Number(a.priceAdjustment) - Number(b.priceAdjustment) || a.sortOrder - b.sortOrder;
      return Number(b.priceAdjustment) - Number(a.priceAdjustment) || a.sortOrder - b.sortOrder;
    }).map(variant => variant.id);
    setVariantOrderDraft(ordered);
  }, [skuSortMode, variantsQuery.data]);

  useEffect(() => {
    setWholesaleTierDrafts(wholesaleTiers.length ? wholesaleTiers.map(tier => ({ minQuantity: String(tier.minQuantity), unitPrice: tier.unitPrice })) : [{ minQuantity: "10", unitPrice: "" }, { minQuantity: "25", unitPrice: "" }, { minQuantity: "50", unitPrice: "" }]);
  }, [selectedVariantProductId, wholesaleTiersQuery.data]);

  const refreshCatalog = () => {
    utils.catalogAdmin.categories.invalidate();
    utils.catalogAdmin.products.invalidate();
    utils.store.categories.invalidate();
    utils.store.products.invalidate();
    utils.store.productBySlug.invalidate();
  };

  const saveCategory = trpc.catalogAdmin.createCategory.useMutation({
    onSuccess: created => {
      toast.success("Đã tạo danh mục");
      if(returnToProduct && created) {
        setProductDraft(prev=>({...prev,categoryId:created.id,sizeChartId:undefined,sizes:undefined,preorderRows:undefined}));
        setActiveTab("products");
        requestAnimationFrame(()=>document.getElementById("catalog-product-form")?.scrollIntoView({block:"start"}));
      }
      setReturnToProduct(false);
      setApparelCategory(false);
      setCategoryDraft(emptyCategory);
      setEditingCategoryId(null);
      refreshCatalog();
    },
    onError: error => toast.error(error.message),
  });
  const updateCategory = trpc.catalogAdmin.updateCategory.useMutation({
    onSuccess: () => {
      toast.success("Đã cập nhật danh mục");
      setCategoryDraft(emptyCategory);
      setEditingCategoryId(null);
      refreshCatalog();
    },
    onError: error => toast.error(error.message),
  });
  const createProduct = trpc.catalogAdmin.createProduct.useMutation({
    onSuccess: created => {
      toast.success(created.isActive?"Đã đăng sản phẩm":"Đã lưu sản phẩm ẩn trong quản trị");
      setProductDraft({ ...emptyProduct, categoryId: categories[0]?.id || 0 });
      setEditingProductId(null);
      refreshCatalog();
    },
    onError: error => toast.error(error.message),
  });
  const updateProduct = trpc.catalogAdmin.updateProduct.useMutation({
    onSuccess: () => {
      toast.success("Đã cập nhật sản phẩm");
      setProductDraft({ ...emptyProduct, categoryId: categories[0]?.id || 0 });
      setEditingProductId(null);
      refreshCatalog();
    },
    onError: error => toast.error(error.message),
  });
  const deleteProduct = trpc.catalogAdmin.deleteProduct.useMutation({
    onSuccess: () => {
      toast.success("Đã xóa sản phẩm khỏi catalog");
      setProductDraft({ ...emptyProduct, categoryId: categories[0]?.id || 0 });
      setEditingProductId(null);
      setSelectedVariantProductId(null);
      setEditingVariantId(null);
      refreshCatalog();
    },
    onError: error => toast.error(error.message),
  });
  const refreshVariantCatalog = () => {
    utils.catalogAdmin.productVariants.invalidate();
    utils.catalogAdmin.products.invalidate();
    utils.store.products.invalidate();
    utils.store.productBySlug.invalidate();
    utils.store.productVariants.invalidate();
    utils.store.productVariantFacets.invalidate();
    utils.operations.inventory.invalidate();
  };
  const createVariant = trpc.catalogAdmin.createProductVariant.useMutation({
    onSuccess: () => {
      toast.success("Đã thêm biến thể");
      setVariantDraft(emptyVariant);
      setEditingVariantId(null);
      refreshVariantCatalog();
    },
    onError: error => toast.error(error.message),
  });
  const updateVariant = trpc.catalogAdmin.updateProductVariant.useMutation({
    onSuccess: () => {
      toast.success("Đã cập nhật biến thể");
      setVariantDraft(emptyVariant);
      setEditingVariantId(null);
      refreshVariantCatalog();
    },
    onError: error => toast.error(error.message),
  });
  const deleteVariant = trpc.catalogAdmin.deleteProductVariant.useMutation({
    onSuccess: (_result, variables) => {
      toast.success("Đã xóa SKU khỏi sản phẩm");
      setVariantDraft(emptyVariant);
      setEditingVariantId(null);
      setSelectedSkuIds(current => current.filter(id => id !== variables.variantId));
      refreshVariantCatalog();
      utils.store.cart.invalidate();
    },
    onError: error => toast.error(error.message),
  });
  const reorderProductVariants = trpc.catalogAdmin.reorderProductVariants.useMutation({
    onSuccess: () => {
      toast.success("Đã lưu thứ tự hiển thị SKU");
      setSkuSortMode("manual");
      utils.catalogAdmin.productVariants.invalidate();
      utils.store.productVariants.invalidate();
    },
    onError: error => toast.error(error.message),
  });
  const bulkUpdateProductVariants = trpc.catalogAdmin.bulkUpdateProductVariants.useMutation({
    onSuccess: result => {
      toast.success(`Đã cập nhật ${result.updated} SKU`);
      refreshVariantCatalog();
    },
    onError: error => toast.error(error.message),
  });
  const saveWholesaleTiers = trpc.catalogAdmin.replaceProductWholesaleTiers.useMutation({
    onSuccess: () => {
      toast.success("Đã lưu bảng giá sỉ");
      utils.catalogAdmin.productWholesaleTiers.invalidate();
    },
    onError: error => toast.error(error.message),
  });
  const bulkSetInventory = trpc.operations.bulkSetInventory.useMutation({
    onSuccess: result => {
      toast.success(`Đã cập nhật tồn kho cho ${result.updated} dòng`);
      setSelectedInventoryRows([]);
      utils.operations.inventory.invalidate();
      utils.catalogAdmin.products.invalidate();
      utils.catalogAdmin.productVariants.invalidate();
    },
    onError: error => toast.error(error.message),
  });
  const saveProductOptionGroups = trpc.catalogAdmin.saveProductOptionGroups.useMutation({
    onSuccess: () => {
      toast.success("Đã lưu nhóm lựa chọn");
      utils.catalogAdmin.productOptionGroups.invalidate();
    },
    onError: error => toast.error(error.message),
  });
  const generateProductVariantCombinations = trpc.catalogAdmin.generateProductVariantCombinations.useMutation({
    onSuccess: result => {
      toast.success(`Đã tạo ${result.created} biến thể${result.skipped ? `, bỏ qua ${result.skipped} tổ hợp trùng` : ""}`);
      refreshVariantCatalog();
    },
    onError: error => toast.error(error.message),
  });
  const previewExcelImport = trpc.catalogAdmin.previewExcelImport.useMutation();
  useEffect(() => {
    if (!excelImportFile) return;
    let active = true;
    // Only the latest file and category may enable the import button.
    previewExcelImport.mutateAsync({ ...excelImportFile, chartChoices, categoryId: excelCategoryId || undefined, skipDuplicates: true })
      .then(preview => {
        if (!active) return;
        setExcelPreview(preview);
        if (preview.errors.length) toast.error(`Phát hiện ${preview.errors.length} lỗi cần sửa trong file Excel`);
        else if (!preview.checkedCategoryId) toast.info("Chọn danh mục để kiểm tra SKU biến thể trước khi nhập.");
        else toast.success(`Đã kiểm tra ${preview.pendingCount} sản phẩm sẽ nhập.`);
      })
      .catch(error => { if (active) { setExcelPreview(null); toast.error(error.message); } });
    return () => { active = false; };
  }, [excelImportFile, excelCategoryId, chartChoices, chartQuery.data]);
  const importExcelProducts = trpc.catalogAdmin.importExcelProducts.useMutation({
    onSuccess: result => {
      toast.success(`Đã nhập ${result.createdProducts} sản phẩm và ${result.createdVariants} biến thể${result.copiedImages ? `; đã lưu ${result.copiedImages} ảnh vào storage` : ""}${result.skipped.length ? `; bỏ qua ${result.skipped.length} sản phẩm trùng` : ""}`);
      if (result.imageWarnings.length) toast.warning(`Có ${result.imageWarnings.length} ảnh Drive chưa sao chép được. Kiểm tra lại nguồn ảnh trong catalog.`);
      setExcelPreview(null);
      setExcelImportFile(null);
      refreshCatalog();
      utils.catalogAdmin.productVariants.invalidate();
      utils.store.productVariantFacets.invalidate();
      utils.operations.inventory.invalidate();
    },
    onError: error => toast.error(error.message),
  });
  const uploadMedia = trpc.catalogAdmin.uploadMedia.useMutation({
    onSuccess: asset => {
      toast.success(`Đã tải lên ${asset.fileName}`);
      if (uploadTarget === "image") setProductDraft(prev => ({ ...prev, image: asset.url }));
      if (uploadTarget === "file") setProductDraft(prev => ({ ...prev, fileUrl: asset.url, fileSize: formatBytes(asset.sizeBytes) }));
      setUploadTarget(null);
      utils.catalogAdmin.media.invalidate();
    },
    onError: error => toast.error(`Không thể tải tệp: ${error.message}. Bạn có thể dán URL trực tiếp vào biểu mẫu sản phẩm.`),
  });

  const updateOrderStatus = trpc.store.updateOrderStatus.useMutation({
    onSuccess: () => {
      toast.success("Đã cập nhật đơn hàng");
      utils.store.orders.invalidate();
    },
    onError: error => toast.error(error.message),
  });
  const updateOrderTracking = trpc.store.updateOrderTracking.useMutation({
    onSuccess: () => {
      toast.success("Đã cập nhật mốc theo dõi đơn");
      utils.store.orders.invalidate();
      utils.store.myOrders.invalidate();
    },
    onError: error => toast.error(error.message),
  });
  const deleteOrder = trpc.store.deleteOrder.useMutation({
    onSuccess: () => {
      toast.success("Đã xóa đơn hàng khỏi danh sách");
      utils.store.orders.invalidate();
      utils.operations.inventory.invalidate();
      utils.catalogAdmin.productVariants.invalidate();
      utils.catalogAdmin.products.invalidate();
    },
    onError: error => toast.error(error.message),
  });
  const confirmManualPayment = trpc.operations.confirmManualPayment.useMutation({
    onSuccess: () => {
      toast.success("Đã xác nhận tiền về Techcombank. Đơn hàng đã được mở xử lý.");
      utils.store.orders.invalidate();
    },
    onError: error => toast.error(error.message),
  });
  const createCustomerShippingAddress = trpc.store.createCustomerShippingAddress.useMutation({
    onSuccess: address => {
      toast.success("Đã lưu địa chỉ vào sổ địa chỉ của khách");
      setAdminOrderAddressMode("saved");
      setAdminOrderAddressId(address.id);
      customerAddressesQuery.refetch();
    },
    onError: error => toast.error(error.message),
  });
  const createAdminOrder = trpc.store.createAdminOrder.useMutation({
    onSuccess: result => {
      toast.success(`Đã tạo đơn #${result.orderCode} và trừ tồn kho theo SKU`);
      setLastCreatedOrderCode(result.orderCode);
      setOrderSearch("");
      setOrderStatusFilter("all");
      window.setTimeout(() => document.getElementById("admin-order-created")?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
      setAdminOrderQuantities({});
      setAdminOrderShipping({ name: "", phone: "", address: "", note: "" });
      utils.store.orders.invalidate();
      utils.operations.inventory.invalidate();
      utils.operations.inventoryMovements.invalidate();
      utils.catalogAdmin.productVariants.invalidate();
      utils.catalogAdmin.products.invalidate();
    },
    onError: error => toast.error(error.message),
  });
  const updateUserStatus = trpc.store.updateUserStatus.useMutation({
    onSuccess: () => {
      toast.success("Đã cập nhật tài khoản");
      utils.store.usersList.invalidate();
    },
    onError: error => toast.error(error.message),
  });
  const updateUserRole = trpc.store.updateUserRole.useMutation({
    onSuccess: () => {
      toast.success("Đã cập nhật quyền tài khoản");
      utils.store.usersList.invalidate();
    },
    onError: error => toast.error(error.message),
  });

  const saveVariantOrder = (nextDraft?: number[]) => {
    if (nextDraft) {
      setVariantOrderDraft(nextDraft);
      return;
    }
    if (!selectedVariantProductId || reorderProductVariants.isPending) return;
    reorderProductVariants.mutate({ productId: selectedVariantProductId, variantIds: variantOrderDraft });
  };

  const moveVariant = (variantId: number, direction: -1 | 1) => {
    const currentIndex = variantOrderDraft.indexOf(variantId);
    const targetIndex = currentIndex + direction;
    if (currentIndex < 0 || targetIndex < 0 || targetIndex >= variantOrderDraft.length) return;
    const nextOrder = [...variantOrderDraft];
    [nextOrder[currentIndex], nextOrder[targetIndex]] = [nextOrder[targetIndex], nextOrder[currentIndex]];
    setVariantOrderDraft(nextOrder);
  };

  const selectFile = (target: "image" | "file") => {
    setUploadTarget(target);
    uploadRef.current?.click();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !uploadTarget) return;
    if (uploadTarget === "image" && !file.type.startsWith("image/")) {
      toast.error("Ảnh đại diện phải là PNG, JPEG, WebP hoặc GIF");
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      toast.error("Mỗi tệp có dung lượng tối đa 20 MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const base64 = dataUrl.includes(",") ? dataUrl.split(",")[1] : "";
      if (!base64) return toast.error("Không thể đọc tệp đã chọn");
      uploadMedia.mutate({ fileName: file.name, mimeType: file.type || "application/octet-stream", base64 });
    };
    reader.readAsDataURL(file);
  };


  const handleExcelFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setChartChoices([]);
    const readId = ++excelReadId.current;
    setExcelPreview(null);
    setExcelImportFile(null);
    if (!file.name.toLowerCase().endsWith(".xlsx")) return toast.error("Chỉ hỗ trợ file Excel .xlsx");
    if (file.size > 10 * 1024 * 1024) return toast.error("File Excel tối đa 10 MB");
    const reader = new FileReader();
    reader.onerror = () => { if (readId === excelReadId.current) toast.error("Không thể đọc file Excel"); };
    reader.onload = () => {
      if (readId !== excelReadId.current) return;
      const dataUrl = String(reader.result || "");
      const base64 = dataUrl.includes(",") ? dataUrl.split(",")[1] : "";
      if (!base64) return toast.error("Không thể đọc file Excel");
      const payload = { fileName: file.name, base64 };
      setExcelImportFile(payload);
      setExcelPreview(null);
    };
    reader.readAsDataURL(file);
  };

  const categoryCount=new Map<number,number>();
  for(const p of products) if(p.categoryId) categoryCount.set(p.categoryId,(categoryCount.get(p.categoryId)??0)+1);
  const categoryRows=categories.filter(c=>(categoryType==="any" || c.type===categoryType || (categoryType==="hidden" && c.isActive===false)) &&
    slugify([c.name,c.nameEn,c.slug].join(" ")).includes(slugify(categoryText)));
  function openCategory(c:typeof categories[number],copy=false) {
    setEditingCategoryId(copy?null:c.id);
    setApparelCategory(copy && c.type==="physical" && isApparel({type:"physical",categorySlug:c.slug,slug:""}));
    setReturnToProduct(false);
    setCategoryDraft({name:copy?"":c.name,nameEn:copy?"":c.nameEn||"",slug:copy?"":c.slug,
      description:c.description||"",descriptionEn:c.descriptionEn||"",iconKey:c.iconKey||"Package",
      type:c.type,isActive:copy?false:c.isActive!==false});
    requestAnimationFrame(()=>document.getElementById("new-category")?.scrollIntoView({block:"start"}));
  }
  const handleCategorySubmit = (event: FormEvent) => {
    event.preventDefault();
    const data = { ...categoryDraft, slug: categoryDraft.slug || slugify(categoryDraft.name) };
    if (!data.slug) return toast.error("Hãy nhập tên danh mục hợp lệ");
    if(!editingCategoryId && data.type==="physical" && apparelCategory && !data.slug.startsWith("trang-phuc-")
      && !isApparel({type:"physical",categorySlug:data.slug,slug:""})) data.slug="trang-phuc-"+data.slug;
    if(data.slug.length>128) return toast.error("Đường dẫn danh mục quá dài.");
    const old=categories.find(c=>c.id===editingCategoryId);
    if(categories.some(c=>c.id!==editingCategoryId && c.slug===data.slug)) return toast.error("Đường dẫn đã được sử dụng.");
    if(old && data.slug!==old.slug && !window.confirm("Đổi đường dẫn danh mục có thể làm mất hiệu lực liên kết cũ và thay đổi cách tự nhận bảng size. Vẫn lưu thay đổi?")) return;
    if (editingCategoryId) updateCategory.mutate({ categoryId: editingCategoryId, data });
    else saveCategory.mutate(data);
  };

  const handleProductSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!productDraft.categoryId) return toast.error("Hãy chọn danh mục cho sản phẩm");
    if (!productDraft.price || Number(productDraft.price) < 0) return toast.error("Hãy nhập giá bán hợp lệ");
    const selectedCategory = categories.find(category => category.id === productDraft.categoryId);
    if(productDraft.fromDrive && selectedCategory?.type!=="digital")return toast.error("Chọn danh mục file số.");
    if(selectedCategory?.type==="digital" && productDraft.isActive && !productDraft.fileUrl.trim())return toast.error("Thiếu file tải. Bỏ chọn Hiển thị công khai để lưu nháp.");
    const minimumOrderQuantity = Number(productDraft.minimumOrderQuantity);
    if (selectedCategory?.slug === "si" && (!Number.isInteger(minimumOrderQuantity) || minimumOrderQuantity < 1)) return toast.error("MOQ Sỉ phải là số nguyên dương");
    const sku = normalizeProductSku(productDraft.sku);
    if (sku && !validProductSku(sku)) return toast.error("SKU sản phẩm phải gồm 3–64 ký tự chữ in hoa, số và gạch ngang.");
    if (/^DHL-P-\d+$/.test(sku) && sku !== `DHL-P-${editingProductId}`)
      return toast.error("Mã DHL-P-số dành cho hệ thống tự cấp. Để trống để dùng mã mặc định.");
    if (sku && products.some(product => product.id !== editingProductId && product.sku === sku)) return toast.error("SKU sản phẩm đã tồn tại.");
    const gallery = normalizeCatalogGallery(productDraft.image, productDraft.gallery.split(/\n|,/).map(value => value.trim()).filter(Boolean));
    if (gallery.length > 21) return toast.error("Tối đa 20 ảnh bổ sung và một ảnh bìa; không tự cắt bỏ ảnh.");
    let kitPlan:KitPlan|undefined;
    const preorderRows = productDraft.preorderRows?.trim() || undefined;
    if (preorderRows) {
      if (!draftChart || !productDraft.manual || !productDraft.orderOnly || editingProductId)
        return toast.error("Hãy kiểm tra bảng size và chế độ đặt trước.");
      try { preorderTable(preorderRows,draftChart,allowPrint); }
      catch(error) {return toast.error((error as Error).message)}
    }
    if(shirtForm) {
      if(!chartQuery.isSuccess)return toast.error("Chưa tải được bảng size. Hãy thử lại.");
      try {
        chartForSave(draftTitle,charts,productDraft.sizeChartId);
        if (createShirt && draftChart) {
          kitPlan=salePlan(productDraft,draftChart);
          if (!allowPrint) kitPlan.printPrice = Number(productDraft.price);
          kitVariants(kitPlan,draftChart,Number(productDraft.price),allowPrint);
        }
      } catch(error){return toast.error((error as Error).message)}
    }
    const data = {
      ...productDraft,
      sizeChartId:shirtForm ? productDraft.sizeChartId || "auto" : undefined,
      kitPlan, preorderRows,
      sku: sku || undefined,
      slug: productDraft.slug || slugify(productDraft.name),
      price: Number(productDraft.price),
      priceUsd: productDraft.priceUsd.trim() ? Number(productDraft.priceUsd) : undefined,
      gallery,
      stock: kitPlan ? kitPlan.stock*kitVariantCount(kitPlan,allowPrint) : Number(productDraft.stock || 0),
      weightGrams: Number(productDraft.weightGrams || 0),
      minimumOrderQuantity: selectedCategory?.slug === "si" ? minimumOrderQuantity : 1,
    };
    if (!data.slug) return toast.error("Hãy nhập tên sản phẩm hợp lệ");
    if (editingProductId) updateProduct.mutate({ productId: editingProductId, data });
    else createProduct.mutate(data);
  };

  const handleVariantSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!selectedVariantProductId) return toast.error("Hãy chọn sản phẩm vật lý trước");
    const sku = variantDraft.sku.trim();
    if (![variantDraft.size, variantDraft.color, variantDraft.attributes, sku].some(value => value.trim()))
      return toast.error("Nhập thuộc tính hoặc SKU biến thể để phân biệt lựa chọn.");
    const current = variants.find(variant => variant.id === editingVariantId);
    const candidate = { id: current?.id, productId: selectedVariantProductId,
      sku: sku || current?.sku, size: variantDraft.size.trim(), color: variantDraft.color.trim(),
      attributes: variantDraft.attributes.trim() };
    const changed = !current || candidate.sku !== current.sku ||
      candidate.size !== (current.size || "") || candidate.color !== (current.color || "") ||
      candidate.attributes !== (current.attributes || "");
    if (changed && hasVariantSkuConflict(candidate, allVariants))
      return toast.error(`SKU biến thể ${candidate.sku} đã tồn tại. Kiểm tra mã kho trước khi lưu.`);
    const data = { ...variantDraft, productId: selectedVariantProductId, priceAdjustment: Number(variantDraft.priceAdjustment || 0), costPrice: Number(variantDraft.costPrice || 0), stock: Number(variantDraft.stock || 0), weightGrams: !variantDraft.weightGrams?.trim() ? undefined : Number(variantDraft.weightGrams) };
    if (editingVariantId) updateVariant.mutate({ variantId: editingVariantId, data: { size: data.size || undefined, color: data.color || undefined, attributes: data.attributes || undefined, sku: data.sku || undefined, image: data.image || undefined, priceAdjustment: data.priceAdjustment, costPrice: data.costPrice, stock: data.stock, weightGrams: data.weightGrams, isActive: data.isActive } });
    else createVariant.mutate(data);
  };

  const saveSkuQuick = (variantId: number) => {
    if (!selectedVariantProductId) return;
    const draft = skuDrafts[variantId];
    if (!draft || Number(draft.stock) < 0 || Number(draft.costPrice) < 0 || !Number.isFinite(Number(draft.priceAdjustment))) return toast.error("Giá, giá vốn hoặc tồn kho SKU không hợp lệ");
    bulkUpdateProductVariants.mutate({ productId: selectedVariantProductId, changes: [{ variantId, stock: Number(draft.stock), priceAdjustment: Number(draft.priceAdjustment), costPrice: Number(draft.costPrice), isActive: draft.isActive }] });
  };
  const confirmDeleteVariant = (variant: typeof variants[number]) => {
    const label = [variant.sku, variant.color, variant.size].filter(Boolean).join(" · ") || `SKU #${variant.id}`;
    if (!window.confirm(`Xóa ${label}? Thao tác này sẽ xóa SKU khỏi sản phẩm và các giỏ hàng đang chứa SKU. Nếu SKU đã có trong lịch sử đơn hàng, hệ thống sẽ chặn xóa; hãy chuyển sang Đang ẩn.`)) return;
    deleteVariant.mutate({ variantId: variant.id });
  };

  const applyBulkSkuValues = () => {
    if (!selectedVariantProductId || !selectedSkuIds.length) return toast.error("Hãy chọn ít nhất một SKU");
    const stock = bulkSkuStock.trim() === "" ? undefined : Number(bulkSkuStock);
    const priceAdjustment = bulkSkuPrice.trim() === "" ? undefined : Number(bulkSkuPrice);
    const costPrice = bulkSkuCost.trim() === "" ? undefined : Number(bulkSkuCost);
    if (stock === undefined && priceAdjustment === undefined && costPrice === undefined) return toast.error("Nhập giá, giá vốn hoặc tồn kho muốn áp dụng");
    if ((stock !== undefined && (!Number.isInteger(stock) || stock < 0)) || (priceAdjustment !== undefined && !Number.isFinite(priceAdjustment)) || (costPrice !== undefined && (!Number.isFinite(costPrice) || costPrice < 0))) return toast.error("Giá, giá vốn hoặc tồn kho hàng loạt không hợp lệ");
    bulkUpdateProductVariants.mutate({ productId: selectedVariantProductId, changes: selectedSkuIds.map(variantId => ({ variantId, ...(stock === undefined ? {} : { stock }), ...(priceAdjustment === undefined ? {} : { priceAdjustment }), ...(costPrice === undefined ? {} : { costPrice }) })) });
  };

  if (!isAdmin) {
    return <StoreLayout><div className="mx-auto max-w-3xl px-4 py-24 text-center"><ShieldCheck className="mx-auto mb-4 h-14 w-14 text-rose-500" /><h1 className="font-display text-4xl font-black uppercase text-slate-900">Khu vực quản trị</h1><p className="mt-2 text-sm text-slate-500">Bạn cần đăng nhập bằng tài khoản quản trị để tiếp tục.</p><Link href="/"><Button className="mt-6 bg-sky-500 font-bold text-slate-950">Về trang chủ</Button></Link></div></StoreLayout>;
  }

  const revenueRangeLabels = { today: "Hôm nay", "7d": "7 ngày", "30d": "30 ngày", month: "Tháng này", year: "Năm nay" } as const;
  const revenueStart = new Date();
  revenueStart.setHours(0, 0, 0, 0);
  if (revenueRange === "7d") revenueStart.setDate(revenueStart.getDate() - 6);
  if (revenueRange === "30d") revenueStart.setDate(revenueStart.getDate() - 29);
  if (revenueRange === "month") revenueStart.setDate(1);
  if (revenueRange === "year") { revenueStart.setMonth(0, 1); }
  const paidOrdersInRange = orders.filter(order => order.paymentStatus === "paid" && new Date(order.createdAt).getTime() >= revenueStart.getTime());
  const totalRevenue = paidOrdersInRange.reduce((sum, order) => sum + Number(order.totalAmount), 0);
  const revenueByType = paidOrdersInRange.reduce((totals, order) => {
    const items = order.items || [];
    const itemGross = items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);
    const physicalGross = items.filter(item => products.find(product => product.id === item.productId)?.type === "physical").reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);
    const shippingFee = Math.max(0, Number(order.shippingFee || 0));
    const merchandiseRevenue = Math.max(0, Number(order.totalAmount) - shippingFee);
    if (!itemGross) {
      if (order.hasPhysicalItems) totals.physical += Number(order.totalAmount);
      else totals.digital += Number(order.totalAmount);
      return totals;
    }
    const physicalShare = physicalGross / itemGross;
    totals.physical += merchandiseRevenue * physicalShare + (physicalGross > 0 ? shippingFee : 0);
    totals.digital += merchandiseRevenue * (1 - physicalShare);
    return totals;
  }, { digital: 0, physical: 0 });
  const costByType = paidOrdersInRange.reduce((totals, order) => {
    for (const item of order.items || []) {
      const cost = Number(item.costPrice || 0) * Number(item.quantity);
      const type = products.find(product => product.id === item.productId)?.type === "physical" ? "physical" : "digital";
      totals[type] += cost;
    }
    return totals;
  }, { digital: 0, physical: 0 });
  const totalCost = costByType.digital + costByType.physical;
  const totalGrossProfit = Math.max(0, totalRevenue - totalCost);
  const grossMargin = totalRevenue > 0 ? (totalGrossProfit / totalRevenue) * 100 : 0;
  const profitByType = { digital: Math.max(0, revenueByType.digital - costByType.digital), physical: Math.max(0, revenueByType.physical - costByType.physical) };
  const selectedProduct = products.find(product => product.id === editingProductId) || null;
  const variantProduct = products.find(p => p.id === selectedVariantProductId);
  const shirtDraft = variantProduct && isApparel({...variantProduct,
    categorySlug: categories.find(c => c.id === variantProduct.categoryId)?.slug});
  const variantChart=shirtDraft && variantProduct ? (charts.find(c=>c.id===variantProduct.sizeChartId) ??
    legacyChart({...variantProduct,categorySlug:categories.find(c=>c.id===variantProduct.categoryId)?.slug},charts)) : undefined;
  const variantSizes=variantChart?.rows.map(row=>row[0])||[];
  const presetSizes=variantSizes.join(", ");
  const variantPrint = !variantProduct || !isTrainingWear({...variantProduct,
    categorySlug: categories.find(c=>c.id===variantProduct.categoryId)?.slug});
  const sizePreset = (variantPrint ? "Kiểu in: Không in, Có in\n" : "") + "Size: " + presetSizes;
  const shirtFields = shirtDraft && <ShirtFields allowPrint={variantPrint} draft={variantDraft} update={setVariantDraft} sizes={variantSizes} />;
  const galleryImageUrls = buildProductImageUrls(productDraft.image, productDraft.gallery, variants);
  const draftPreview = {
    id: selectedProduct?.id ?? 0, slug: productDraft.slug, name: draftChart && productDraft.name.trim() ? titleWithChart(productDraft.name,draftChart) : productDraft.name.trim(),
    sku: normalizeProductSku(productDraft.sku) || selectedProduct?.sku,
    type: selectedProductCategory?.type === "physical" ? "physical" : "digital",
    price: productDraft.price, image: productDraft.image,
    gallery: productDraft.gallery.split(/\n|,/).map(url => url.trim()).filter(Boolean),
    retailPriceRange: selectedProduct && selectedProductCategory?.type === "physical" && selectedProductCategory.slug !== "si"
      ? catalogPriceRange(productDraft.price, allVariants.filter(v => v.productId === selectedProduct.id)) : undefined,
  };
  const previewCover = productCardGallery(draftPreview)[0];

  return (
    <StoreLayout>
      <input ref={uploadRef} type="file" className="hidden" accept={uploadTarget === "image" ? "image/png,image/jpeg,image/webp,image/gif" : "image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm,application/pdf,application/zip,.zip"} onChange={handleFileChange} />
      {selectedProduct?.type === "physical" && skuSortMode === "manual" && hasPendingSkuOrder && <div className="fixed inset-x-4 bottom-5 z-[80] mx-auto flex max-w-xl flex-col gap-3 rounded-2xl border border-blue-300 bg-white p-3 shadow-2xl sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-black text-blue-950">Thứ tự SKU đã thay đổi</p><p className="mt-0.5 text-xs text-slate-600">Bấm lưu để cập nhật đúng thứ tự khách hàng nhìn thấy.</p></div><div className="flex shrink-0 gap-2"><Button type="button" variant="outline" className="border-slate-300 bg-white text-slate-700" onClick={() => setVariantOrderDraft(savedVariantOrder)}>Hoàn tác</Button><Button type="button" className="bg-blue-600 font-black text-white hover:bg-blue-700" disabled={reorderProductVariants.isPending} onClick={() => saveVariantOrder()}>{reorderProductVariants.isPending ? "Đang lưu…" : "Lưu thứ tự SKU"}</Button></div></div>}
      <div className="mx-auto max-w-[1600px] space-y-8 px-4 py-8 sm:px-6 lg:px-8 2xl:px-10">
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
          <div><p className="text-[10px] font-black uppercase tracking-[0.18em] text-sky-600">DHL Stores · Quản trị</p><h1 className="mt-1 font-display text-3xl font-black uppercase text-slate-900">Quản trị cửa hàng</h1><p className="mt-1 text-xs leading-relaxed text-slate-500">Quản lý sản phẩm, tồn kho, tệp và đơn hàng tại một nơi. Liên kết email tại mục Tài khoản cá nhân.</p></div><div className="flex flex-wrap gap-2">{user?.role === "owner" && <Link href="/admin/operations"><Button className="bg-slate-900 text-white hover:bg-slate-800">Trung tâm vận hành</Button></Link>}<Link href="/account"><Button variant="outline" className="border-blue-200 bg-blue-50 text-blue-800 hover:border-blue-400 hover:bg-blue-100">Tài khoản & Email</Button></Link><Link href="/products"><Button variant="outline" className="border-slate-300 bg-white text-slate-800 hover:border-sky-400 hover:bg-sky-50">Xem cửa hàng <ChevronLeft className="ml-1 h-4 w-4 rotate-180" /></Button></Link></div>
        </section>

        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-900 bg-slate-950 p-4 text-white shadow-sm sm:col-span-2 lg:col-span-1"><div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-sky-400 text-slate-950"><ShieldCheck className="h-5 w-5" /></div><div><p className="text-[10px] font-black uppercase tracking-[0.16em] text-sky-300">Quyền hiện tại</p><p className="mt-1 text-lg font-black">OWNER</p></div></div><p className="mt-3 text-[11px] leading-relaxed text-slate-300">{ownerUser?.name || ownerUser?.username || "Chủ cửa hàng"} · Có quyền xem và xử lý toàn bộ dữ liệu vận hành.</p></div>
          {[{ label: "Tổng đơn hàng", value: orderOverview.total, tone: "border-blue-200 bg-blue-50 text-blue-900" }, { label: "Đơn cần xử lý", value: orderOverview.pending + orderOverview.active, tone: "border-sky-200 bg-sky-50 text-sky-900" }, { label: "Khách hoạt động 7 ngày", value: orderOverview.recentCustomers, tone: "border-emerald-200 bg-emerald-50 text-emerald-900" }].map(card => <div key={card.label} className={`rounded-2xl border p-4 shadow-sm ${card.tone}`}><p className="text-[10px] font-black uppercase tracking-wide opacity-70">{card.label}</p><p className="mt-2 text-3xl font-black">{card.value}</p><p className="mt-1 text-[11px] font-semibold opacity-70">Dữ liệu thực tế từ hệ thống</p></div>)}
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="dhl-hover-card flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm"><div className="flex items-start justify-between gap-3"><div className="flex items-center gap-4"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600"><DollarSign className="h-5 w-5" /></div><div><p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Doanh thu đã thanh toán</p><p className="mt-1 text-xl font-black text-slate-900">{formatCurrency(totalRevenue)}</p></div></div></div><select aria-label="Khoảng thời gian doanh thu" value={revenueRange} onChange={event => setRevenueRange(event.target.value as typeof revenueRange)} className="h-9 w-full rounded-md border border-emerald-200 bg-emerald-50 px-2 text-xs font-black text-emerald-900 outline-none focus:ring-2 focus:ring-emerald-200"><option value="today">Hôm nay</option><option value="7d">7 ngày gần đây</option><option value="30d">30 ngày gần đây</option><option value="month">Tháng này</option><option value="year">Năm nay</option></select><div className="grid grid-cols-2 gap-2"><div className="rounded-lg border border-blue-100 bg-blue-50 px-2.5 py-2"><p className="text-[9px] font-black uppercase text-blue-700">Sản phẩm số</p><p className="mt-1 text-sm font-black text-blue-900">{formatCurrency(revenueByType.digital)}</p></div><div className="rounded-lg border border-emerald-100 bg-emerald-50 px-2.5 py-2"><p className="text-[9px] font-black uppercase text-emerald-700">Hàng vật lý</p><p className="mt-1 text-sm font-black text-emerald-900">{formatCurrency(revenueByType.physical)}</p></div></div><p className="text-[10px] font-semibold text-emerald-700">Đang xem: {revenueRangeLabels[revenueRange]}</p><div className="mt-2 grid grid-cols-2 gap-2"><div className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2"><p className="text-[9px] font-black uppercase text-slate-500">Giá vốn</p><p className="mt-1 text-sm font-black text-slate-900">{formatCurrency(totalCost)}</p></div><div className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-2"><p className="text-[9px] font-black uppercase text-emerald-700">Lợi nhuận gộp</p><p className="mt-1 text-sm font-black text-emerald-900">{formatCurrency(totalGrossProfit)}</p><p className="mt-0.5 text-[10px] font-bold text-emerald-700">Biên {grossMargin.toFixed(1)}%</p></div></div><div className="mt-2 grid grid-cols-2 gap-2 text-[10px]"><p className="rounded-lg bg-blue-50 px-2.5 py-2 font-black text-blue-800">Lãi số: {formatCurrency(profitByType.digital)}</p><p className="rounded-lg bg-cyan-50 px-2.5 py-2 font-black text-cyan-800">Lãi vật lý: {formatCurrency(profitByType.physical)}</p></div></div>
          {[{ label: "Sản phẩm", value: products.length, icon: Package, tone: "text-blue-600 bg-blue-100" }, { label: "Danh mục", value: categories.length, icon: Archive, tone: "text-blue-600 bg-blue-100" }, { label: "Tệp đã tải", value: media.length, icon: FileArchive, tone: "text-sky-600 bg-sky-100" }].map(card => <div key={card.label} className="dhl-hover-card flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.tone}`}><card.icon className="h-5 w-5" /></div><div><p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">{card.label}</p><p className="mt-1 text-xl font-black text-slate-900">{card.value}</p></div></div>)}
        </section>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" onClick={()=>setActiveTab("brands")}><Plus className="mr-1 h-4 w-4"/>Thêm hãng</Button>
          <Button type="button" variant="outline" onClick={()=>addCategory(false)}><Plus className="mr-1 h-4 w-4"/>Thêm danh mục</Button>
          <Button type="button" variant="outline" onClick={()=>editChart("")}>Bảng size theo hãng</Button>
        </div>
        <Tabs value={activeTab} onValueChange={tab=>{setReturnToProduct(false);setActiveTab(tab)}} className="space-y-6">
          <TabsList className="h-auto w-full justify-start gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
            <TabsTrigger value="products" className="shrink-0 data-[state=active]:bg-sky-500 data-[state=active]:text-slate-950">Catalog · Sản phẩm</TabsTrigger>
            <TabsTrigger value="brands" className="shrink-0 data-[state=active]:bg-sky-500 data-[state=active]:text-slate-950">Hãng</TabsTrigger>
            <TabsTrigger value="sizes" className="shrink-0 data-[state=active]:bg-sky-500 data-[state=active]:text-slate-950">Bảng size</TabsTrigger>
            <TabsTrigger value="variants" className="shrink-0 data-[state=active]:bg-sky-500 data-[state=active]:text-slate-950">Catalog · Biến thể</TabsTrigger>
            <TabsTrigger value="categories" className="shrink-0 data-[state=active]:bg-sky-500 data-[state=active]:text-slate-950">Catalog · Danh mục</TabsTrigger>
            <TabsTrigger value="media" className="shrink-0 data-[state=active]:bg-sky-500 data-[state=active]:text-slate-950">Nội dung · Tệp</TabsTrigger>
            <TabsTrigger value="orders" className="shrink-0 data-[state=active]:bg-sky-500 data-[state=active]:text-slate-950">Bán hàng · Đơn</TabsTrigger>
            <TabsTrigger value="users" className="shrink-0 data-[state=active]:bg-sky-500 data-[state=active]:text-slate-950">Khách hàng</TabsTrigger>
            <a href="/admin/wholesale" className="ml-auto shrink-0 rounded-md px-3 py-2 text-xs font-black text-amber-700 transition hover:bg-amber-50">Giá sỉ riêng →</a>
          </TabsList>

          <TabsContent value="brands">
            {chartQuery.isSuccess ? <BrandLibrary charts={charts} edit={editChart} back={()=>setActiveTab("products")}/> :
              <button type="button" onClick={()=>void chartQuery.refetch()}>{chartQuery.isError?"Tải lại danh sách hãng":"Đang tải danh sách hãng…"}</button>}
          </TabsContent>
          <TabsContent value="sizes">
            {chartQuery.isSuccess ? <ChartAdmin key={focusChart} charts={focusChart?[...charts].sort((a,b)=>Number(b.id===focusChart)-Number(a.id===focusChart)):charts} back={()=>setActiveTab("products")}/> :
              <button onClick={()=>void chartQuery.refetch()}>{chartQuery.isError?"Tải lại bảng size":"Đang tải bảng size…"}</button>}
          </TabsContent>
          <TabsContent value="products" className="catalog-products space-y-6">
            <style>{`.catalog-products > section:nth-of-type(3) { display: none; }`}</style>
            <ArtImport products={products} refresh={refreshCatalog}/>
            <DriveListingImport
              editExisting={id=>{
                const existing=products.find(p=>p.id===id);
                if(existing) selectProductForEdit(existing);
                else {void refreshCatalog();toast.info("Đang làm mới danh sách. Hãy chọn lại sản phẩm.");return;}
                document.getElementById("catalog-product-form")?.scrollIntoView({block:"start"});
              }}
              apply={row=>{
                const {downloadName,existingId,existingName,...data}=row;
                setEditingProductId(null);setSelectedVariantProductId(null);setEditingVariantId(null);
                setVariantDraft(emptyVariant);
                setProductDraft({...emptyProduct,...data,fromDrive:true,gallery:data.gallery.join("\n"),isActive:false});
                document.getElementById("catalog-product-form")?.scrollIntoView({block:"start"});
              }}/>
            <input ref={excelInputRef} type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" className="hidden" onChange={handleExcelFileChange} />
            <section className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 shadow-sm"><div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_22rem]"><div><label className="text-[10px] font-black uppercase tracking-wide text-emerald-800">Mẫu cấu trúc Excel</label><select value={excelTemplateKey} disabled={previewExcelImport.isPending || importExcelProducts.isPending} onChange={event => { const key = event.target.value as typeof excelTemplateKey; setExcelTemplateKey(key); const option = EXCEL_TEMPLATE_OPTIONS.find(item => item.key === key); const category = categories.find(item => item.slug === option?.categorySlug && item.type === "physical"); if (category) setExcelCategoryId(category.id); }} className="mt-1 h-10 w-full rounded-md border border-emerald-200 bg-white px-3 text-sm font-bold text-slate-800">{EXCEL_TEMPLATE_OPTIONS.map(option => <option key={option.key} value={option.key}>{option.label}</option>)}</select><p className="mt-2 text-xs leading-relaxed text-slate-600">{EXCEL_TEMPLATE_OPTIONS.find(option => option.key === excelTemplateKey)?.description}</p></div><div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-white p-3"><div><p className="text-[10px] font-black uppercase tracking-wide text-emerald-800">Tải file mẫu</p><p className="mt-1 text-[11px] text-slate-500">Giữ nguyên tên cột để xem đúng SKU và ảnh.</p></div>
              {excelTemplateKey === "sku" ?
                <Button type="button" onClick={downloadSkuTemplate} className="shrink-0 bg-emerald-700 text-white hover:bg-emerald-800">Tải mẫu SKU</Button>
                : EXCEL_TEMPLATE_OPTIONS.find(option => option.key === excelTemplateKey)?.downloadUrl ? <a href={EXCEL_TEMPLATE_OPTIONS.find(option => option.key === excelTemplateKey)?.downloadUrl} download className="shrink-0 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-black text-white hover:bg-emerald-700">Tải mẫu</a> : <span className="shrink-0 text-[11px] font-bold text-slate-400">Không có file mẫu</span>}</div></div></section>
            <section className="overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-sm"><div className="flex flex-col gap-4 border-b border-emerald-100 bg-emerald-50/70 p-5 lg:flex-row lg:items-center lg:justify-between"><div><p className="text-[10px] font-black uppercase tracking-[0.16em] text-emerald-700">Nhập hàng loạt</p><h2 className="font-display text-2xl font-black uppercase text-slate-900">Nhập sản phẩm từ Excel</h2><p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-600">{excelTemplateKey === "common" ? "Mẫu chung gồm các tab 01_Ho so san pham, 02_Cau tao thong so, 03_Phan loai va gia, 04_Noi dung san pham và 09_Link anh." : "Điền dữ liệu vào trang đầu của tệp .xlsx, tối đa 100 sản phẩm mỗi tệp, không giới hạn số SKU mỗi sản phẩm."} Ảnh Google Drive được sao chép khi nhập.</p>
              <p className="mt-2 max-w-3xl text-sm text-slate-700">
                <strong>Mã SKU sản phẩm</strong> dùng chung cho các dòng cùng một sản phẩm.
                Mỗi lựa chọn dùng cột <strong>Mã SKU biến thể</strong> hoặc <strong>Mã SKU</strong> của Sapo.
                Để ô trống để hệ thống cấp mã khi lưu. Định dạng cột mã là văn bản để giữ số 0 ở đầu.
                Mẫu cũ dùng “SKU sản phẩm dự kiến” làm mã biến thể. Với áo, cột Bảng size cho phép chỉ định phiên bản hoặc hãng. Kiểm tra bảng ở từng dòng trước khi nhập.
              </p></div><Button type="button" onClick={() => excelInputRef.current?.click()} disabled={previewExcelImport.isPending || importExcelProducts.isPending} className="bg-emerald-600 font-black text-white hover:bg-emerald-700"><FileSpreadsheet className="mr-2 h-4 w-4" />{previewExcelImport.isPending ? "Đang đọc Excel..." : "Chọn file Excel"}</Button></div>{excelPreview && <div className="space-y-4 p-5"><div className="grid gap-3 sm:grid-cols-5"><div className="rounded-xl bg-slate-50 p-3"><p className="text-[10px] font-black uppercase text-slate-500">Sheet / dòng</p><p className="mt-1 text-sm font-black text-slate-900">{excelPreview.sheetName} · {excelPreview.rowCount}</p></div><div className="rounded-xl bg-slate-50 p-3"><p className="text-[10px] font-black uppercase text-slate-500">Sản phẩm</p><p className="mt-1 text-sm font-black text-slate-900">{excelPreview.productCount}</p></div><div className="rounded-xl bg-slate-50 p-3"><p className="text-[10px] font-black uppercase text-slate-500">Biến thể</p><p className="mt-1 text-sm font-black text-slate-900">{excelPreview.variantCount}</p></div><div className={`rounded-xl p-3 ${excelPreview.duplicates.length ? "bg-sky-50" : "bg-emerald-50"}`}><p className="text-[10px] font-black uppercase text-slate-500">Trùng slug</p><p className={`mt-1 text-sm font-black ${excelPreview.duplicates.length ? "text-sky-800" : "text-emerald-800"}`}>{excelPreview.duplicates.length || "Không có"}</p></div><div className={`rounded-xl p-3 ${excelPreview.errors.length ? "bg-rose-50" : "bg-emerald-50"}`}><p className="text-[10px] font-black uppercase text-slate-500">Lỗi dữ liệu</p><p className={`mt-1 text-sm font-black ${excelPreview.errors.length ? "text-rose-800" : "text-emerald-800"}`}>{excelPreview.errors.length || "Không có"}</p></div></div>{excelPreview.errors.length > 0 && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800"><p className="font-black">Sửa các dòng sau trước khi nhập:</p>{excelPreview.errors.slice(0, 8).map(error => <p key={`${error.row}-${error.message}`} className="mt-1">Dòng {error.row}: {error.message}</p>)}</div>}{excelPreview.imageWarnings.length > 0 && <div className="rounded-xl border border-sky-200 bg-sky-50 p-3 text-xs text-sky-900"><p className="font-black">Cảnh báo ảnh trước khi nhập</p><p className="mt-1">{excelPreview.imageWarnings.slice(0, 8).join(" · ")}{excelPreview.imageWarnings.length > 8 ? " …" : ""}</p></div>}{excelPreview.duplicates.length > 0 && <p className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-sky-800">Các sản phẩm trùng sẽ không bị ghi đè: {excelPreview.duplicates.slice(0, 4).join(" · ")}{excelPreview.duplicates.length > 4 ? "…" : ""}</p>}<div className="overflow-x-auto rounded-xl border border-slate-200"><table className="min-w-[840px] w-full text-left text-xs"><thead className="bg-slate-50 text-[10px] font-black uppercase tracking-wide text-slate-500"><tr><th className="px-3 py-3">Sản phẩm</th><th className="px-3 py-3">Ảnh</th><th className="px-3 py-3">Giá</th><th className="px-3 py-3">SKU biến thể</th><th className="px-3 py-3">Thuộc tính</th></tr></thead><tbody className="divide-y divide-slate-100">{excelPreview.products.map(product => <tr key={product.slug}><td className="px-3 py-3"><p className="font-bold text-slate-900">{product.name}</p><p className="mt-1 font-mono text-[10px] text-slate-500">{product.slug}</p>
                {(excelShirts||product.sizeChartId) && <div className="my-2 min-w-48">
                  <ChartSelect label={"Bảng size · "+(charts.find(c=>c.id===product.sizeChartId)?.label||"Cần chọn")}
                    value={chartChoices.find(c=>c.slug===product.slug)?.id} charts={charts}
                    onSelect={id=>{setExcelPreview(null);setChartChoices(old=>[...old.filter(c=>c.slug!==product.slug),...(id==="auto"?[]:[{id,slug:product.slug}])])}}/>
                </div>}
                <p className="mt-1 break-all text-sm text-slate-700">SKU sản phẩm: <strong>{product.productSku || "Tự cấp khi lưu"}</strong></p>
              </td><td className="px-3 py-3">{product.hasImage ? <div className="flex items-center gap-2"><img src={product.image} alt="" className="h-10 w-10 rounded border border-slate-200 object-contain" /><span className="text-emerald-700">{product.imageCount} ảnh</span></div> : <span className="font-black text-sky-700">Thiếu ảnh</span>}</td><td className="px-3 py-3 font-semibold text-slate-900">{catalogPriceLabel({
                type: product.physical === false ? "digital" : "physical", price: product.price,
                retailPriceRange: { min: product.price, max: product.maxPrice },
              }, "vi")}</td>
              <td className="min-w-56 max-w-xs px-3 py-3 text-sm text-slate-700">
                {product.physical === false ? "Sản phẩm số, không tạo biến thể kho" :
                  !product.variantRows.length ? "Không có biến thể" :
                  <details><summary className="cursor-pointer font-semibold text-blue-800">
                    {product.variants} biến thể{product.physical === null ? " · Chưa chọn danh mục" : ""}
                  </summary><ul className="max-h-64 divide-y overflow-y-auto">
                    {product.variantRows.map((v,i) => <li key={i} className="break-words py-2">
                      <p className="break-all font-mono font-semibold">{v.sku || "Tự cấp khi lưu"}</p>
                      <p>{v.options}</p><p>Dòng {v.row} · {formatCurrency(v.price)}</p>
                    </li>)}
                  </ul></details>}
              </td><td className="px-3 py-3 text-slate-600">{product.options.map(group => `${group.name}: ${group.values.join(", ")}`).join(" · ") || "—"}</td></tr>)}</tbody></table></div><div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 md:flex-row md:items-center"><select className="flex h-10 flex-1 rounded-md border border-slate-200 bg-white px-3 text-sm" value={excelCategoryId} disabled={previewExcelImport.isPending || importExcelProducts.isPending} onChange={event => {setChartChoices([]);setExcelCategoryId(Number(event.target.value))}}><option value={0}>Chọn danh mục đích để nhập</option>{categories.map(category => <option key={category.id} value={category.id}>{category.name} · {category.type === "physical" ? "Hàng vật lý" : "Tài nguyên số"}</option>)}</select><Button type="button" disabled={!excelImportFile || !excelCategoryId || excelPreview.checkedCategoryId !== excelCategoryId || !excelPreview.skipDuplicates || !excelPreview.pendingCount || Boolean(excelPreview.errors.length) || previewExcelImport.isPending || importExcelProducts.isPending} onClick={() => importExcelProducts.mutate({ ...excelImportFile!, chartChoices, categoryId: excelCategoryId, skipDuplicates: true })} className="bg-emerald-600 font-black text-white hover:bg-emerald-700"><Check className="mr-2 h-4 w-4" />{importExcelProducts.isPending ? "Đang nhập..." : previewExcelImport.isPending ? "Đang kiểm tra SKU…" : `Xác nhận nhập ${excelPreview.pendingCount} sản phẩm`}</Button></div><p className="text-[11px] leading-relaxed text-slate-500">Chọn danh mục để xem kết quả kiểm tra SKU thực tế. Khi đổi danh mục, hệ thống kiểm tra lại trước khi cho phép lưu. Ảnh Drive được kiểm tra định dạng và giới hạn 10 MB trước khi sao chép vào storage. Link thư mục hoặc ảnh không truy cập được sẽ được cảnh báo; sản phẩm vẫn có thể nhập với placeholder để bạn bổ sung sau.</p></div>}</section>
            <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center"><div className="min-w-0 flex-1"><label htmlFor="catalog-search" className="text-[10px] font-black uppercase tracking-wide text-slate-500">Tìm trong Catalog</label><Input id="catalog-search" value={catalogSearch} onChange={event => setCatalogSearch(event.target.value)} placeholder="Tên sản phẩm, SKU, biến thể, thuộc tính…" className="mt-1" /></div><div className="flex shrink-0 flex-wrap gap-2">{selectedProduct?.type === "physical" && <Button type="button" className="bg-blue-600 font-black text-white hover:bg-blue-700" disabled={reorderProductVariants.isPending || !hasPendingSkuOrder} onClick={() => saveVariantOrder()}>{reorderProductVariants.isPending ? "Đang lưu…" : "Lưu toàn bộ thứ tự SKU"}</Button>}{selectedProduct?.type === "physical" && <Button type="button" variant="outline" disabled={!hasPendingSkuOrder} onClick={() => setVariantOrderDraft(savedVariantOrder)}>Hoàn tác thứ tự</Button>}</div>{catalogSearchTerm && <div className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2"><p className="mb-2 text-[11px] font-black text-slate-600">Tìm thấy {catalogSearchResults.length} sản phẩm</p><div className="flex flex-wrap gap-2">{catalogSearchResults.slice(0, 8).map(product => <Button key={product.id} type="button" size="sm" variant="outline" onClick={() => { selectProductForEdit(product); setCatalogSearch(""); }}>{product.name}</Button>)}{catalogSearchResults.length === 0 && <span className="text-xs text-slate-500">Không có tên sản phẩm, SKU hoặc biến thể phù hợp.</span>}</div></div>}</section>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><h2 className="text-lg font-black text-slate-900">Kiểm tra chuẩn dữ liệu &amp; SKU</h2><p className="mt-1 text-xs text-slate-600">Mã cấp sản phẩm được tự sinh hoặc lấy từ mã đã xác minh; giữ nguyên mã kho Sapo. Các mã biến thể dùng chung cần đối chiếu nghiệp vụ, không tự đổi.</p><div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4"><div className="rounded-lg bg-slate-50 p-3"><span className="text-xs text-slate-600">Sản phẩm</span><p className="text-xl font-black">{products.length}</p></div><div className="rounded-lg bg-slate-50 p-3"><span className="text-xs text-slate-600">SKU sản phẩm thiếu/sai · trùng</span><p className="text-xl font-black">{missingProductSkus.length} · {duplicateProductSkuCount}</p></div><div className="rounded-lg bg-slate-50 p-3"><span className="text-xs text-slate-600">Biến thể thiếu SKU</span><p className="text-xl font-black">{allVariantsQuery.isLoading ? "…" : missingVariantSkus.length}</p></div><div className="rounded-lg bg-slate-50 p-3"><span className="text-xs text-slate-600">Nhóm SKU biến thể bị trùng</span><p className="text-xl font-black">{allVariantsQuery.isLoading ? "…" : duplicateVariantGroups.length}</p></div></div>{allVariantsQuery.isError && <p className="mt-2 text-xs text-rose-700">Không đọc được toàn bộ biến thể. Chưa thể kết luận SKU kho.</p>}<details className="mt-3"><summary className="cursor-pointer text-sm font-bold text-sky-800">Xem các biến thể cần đối chiếu ({missingVariantSkus.length + duplicateVariantGroups.length} nhóm)</summary><ul className="mt-2 max-h-52 space-y-2 overflow-y-auto text-xs text-slate-700">{missingVariantSkus.map(variant => <li key={`missing-${variant.id}`}><button type="button" className="underline" onClick={() => { const product = products.find(item => item.id === variant.productId); if (product) selectProductForEdit(product); }}>{products.find(item => item.id === variant.productId)?.name || `#${variant.productId}`} · {variant.size || variant.color || `#${variant.id}`} · thiếu SKU</button></li>)}{duplicateVariantGroups.map(([code, group]) => <li key={code}><strong className="font-mono">{code}</strong> · {group.length} biến thể · {Array.from(new Set(group.map(item => products.find(product => product.id === item.productId)?.name || `#${item.productId}`))).join(" / ")}</li>)}</ul></details></div>
              <div className="grid gap-6 xl:h-[52rem] xl:grid-cols-3 xl:[&>div:nth-of-type(1)]:order-1 xl:[&>section]:order-2 xl:[&>div:nth-of-type(2)]:order-3">
              <section className="overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-sm xl:flex xl:min-h-0 xl:flex-col">
                <div className="shrink-0 border-b border-blue-100 bg-blue-50/70 p-5"><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-black uppercase tracking-[0.16em] text-blue-700">Cột 2 · SKU, giá & tồn kho</p><h2 className="font-display text-2xl font-black uppercase text-slate-900">{selectedProduct?.name || "Chọn sản phẩm"}</h2><p className="mt-1 text-xs leading-relaxed text-slate-600">Sửa giá SKU, tồn kho và trạng thái ngay tại đây. Kéo thả chỉ ảnh hưởng thứ tự khách nhìn thấy.</p></div>{selectedProduct && <Badge className={selectedProduct.type === "physical" ? "bg-blue-100 text-blue-800" : "bg-blue-100 text-blue-800"}>{selectedProduct.type === "physical" ? `${variants.length} SKU` : "Tài nguyên số"}</Badge>}</div>{selectedProduct?.type === "physical" && <div className="mt-4 grid gap-2 sm:grid-cols-2"><select value={skuSortMode} onChange={event => setSkuSortMode(event.target.value as typeof skuSortMode)} className="h-10 rounded-md border border-blue-200 bg-white px-3 text-xs font-bold text-slate-700"><option value="manual">Thứ tự thủ công</option><option value="name">Sắp xếp theo tên / SKU</option><option value="priceLow">Giá SKU thấp → cao</option><option value="priceHigh">Giá SKU cao → thấp</option></select><Button type="button" variant="outline" className="border-blue-200 text-blue-800" onClick={() => setSelectedSkuIds(selectedSkuIds.length === variants.length ? [] : variants.map(variant => variant.id))}>{selectedSkuIds.length === variants.length ? "Bỏ chọn tất cả" : `Chọn tất cả (${variants.length})`}</Button></div>}</div>
                {!selectedProduct ? <div className="p-8 text-center text-sm leading-relaxed text-slate-500">Chọn một sản phẩm ở cột bên trái để xem hình SKU, tồn kho và biểu mẫu chỉnh sửa.</div> : selectedProduct.type !== "physical" ? <div className="p-8 text-center text-sm leading-relaxed text-slate-500">Sản phẩm số dùng mã SKU sản phẩm, không cần biến thể kho vật lý. Bạn có thể cập nhật ảnh, tệp và liên kết tải ở biểu mẫu bên phải.</div> : <div className="flex min-h-0 flex-1 flex-col"><div className="shrink-0 border-b border-blue-100 bg-blue-50/40 p-3"><div className="grid grid-cols-4 gap-2"><button type="button" onClick={() => setSkuFilter("all")} className={`rounded-lg border p-2 text-left ${skuFilter === "all" ? "border-blue-500 bg-white ring-2 ring-blue-100" : "border-blue-100 bg-blue-50"}`}><p className="text-[9px] font-black uppercase text-slate-500">Tất cả</p><p className="text-sm font-black text-slate-900">{variants.length}</p></button><button type="button" onClick={() => setSkuFilter("low")} className={`rounded-lg border p-2 text-left ${skuFilter === "low" ? "border-sky-500 bg-white ring-2 ring-sky-100" : "border-sky-100 bg-sky-50"}`}><p className="text-[9px] font-black uppercase text-sky-700">Sắp hết</p><p className="text-sm font-black text-sky-900">{skuHealth.low}</p></button><button type="button" onClick={() => setSkuFilter("out")} className={`rounded-lg border p-2 text-left ${skuFilter === "out" ? "border-rose-500 bg-white ring-2 ring-rose-100" : "border-rose-100 bg-rose-50"}`}><p className="text-[9px] font-black uppercase text-rose-700">Hết hàng</p><p className="text-sm font-black text-rose-900">{skuHealth.out}</p></button><button type="button" onClick={() => setSkuFilter("attention")} className={`rounded-lg border p-2 text-left ${skuFilter === "attention" ? "border-slate-600 bg-white ring-2 ring-slate-100" : "border-slate-200 bg-slate-50"}`}><p className="text-[9px] font-black uppercase text-slate-500">Cần xem</p><p className="text-sm font-black text-slate-900">{skuHealth.low + skuHealth.out + skuHealth.hidden + skuHealth.noImage}</p></button></div><div className="mt-2 flex gap-2"><Input value={skuSearch} onChange={event => setSkuSearch(event.target.value)} placeholder="Tìm SKU, màu, size..." className="h-9 bg-white text-xs" /><Button type="button" size="sm" variant="outline" className="shrink-0 border-blue-200 text-blue-800" onClick={() => { setSkuSearch(""); setSkuFilter("all"); }}>Xóa lọc</Button></div><div className="mt-3 flex items-center justify-between gap-2"><p className="text-[10px] font-black uppercase tracking-wide text-blue-800">Cập nhật hàng loạt · {selectedSkuIds.length} SKU đã chọn · đang xem {visibleSkuVariants.length} SKU</p>{changedSkuCount > 0 && <Badge className="shrink-0 bg-sky-100 text-sky-800">{changedSkuCount} dòng chưa lưu</Badge>}</div><div className="mt-2 grid gap-2 sm:grid-cols-3"><label className="text-[10px] font-black text-slate-600">Tồn kho mới<Input type="number" min="0" value={bulkSkuStock} onChange={event => setBulkSkuStock(event.target.value)} placeholder="Ví dụ: 20" className="mt-1 h-9 bg-white text-xs" /></label><label className="text-[10px] font-black text-slate-600">Giá bán mới<Input type="number" min="0" value={bulkSkuPrice} onChange={event => setBulkSkuPrice(event.target.value)} placeholder="Ví dụ: 199000" className="mt-1 h-9 bg-white text-xs" /></label><label className="text-[10px] font-black text-sky-800">Giá vốn mới<Input type="number" min="0" value={bulkSkuCost} onChange={event => setBulkSkuCost(event.target.value)} placeholder="Ví dụ: 90000" className="mt-1 h-9 border-sky-200 bg-sky-50 text-xs" /></label></div><Button type="button" size="sm" className="mt-3 w-full bg-blue-600 font-black text-white hover:bg-blue-700 disabled:bg-slate-300" disabled={!selectedSkuIds.length || (!bulkSkuStock && !bulkSkuPrice && !bulkSkuCost) || bulkUpdateProductVariants.isPending} onClick={applyBulkSkuValues}>Áp dụng cho {selectedSkuIds.length} SKU đã chọn</Button></div><div className="min-h-0 flex-1 divide-y divide-slate-100 overflow-y-auto">{visibleSkuVariants.map((variant, index) => { const draft = skuDrafts[variant.id] || { priceAdjustment: variant.priceAdjustment, costPrice: variant.costPrice, stock: String(variant.stock), isActive: variant.isActive }; const originalIndex = variants.findIndex(item => item.id === variant.id); const isSkuDirty = String(draft.stock) !== String(variant.stock) || String(draft.costPrice) !== String(variant.costPrice) || String(draft.priceAdjustment) !== String(variant.priceAdjustment) || draft.isActive !== variant.isActive; const stockTone = Number(draft.stock) <= 0 ? "bg-rose-100 text-rose-700" : Number(draft.stock) <= 5 ? "bg-sky-100 text-sky-800" : "bg-emerald-100 text-emerald-800"; const stockLabel = Number(draft.stock) <= 0 ? "Hết hàng" : Number(draft.stock) <= 5 ? `Sắp hết · ${draft.stock}` : `Còn ${draft.stock}`; return <article key={variant.id} draggable={skuSortMode === "manual"} onDragStart={() => skuSortMode === "manual" && setDraggedVariantId(variant.id)} onDragEnd={() => setDraggedVariantId(null)} onDragOver={event => skuSortMode === "manual" && event.preventDefault()} onDrop={() => { if (skuSortMode !== "manual" || !draggedVariantId || draggedVariantId === variant.id) return; const ids = variants.map(item => item.id); const fromIndex = ids.indexOf(draggedVariantId); const toIndex = ids.indexOf(variant.id); ids.splice(fromIndex, 1); ids.splice(toIndex, 0, draggedVariantId); saveVariantOrder(ids); setDraggedVariantId(null); }} className={`group grid grid-cols-[1.4rem_3.5rem_minmax(0,1fr)] gap-3 p-3 transition ${skuSortMode === "manual" ? "cursor-grab active:cursor-grabbing" : ""} ${isSkuDirty ? "bg-sky-50/70" : editingVariantId === variant.id ? "bg-blue-50" : "hover:bg-slate-50"}`}><input type="checkbox" className="mt-1.5 h-4 w-4 accent-blue-600" checked={selectedSkuIds.includes(variant.id)} onChange={event => setSelectedSkuIds(current => event.target.checked ? [...current, variant.id] : current.filter(id => id !== variant.id))} /><div className="flex h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">{variant.image || selectedProduct.image ? <img src={variant.image || selectedProduct.image} alt={`Ảnh SKU ${variant.sku || index + 1}`} className="h-full w-full object-contain" /> : <div className="grid h-full w-full place-items-center text-[10px] font-black text-slate-400">SKU</div>}</div><div className="min-w-0"><button type="button" onClick={() => { setEditingVariantId(variant.id); setVariantDraft({ size: variant.size || "", color: variant.color || "", attributes: variant.attributes || "", sku: variant.sku || "", image: variant.image || "", priceAdjustment: variant.priceAdjustment, costPrice: variant.costPrice, stock: String(variant.stock), weightGrams: variant.weightGrams === undefined ? "" : String(variant.weightGrams), isActive: variant.isActive }); }} className="w-full text-left"><p className="truncate text-sm font-black text-slate-900">{[variant.color, variant.size].filter(Boolean).join(" · ") || `SKU ${originalIndex + 1}`}</p><p className="mt-0.5 truncate font-mono text-[10px] text-slate-500">SKU biến thể: {variant.sku || "Đang cập nhật"}</p></button><div className="mt-1.5 flex flex-wrap items-center gap-1.5"><span className={`rounded-full px-2 py-0.5 text-[10px] font-black ${stockTone}`}>{stockLabel}</span>{!draft.isActive && <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-black text-slate-600">Đang ẩn</span>}{isSkuDirty && <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-black text-sky-800">Chưa lưu</span>}</div><div className="mt-2 grid grid-cols-3 gap-2"><label className="text-[10px] font-bold text-slate-500">Giá bán<Input type="number" min="0" value={Number(selectedProduct.price) + Number(draft.priceAdjustment)} onChange={event => setSkuDrafts(current => ({ ...current, [variant.id]: { ...draft, priceAdjustment: String(Number(event.target.value || 0) - Number(selectedProduct.price)) } }))} className="mt-1 h-9 bg-white text-sm font-black text-slate-900" /></label><label className="text-[10px] font-bold text-sky-700">Giá vốn<Input type="number" min="0" value={draft.costPrice} onChange={event => setSkuDrafts(current => ({ ...current, [variant.id]: { ...draft, costPrice: event.target.value } }))} className="mt-1 h-9 border-sky-200 bg-sky-50 text-sm font-black text-slate-900" /></label><label className="text-[10px] font-bold text-emerald-700">Tồn kho<Input type="number" min="0" value={draft.stock} onChange={event => setSkuDrafts(current => ({ ...current, [variant.id]: { ...draft, stock: event.target.value } }))} className="mt-1 h-9 border-emerald-200 bg-emerald-50 text-sm font-black text-slate-900" /></label></div><div className="mt-2 flex items-center justify-between gap-2"><label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600"><input type="checkbox" checked={draft.isActive} onChange={event => setSkuDrafts(current => ({ ...current, [variant.id]: { ...draft, isActive: event.target.checked } }))} />Đang bán</label><div className="flex gap-1"><Button type="button" size="sm" variant="outline" className="h-7 border-blue-200 px-2 text-[10px] font-black text-blue-800 disabled:border-slate-200 disabled:text-slate-400" onClick={() => saveSkuQuick(variant.id)} disabled={bulkUpdateProductVariants.isPending || !isSkuDirty}>{bulkUpdateProductVariants.isPending ? "Đang lưu…" : "Lưu thay đổi"}</Button><Button type="button" size="sm" variant="outline" className="h-7 border-rose-200 px-2 text-[10px] font-black text-rose-700 hover:bg-rose-50" onClick={() => confirmDeleteVariant(variant)} disabled={deleteVariant.isPending} aria-label={`Xóa SKU ${variant.sku || variant.id}`}><Trash2 className="mr-1 h-3 w-3" />Xóa</Button>{skuSortMode === "manual" && <><Button type="button" size="icon" variant="ghost" className="h-7 w-7" onClick={() => moveVariant(variant.id, -1)} disabled={originalIndex === 0 || reorderProductVariants.isPending} aria-label="Đưa SKU lên"><ArrowUp className="h-3.5 w-3.5" /></Button><Button type="button" size="icon" variant="ghost" className="h-7 w-7" onClick={() => moveVariant(variant.id, 1)} disabled={originalIndex === variants.length - 1 || reorderProductVariants.isPending} aria-label="Đưa SKU xuống"><ArrowDown className="h-3.5 w-3.5" /></Button></>}</div></div></div></article>; })}{visibleSkuVariants.length === 0 && <div className="p-8 text-center text-sm text-slate-500">Không có SKU khớp bộ lọc. Hãy đổi bộ lọc hoặc xóa từ khóa tìm.</div>}</div></div>}
              </section>
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:flex xl:min-h-0 xl:flex-col"><div className="shrink-0 border-b border-slate-100 p-5"><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">Cột 1 · Danh sách & kho</p><h2 className="font-display text-2xl font-black uppercase text-slate-900">Danh sách sản phẩm</h2><p className="mt-1 text-xs leading-relaxed text-slate-500">Lọc theo sức khỏe kho, mở SKU để sửa tồn nhanh và chỉ vào biểu mẫu chi tiết khi cần thay nội dung sản phẩm.</p></div><Badge variant="outline">{visibleCatalogProducts.length}/{products.length} mục</Badge></div><div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5"><button type="button" onClick={() => setCatalogInventoryFilter("all")} className={`rounded-lg border px-2 py-2 text-left transition ${catalogInventoryFilter === "all" ? "border-slate-700 bg-slate-900 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"}`}><p className="text-[9px] font-black uppercase">Tất cả</p><p className="mt-0.5 text-sm font-black">{catalogInventoryCounts.all}</p></button><button type="button" onClick={() => setCatalogInventoryFilter("inStock")} className={`rounded-lg border px-2 py-2 text-left transition ${catalogInventoryFilter === "inStock" ? "border-emerald-600 bg-emerald-600 text-white" : "border-emerald-100 bg-emerald-50 text-emerald-800 hover:border-emerald-300"}`}><p className="text-[9px] font-black uppercase">Còn hàng</p><p className="mt-0.5 text-sm font-black">{catalogInventoryCounts.inStock}</p></button><button type="button" onClick={() => setCatalogInventoryFilter("low")} className={`rounded-lg border px-2 py-2 text-left transition ${catalogInventoryFilter === "low" ? "border-sky-500 bg-sky-500 text-slate-950" : "border-sky-100 bg-sky-50 text-sky-800 hover:border-sky-300"}`}><p className="text-[9px] font-black uppercase">Sắp hết</p><p className="mt-0.5 text-sm font-black">{catalogInventoryCounts.low}</p></button><button type="button" onClick={() => setCatalogInventoryFilter("out")} className={`rounded-lg border px-2 py-2 text-left transition ${catalogInventoryFilter === "out" ? "border-rose-600 bg-rose-600 text-white" : "border-rose-100 bg-rose-50 text-rose-800 hover:border-rose-300"}`}><p className="text-[9px] font-black uppercase">Hết hàng</p><p className="mt-0.5 text-sm font-black">{catalogInventoryCounts.out}</p></button><button type="button" onClick={() => setCatalogInventoryFilter("attention")} className={`rounded-lg border px-2 py-2 text-left transition ${catalogInventoryFilter === "attention" ? "border-blue-600 bg-blue-600 text-white" : "border-blue-100 bg-blue-50 text-blue-800 hover:border-blue-300"}`}><p className="text-[9px] font-black uppercase">Cần xử lý</p><p className="mt-0.5 text-sm font-black">{catalogInventoryCounts.low + catalogInventoryCounts.out}</p></button></div><div className="mt-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(12rem,18rem)_auto]"><label className="sr-only" htmlFor="catalog-category-filter">Lọc sản phẩm theo danh mục</label><select id="catalog-category-filter" value={catalogCategoryFilter} onChange={event => setCatalogCategoryFilter(Number(event.target.value))} className="h-9 min-w-0 rounded-md border border-sky-200 bg-white px-3 text-xs font-bold text-slate-700"><option value={0}>Tất cả danh mục</option>{categories.map(category => <option key={category.id} value={category.id}>{category.name} · {category.type === "physical" ? "Hàng vật lý" : category.type === "digital" ? "Tài nguyên số" : "Mọi loại"}</option>)}</select><label className="sr-only" htmlFor="catalog-inventory-sort">Sắp xếp danh sách sản phẩm</label><select id="catalog-inventory-sort" value={catalogInventorySort} onChange={event => setCatalogInventorySort(event.target.value as typeof catalogInventorySort)} className="h-9 min-w-0 rounded-md border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700"><option value="attention">Ưu tiên hàng cần xử lý</option><option value="stockAsc">Tồn kho thấp → cao</option><option value="stockDesc">Tồn kho cao → thấp</option><option value="name">Tên A → Z</option></select>{(catalogInventoryFilter !== "all" || catalogCategoryFilter > 0) && <Button type="button" size="sm" variant="outline" className="shrink-0" onClick={() => { setCatalogInventoryFilter("all"); setCatalogCategoryFilter(0); }}>Xóa lọc</Button>}</div></div><div className="divide-y divide-slate-100 xl:min-h-0 xl:flex-1 xl:overflow-y-auto">{visibleCatalogProducts.map(product => { const inventory = catalogInventoryByProduct.get(product.id); const status = getCatalogInventoryStatus(product); const productRows = allInventoryRows.filter(row => row.productId === product.id); const isExpanded = expandedCatalogInventoryId === product.id; const needsAttention = product.type === "physical" && status.rank < 2; return <article key={product.id} className={needsAttention ? "bg-sky-50/30" : "bg-white"}><div className="flex flex-col gap-3 p-4"><div className="flex min-w-0 items-center gap-3"><div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-xs font-black text-slate-600">{product.image ? <img src={product.image} alt="" className="h-full w-full object-contain" /> : product.name.slice(0, 2).toUpperCase()}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-black text-slate-900">{product.name}</p><p className="truncate font-mono text-[10px] text-slate-600">SKU sản phẩm: {product.sku || "Đang cập nhật"}</p><p className="mt-0.5 truncate text-xs text-slate-500">{selectedCategoryName(product.categoryId)} · {formatCurrency(product.price)}</p><div className="mt-1.5 flex flex-wrap items-center gap-1.5"><Badge className={product.type === "physical" ? "bg-blue-100 text-blue-800" : "bg-blue-100 text-blue-800"}>{product.type === "physical" ? "Hàng vật lý" : "Tài nguyên số"}</Badge>{product.type === "physical" && <Badge className={status.tone}>{needsAttention && <AlertTriangle className="mr-1 h-3 w-3" />}{status.label}</Badge>}{product.type === "physical" && inventory && <span className="text-[10px] font-bold text-slate-500">{inventory.skuCount} SKU · tổng {inventory.totalStock}</span>}<Badge className={product.isActive === false ? "bg-slate-100 text-slate-600" : "bg-emerald-100 text-emerald-700"}>{product.isActive === false ? "Đang ẩn" : "Đang hiển thị"}</Badge></div></div></div><div className="flex flex-wrap items-center gap-2"><Button type="button" size="sm" variant="outline" className={isExpanded ? "border-blue-500 bg-blue-50 text-blue-800" : "border-blue-200 text-blue-800"} onClick={() => setExpandedCatalogInventoryId(current => current === product.id ? null : product.id)} disabled={product.type !== "physical"}>{isExpanded ? "Đóng kho nhanh" : "Kho nhanh"}</Button><Button size="sm" variant="outline" onClick={() => selectProductForEdit(product)}><Pencil className="mr-1 h-3.5 w-3.5" />Sửa</Button><Button type="button" size="sm" variant="outline" className="border-rose-200 text-rose-700 hover:bg-rose-50" disabled={deleteProduct.isPending} onClick={() => { if (window.confirm(`Xóa sản phẩm “${product.name}”? Chỉ sản phẩm chưa từng xuất hiện trong đơn hàng mới được xóa; sản phẩm đã có lịch sử sẽ được giữ lại để ẩn.`)) deleteProduct.mutate({ productId: product.id }); }}><Trash2 className="mr-1 h-3.5 w-3.5" />Xóa</Button></div></div>{isExpanded && <div className="border-t border-blue-100 bg-blue-50/40 p-3"><div className="mb-2 flex items-center justify-between gap-3"><div><p className="text-[11px] font-black text-blue-900">Chỉnh tồn kho nhanh</p><p className="text-[10px] text-blue-700">Mỗi lần lưu được ghi lịch sử là “Điều chỉnh nhanh từ Catalog”.</p></div><Badge className="bg-white text-blue-800">{productRows.length} dòng</Badge></div><div className="space-y-2">{productRows.map(row => { const key = `${row.target}:${row.id}`; const draftStock = inventoryDraftStocks[key] ?? String(row.stock); const numericDraftStock = Number(draftStock); const isChanged = Number.isInteger(numericDraftStock) && numericDraftStock >= 0 && numericDraftStock !== row.stock; const rowTone = row.stock <= 0 ? "border-rose-200 bg-rose-50" : row.stock <= 5 ? "border-sky-200 bg-sky-50" : "border-emerald-200 bg-white"; return <div key={key} className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border p-2 ${rowTone}`}><div className="min-w-0"><p className="truncate text-xs font-black text-slate-900">{row.variantLabel || "Kho mặc định"}</p><p className="truncate font-mono text-[10px] text-slate-500">{row.sku || "Không có SKU"} · đang giữ {row.reserved}</p></div><div className="flex items-center gap-1"><Button type="button" size="icon" variant="outline" className="h-8 w-8 bg-white" aria-label={`Giảm tồn kho ${row.variantLabel || product.name}`} onClick={() => setInventoryDraftStocks(current => ({ ...current, [key]: String(Math.max(0, Number(current[key] ?? row.stock) - 1)) }))}>−</Button><Input type="number" min="0" aria-label={`Tồn kho mới ${row.variantLabel || product.name}`} value={draftStock} onChange={event => setInventoryDraftStocks(current => ({ ...current, [key]: event.target.value }))} className="h-8 w-16 bg-white text-center text-xs font-black" /><Button type="button" size="icon" variant="outline" className="h-8 w-8 bg-white" aria-label={`Tăng tồn kho ${row.variantLabel || product.name}`} onClick={() => setInventoryDraftStocks(current => ({ ...current, [key]: String(Math.max(0, Number(current[key] ?? row.stock) + 1)) }))}>+</Button><Button type="button" size="sm" className="h-8 bg-blue-600 px-2 text-[10px] font-black text-white hover:bg-blue-700" disabled={!isChanged || bulkSetInventory.isPending} onClick={() => bulkSetInventory.mutate({ changes: [{ target: row.target, id: row.id, stock: numericDraftStock }], reason: inventoryReason.trim().length >= 3 ? inventoryReason : "Điều chỉnh nhanh từ Catalog" })}>{bulkSetInventory.isPending ? "…" : "Lưu"}</Button></div></div>; })}{productRows.length === 0 && <p className="rounded-xl border border-dashed border-slate-300 bg-white p-3 text-xs text-slate-500">Sản phẩm này chưa có dòng tồn kho vật lý để điều chỉnh.</p>}</div></div>}</article>; })}{visibleCatalogProducts.length === 0 && <div className="p-12 text-center text-sm text-slate-500">Không có sản phẩm phù hợp với bộ lọc tồn kho đang chọn.</div>}</div></div>
              <div className="space-y-6 xl:min-h-0 xl:overflow-y-auto xl:pr-1"><form id="catalog-product-form" onSubmit={handleProductSubmit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div><p className="text-[10px] font-black uppercase tracking-[0.16em] text-sky-700">Cột 3 · Biểu mẫu</p><h2 className="font-display text-2xl font-black uppercase text-slate-900">{editingProductId ? "Sửa sản phẩm" : "Thêm sản phẩm"}</h2><p className="mt-1 text-xs text-slate-500">Ảnh đăng bán lưu trong kho web. Link tải Drive chỉ cấp sau khi xác nhận thanh toán.</p></div>{editingProductId && <Button type="button" size="sm" variant="ghost" onClick={() => { setEditingProductId(null); setSelectedVariantProductId(null); setEditingVariantId(null); setProductDraft({ ...emptyProduct, categoryId: categories[0]?.id || 0 }); }}>Tạo mới</Button>}</div>
                {productDraft.fromDrive&&<div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-950">
                  <strong>{productDraft.isActive?"Sẽ đăng công khai":"Đang soạn bản nháp · Chưa lưu"}</strong>
                  <p>Kiểm tra danh mục file số, giá, SKU và thứ tự ảnh. Khi lưu, web sẽ sao chép ảnh đăng bán và giữ riêng link tải.</p>
                </div>}
                <div className="grid gap-3 sm:grid-cols-2"><label className="text-xs font-black uppercase tracking-wide text-slate-700">Tên VIE<Input value={productDraft.name} onChange={event => setProductDraft(prev => ({ ...prev, name: event.target.value, slug: !editingProductId && (!prev.slug || prev.slug===slugify(prev.name)) ? slugify(event.target.value) : prev.slug, sizes:undefined }))} placeholder="Tên sản phẩm tiếng Việt" required className="mt-1 normal-case tracking-normal" /></label><label className="text-xs font-black uppercase tracking-wide text-slate-700">Tên EN<Input value={productDraft.nameEn} onChange={event => setProductDraft(prev => ({ ...prev, nameEn: event.target.value }))} placeholder="English product name" className="mt-1 normal-case tracking-normal" /></label></div>
                <div className="grid gap-3 rounded-xl border border-sky-200 bg-sky-50 p-3 sm:grid-cols-2"><label className="text-xs font-black text-slate-800">SKU sản phẩm<Input aria-label="SKU sản phẩm" value={productDraft.sku} onChange={event => setProductDraft(prev => ({ ...prev, sku: event.target.value.toUpperCase() }))} placeholder={editingProductId ? "Để trống để giữ mã cũ" : "Tự cấp khi lưu"} maxLength={64} className="mt-1 bg-white font-mono" /><span className="mt-1 block text-[11px] font-normal text-slate-600">Dùng 3–64 ký tự A–Z, số và dấu gạch ngang. Mã này dùng cho toàn bộ sản phẩm.</span></label><label className="text-xs font-black text-slate-800">Đường dẫn sản phẩm<Input aria-label="Đường dẫn sản phẩm" value={productDraft.slug} onChange={event => setProductDraft(prev => ({ ...prev, slug: slugify(event.target.value) }))} placeholder="slug-san-pham" required readOnly={Boolean(editingProductId)} className="mt-1 bg-white" /><span className="mt-1 block text-[11px] font-normal text-slate-600">{editingProductId ? "Giữ nguyên link hiện có khi sửa." : "Tự tạo từ tên và giữ ổn định sau khi đăng."}</span></label></div>
                <section aria-label="Xem trước sản phẩm" className="flex min-w-0 gap-3 rounded-xl border border-slate-200 bg-white p-3">
                  {previewCover ? <img src={previewCover} alt="" className="h-20 w-20 rounded-lg object-contain" /> :
                    <span className="grid h-20 w-20 shrink-0 place-items-center rounded-lg bg-slate-100 text-center text-xs text-slate-600">Chưa có ảnh bìa</span>}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-500">Xem trước sản phẩm</p>
                    <h3 className="break-words text-sm font-semibold">{draftPreview.name || "Tên sản phẩm"}</h3>
                    {draftPreview.sku ? <ProductSku product={draftPreview} lang="vi" compact /> :
                      <p className="text-xs text-slate-600">SKU sản phẩm: Tự cấp khi lưu</p>}
                    <p className="font-bold text-blue-700">{catalogPriceLabel(draftPreview, "vi")}</p>
                  </div>
                </section>
                <div className="flex flex-col gap-2 sm:flex-row"><select className="flex h-10 min-w-0 flex-1 rounded-md border border-slate-200 bg-white px-3 text-sm" value={productDraft.categoryId} onChange={event => setProductDraft(prev => ({ ...prev, categoryId: Number(event.target.value),sizeChartId:undefined,sizes:undefined,preorderRows:undefined }))} required><option value={0}>Chọn danh mục</option>{categories.map(category => <option key={category.id} value={category.id}>{category.name}{category.nameEn ? ` · ${category.nameEn}` : ""}</option>)}</select><Button type="button" variant="outline" className="shrink-0 border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-100" onClick={()=>addCategory(true)}><Plus className="mr-1.5 h-4 w-4" />Tạo danh mục mới</Button></div>
                {shirtForm && <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-sky-50 p-3 text-sm text-sky-950">
                  <span role="status">{draftChart
                    ? ((productDraft.sizeChartId && productDraft.sizeChartId!=="auto")?"Đang dùng bảng ":"Tự nhận diện ")+draftChart.label+
                      (draftChart.rows.length?" · "+draftChart.rows.length+" size":" · Chờ nhập số đo")
                    : "Nhập tên hãng trong tên áo hoặc chọn bảng size bên dưới."}</span>
                  <button type="button" className="font-semibold underline" onClick={()=>setActiveTab("brands")}>Thêm hãng</button>
                </div>}
                {shirtForm && <ShirtSetup allowPrint={allowPrint} draft={draftTitle} charts={charts} editing={!!editingProductId}
                  manage={()=>editChart(draftChart?.id||"")} change={part=>setProductDraft(prev=>({...prev,...part,preorderRows:part.manual===false?undefined:prev.preorderRows}))}/>}
                {shirtForm && !editingProductId && productDraft.manual && draftChart &&
                  <div className="space-y-2 rounded-xl border border-sky-200 bg-sky-50 p-3 text-sm">
                    <label className="block font-semibold">Dán bảng SKU đặt trước
                      <textarea value={productDraft.preorderRows || ""} rows={4}
                        className="mt-2 block w-full whitespace-pre rounded border bg-white p-2 text-xs"
                        placeholder="SKU → Mẫu → Size → Link ảnh Drive"
                        onChange={e=>{const value=e.target.value;setProductDraft(prev=>({...prev,preorderRows:value,
                          orderOnly:value.trim()?true:prev.orderOnly}))}}/>
                    </label>
                    <p className="text-xs">Dán 4 cột từ Excel, không lấy tiêu đề. Mỗi dòng là một SKU, dùng giá bán bên dưới. Không giới hạn số mẫu và SKU. Ảnh bìa, ảnh mẫu và thư viện dùng link ảnh Drive công khai hoặc ảnh trong kho web.</p>
                    {!!productDraft.preorderRows?.trim() && <p role="status" className="font-semibold">{(() => {
                      try {
                        const table=preorderTable(productDraft.preorderRows || "",draftChart,allowPrint);
                        return table.models+" mẫu · "+table.variants.length+" SKU · Chỉ nhận đặt trước";
                      } catch(error) { return (error as Error).message; }
                    })()}</p>}
                  </div>}
                {selectedProductCategory?.slug === "si" && <label className="block rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-black uppercase tracking-wide text-amber-900">MOQ — số lượng đặt tối thiểu<Input type="number" min="1" step="1" value={productDraft.minimumOrderQuantity} onChange={event => setProductDraft(prev => ({ ...prev, minimumOrderQuantity: event.target.value }))} placeholder="Ví dụ: 10" required className="mt-2 bg-white" /><span className="mt-1 block text-[11px] font-medium normal-case tracking-normal text-amber-800">Áp dụng cho sản phẩm thuộc danh mục Sỉ; khách phải đặt ít nhất số lượng này.</span></label>}
                <div className="grid gap-3 sm:grid-cols-3"><label className="block text-xs font-black uppercase tracking-wide text-slate-700">{createShirt && allowPrint?"Giá không in (VND)":"Giá bán (VND)"}<span className="mt-1 block text-[10px] font-medium normal-case tracking-normal text-slate-500">Giá cơ bản của sản phẩm; có thể cộng chênh lệch theo SKU.</span><Input type="number" min="0" value={productDraft.price} onChange={event => setProductDraft(prev => ({ ...prev, price: event.target.value }))} placeholder="Ví dụ: 211700" required className="mt-2" /></label><label className="block text-xs font-black uppercase tracking-wide text-slate-700">Giá quốc tế (USD)<span className="mt-1 block text-[10px] font-medium normal-case tracking-normal text-slate-500">Dùng riêng cho locale English; để trống để tự quy đổi.</span><Input type="number" min="0" step="0.01" value={productDraft.priceUsd} onChange={event => setProductDraft(prev => ({ ...prev, priceUsd: event.target.value }))} placeholder="Ví dụ: 4" className="mt-2" /></label>{!createShirt && selectedProductCategory?.type === "physical" && <label className="block text-xs font-black uppercase tracking-wide text-slate-700">Tồn kho tổng<span className="mt-1 block text-[10px] font-medium normal-case tracking-normal text-slate-500">Chỉ dùng khi sản phẩm chưa có SKU; nếu có SKU, tồn thực tế lấy từ từng biến thể.</span><Input type="number" min="0" value={productDraft.stock} onChange={event => setProductDraft(prev => ({ ...prev, stock: event.target.value }))} placeholder="Ví dụ: 0" required className="mt-2" /></label>}</div>
                {selectedProductCategory?.type === "physical" && <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-3"><label className="text-xs font-black uppercase tracking-wide text-sky-900">Khối lượng mặc định (gram)<Input type="number" min="0" value={productDraft.weightGrams} onChange={event => setProductDraft(prev => ({ ...prev, weightGrams: event.target.value }))} placeholder="Ví dụ: 450" className="mt-2 bg-white" /></label><p className="mt-2 text-[11px] leading-relaxed text-sky-800">Dùng để tính giao SPX: đến 1 kg 20.000đ, sau đó thêm 10.000đ cho mỗi kg hoặc phần kg. SKU có thể ghi đè nếu nặng khác nhau.</p></div>}
                {selectedProductCategory?.type === "physical" && <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3"><p className="text-xs font-black uppercase tracking-wide text-sky-900">Giao diện mua hàng</p><p className="mt-1 text-[11px] leading-relaxed text-sky-800">Chọn cách khách chọn SKU trên trang sản phẩm. Bạn có thể đổi lại bất cứ lúc nào.</p><div className="mt-3 grid gap-2 sm:grid-cols-2"><label className={`cursor-pointer rounded-xl border p-3 text-xs transition ${productDraft.purchaseLayout === "classic" ? "border-sky-500 bg-white ring-2 ring-sky-100" : "border-sky-200 bg-sky-50 hover:border-sky-400"}`}><input type="radio" name="purchase-layout" value="classic" checked={productDraft.purchaseLayout === "classic"} onChange={() => setProductDraft(prev => ({ ...prev, purchaseLayout: "classic" }))} className="sr-only" /><span className="block font-black text-slate-900">Giao diện cũ</span><span className="mt-1 block text-slate-600">Chọn màu/size trước, sau đó mua một SKU.</span></label><label className={`cursor-pointer rounded-xl border p-3 text-xs transition ${productDraft.purchaseLayout === "marketplace" ? "border-sky-500 bg-white ring-2 ring-sky-100" : "border-sky-200 bg-sky-50 hover:border-sky-400"}`}><input type="radio" name="purchase-layout" value="marketplace" checked={productDraft.purchaseLayout === "marketplace"} onChange={() => setProductDraft(prev => ({ ...prev, purchaseLayout: "marketplace" }))} className="sr-only" /><span className="block font-black text-slate-900">Giao diện bảng marketplace</span><span className="mt-1 block text-slate-600">Hiện từng SKU, ảnh, giá, tồn kho và số lượng để thêm nhiều SKU cùng lúc.</span></label></div></div>}
                {selectedProduct?.type === "physical" && <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3"><div><p className="text-xs font-black uppercase tracking-wide text-emerald-900">Giá sỉ theo số lượng</p><p className="mt-1 text-[11px] leading-relaxed text-emerald-800">Đơn giá áp dụng khi khách mua đủ số lượng của cùng sản phẩm. Giá riêng của SKU vẫn cộng thêm phần chênh giá SKU.</p></div>{wholesaleTierDrafts.map((tier, index) => <div key={`${tier.minQuantity}-${index}`} className="grid grid-cols-[1fr_1.3fr_auto] gap-2"><Input type="number" min="2" value={tier.minQuantity} onChange={event => setWholesaleTierDrafts(current => current.map((item, itemIndex) => itemIndex === index ? { ...item, minQuantity: event.target.value } : item))} placeholder="Mốc SL" /><Input type="number" min="0" value={tier.unitPrice} onChange={event => setWholesaleTierDrafts(current => current.map((item, itemIndex) => itemIndex === index ? { ...item, unitPrice: event.target.value } : item))} placeholder="Giá / cái" /><Button type="button" size="icon" variant="ghost" className="h-10 w-10 text-rose-600 hover:bg-rose-100" onClick={() => setWholesaleTierDrafts(current => current.filter((_, itemIndex) => itemIndex !== index))} aria-label="Xóa mốc giá sỉ"><Trash2 className="h-4 w-4" /></Button></div>)}<div className="grid grid-cols-2 gap-2"><Button type="button" variant="outline" className="border-emerald-200 text-emerald-800" onClick={() => setWholesaleTierDrafts(current => [...current, { minQuantity: "", unitPrice: "" }])}><Plus className="mr-1 h-4 w-4" />Thêm mốc</Button><Button type="button" className="bg-emerald-600 font-black text-white hover:bg-emerald-700" disabled={saveWholesaleTiers.isPending} onClick={() => { if (!selectedProduct) return; const tiers = wholesaleTierDrafts.map(tier => ({ minQuantity: Number(tier.minQuantity), unitPrice: Number(tier.unitPrice) })); if (tiers.some(tier => !Number.isInteger(tier.minQuantity) || tier.minQuantity < 2 || !Number.isFinite(tier.unitPrice) || tier.unitPrice < 0)) return toast.error("Mỗi mốc giá sỉ cần số lượng từ 2 và giá hợp lệ"); saveWholesaleTiers.mutate({ productId: selectedProduct.id, tiers }); }}><Check className="mr-1 h-4 w-4" />Lưu giá sỉ</Button></div></div>}
                <div className="grid gap-3 sm:grid-cols-2"><Textarea value={productDraft.description} onChange={event => setProductDraft(prev => ({ ...prev, description: event.target.value }))} placeholder="Mô tả VIE / SEO tiếng Việt" /><Textarea value={productDraft.descriptionEn} onChange={event => setProductDraft(prev => ({ ...prev, descriptionEn: event.target.value }))} placeholder="English description / SEO" /></div>
                <div className="grid gap-3 sm:grid-cols-2"><Textarea value={productDraft.specs} onChange={event => setProductDraft(prev => ({ ...prev, specs: event.target.value }))} placeholder="Thông số / định dạng tệp VIE" /><Textarea value={productDraft.specsEn} onChange={event => setProductDraft(prev => ({ ...prev, specsEn: event.target.value }))} placeholder="Formats / specs EN" /></div><Input value={productDraft.supplierUrl} onChange={event => setProductDraft(prev => ({ ...prev, supplierUrl: event.target.value }))} placeholder="Nguồn nhập / link nhà cung cấp (chỉ quản trị)" aria-label="Nguồn nhập nội bộ chỉ quản trị" />
                <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-3"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-wide text-sky-900">Ảnh đại diện sản phẩm</p><p className="mt-1 text-[11px] leading-relaxed text-sky-800">Ảnh này sẽ hiển thị đầu tiên ở catalog, trang chi tiết và đơn hàng. Bạn có thể tải ảnh mới hoặc dán URL CDN public.</p></div>{productDraft.image && productDraft.image !== "generated:catalog-cover" && <img src={productDraft.image} alt="Xem trước ảnh đại diện" className="h-16 w-16 shrink-0 rounded-lg border border-sky-200 bg-white object-contain" />}</div><div className="mt-3 flex flex-wrap gap-2"><Button type="button" variant="outline" className="border-sky-300 bg-white text-sky-800" onClick={() => selectFile("image")} disabled={uploadMedia.isPending}><Image className="mr-2 h-4 w-4" />{uploadMedia.isPending && uploadTarget === "image" ? "Đang tải ảnh…" : "Đổi ảnh đại diện"}</Button>{productDraft.image && productDraft.image !== "generated:catalog-cover" && <Button type="button" variant="ghost" className="text-rose-700 hover:bg-rose-50" onClick={() => setProductDraft(prev => ({ ...prev, image: "generated:catalog-cover" }))}>Bỏ ảnh</Button>}</div><Input value={productDraft.image === "generated:catalog-cover" ? "" : productDraft.image} onChange={event => setProductDraft(prev => ({ ...prev, image: event.target.value.trim() || "generated:catalog-cover" }))} placeholder="Dán URL ảnh đại diện / cover" aria-label="URL ảnh đại diện sản phẩm" className="mt-3 bg-white" />{productDraft.image && productDraft.image !== "generated:catalog-cover" && <p className="mt-2 text-[11px] font-bold text-emerald-700">Đã chọn ảnh đại diện mới. Bấm “Lưu thay đổi & cập nhật link tải” để áp dụng.</p>}</div>
                <div className="grid grid-cols-1 gap-3"><Button type="button" variant="outline" onClick={() => selectFile("file")} disabled={uploadMedia.isPending}><CloudUpload className="mr-2 h-4 w-4" />{productDraft.fileUrl ? "Đổi file" : "Tải file"}</Button></div>
                <div className="space-y-2 rounded-xl border border-dashed border-blue-200 bg-blue-50/50 p-3"><div><p className="text-xs font-black uppercase tracking-wide text-blue-800">Liên kết sản phẩm</p><p className="mt-1 text-[11px] leading-relaxed text-slate-600">URL tải xuống chỉ hiện sau thanh toán; URL YouTube sẽ được nhúng thành video giới thiệu trên trang sản phẩm.</p></div><Textarea value={productDraft.gallery} onChange={event => setProductDraft(prev => ({ ...prev, gallery: event.target.value }))} placeholder="Gallery ảnh: mỗi URL một dòng (tối đa 20 ảnh bổ sung). Sau khi chọn ảnh, hãy bấm Lưu thay đổi." />{galleryImageUrls.length > 0 && <div className="rounded-lg border border-sky-100 bg-white p-2"><div className="flex items-center justify-between gap-2"><p className="text-[10px] font-black uppercase tracking-wide text-sky-800">Chọn ảnh trong gallery/SKU làm ảnh đại diện</p><span className="text-[10px] font-bold text-slate-400">{galleryImageUrls.length}/20 ảnh</span></div><div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-5">{galleryImageUrls.map((url, index) => { const isCover = productDraft.image === url; return <button key={`${url}-${index}`} type="button" title={isCover ? "Ảnh đại diện hiện tại" : "Dùng ảnh này làm ảnh đại diện"} aria-label={`${isCover ? "Ảnh đại diện hiện tại" : "Chọn làm ảnh đại diện"} ${index + 1}`} onClick={() => setProductDraft(prev => selectRepresentativeImage(prev, url))} className={`relative aspect-square overflow-hidden rounded-lg border-2 bg-slate-50 transition hover:border-sky-500 ${isCover ? "border-sky-600 ring-2 ring-sky-200" : "border-slate-200"}`}><img src={url} alt={`Ảnh gallery ${index + 1}`} className="h-full w-full object-contain" />{isCover && <span className="absolute inset-x-0 bottom-0 bg-sky-700/90 px-1 py-0.5 text-[9px] font-black text-white">Ảnh đại diện</span>}</button>; })}</div></div>}<Input value={productDraft.fileUrl} onChange={event => setProductDraft(prev => ({ ...prev, fileUrl: event.target.value }))} placeholder="Dán hoặc thay URL tệp tải xuống tại đây" aria-label="Liên kết tải xuống của sản phẩm" /><Input value={productDraft.videoUrl} onChange={event => setProductDraft(prev => ({ ...prev, videoUrl: event.target.value }))} placeholder="https://youtube.com/watch?v=... hoặc /shorts/..." aria-label="Liên kết video YouTube giới thiệu sản phẩm" /></div>
                <div className="grid gap-3 rounded-xl bg-slate-50 p-3 text-xs sm:grid-cols-3"><label className="flex items-center gap-2 text-slate-700"><input type="checkbox" checked={productDraft.featured} onChange={event => setProductDraft(prev => ({ ...prev, featured: event.target.checked }))} />Nổi bật</label><label className="flex items-center gap-2 text-slate-700"><input type="checkbox" checked={productDraft.isActive} onChange={event => setProductDraft(prev => ({ ...prev, isActive: event.target.checked }))} />Hiển thị công khai</label><label className="flex items-center gap-2 font-black text-rose-700"><input type="checkbox" checked={productDraft.orderOnly} onChange={event => setProductDraft(prev => ({ ...prev, orderOnly: event.target.checked }))} />Chỉ nhận Order</label></div>
                <Button type="submit" className="w-full bg-sky-500 font-black text-slate-950 hover:bg-sky-400" disabled={createProduct.isPending || updateProduct.isPending}><Check className="mr-2 h-4 w-4" />{createProduct.isPending||updateProduct.isPending?"Đang lưu…":!productDraft.isActive?"Lưu nháp · Không công khai":editingProductId?"Lưu và hiển thị sản phẩm":"Đăng sản phẩm"}</Button>
              </form>
              {selectedProduct?.type === "digital" && <GumroadEditor key={selectedProduct.id} product={selectedProduct}/>}
              {selectedProduct?.type === "physical" && <form onSubmit={handleVariantSubmit} className="space-y-3 rounded-2xl border border-blue-200 bg-blue-50/40 p-5 shadow-sm"><div className="flex items-center justify-between gap-3"><div><h3 className="font-display text-xl font-black uppercase text-slate-900">{editingVariantId ? "Sửa SKU đã chọn" : "Thêm SKU"}</h3><p className="mt-1 text-xs text-slate-600">Ảnh, SKU, giá và tồn kho của từng phiên bản.</p></div><Button type="button" size="sm" variant="outline" onClick={() => { setEditingVariantId(null); setVariantDraft(emptyVariant); }}>SKU mới</Button>{editingVariantId && selectedVariantProductId && <Button type="button" size="sm" variant="outline" className="border-rose-200 text-rose-700 hover:bg-rose-50" onClick={() => { const variant = variants.find(item => item.id === editingVariantId); if (variant) confirmDeleteVariant(variant); }} disabled={deleteVariant.isPending}><Trash2 className="mr-1 h-3.5 w-3.5" />Xóa SKU</Button>}</div><label className="block text-sm font-semibold">SKU biến thể<Input maxLength={128} value={variantDraft.sku} onChange={event => setVariantDraft(prev => ({ ...prev, sku: event.target.value }))} placeholder={editingVariantId ? "Để trống để giữ mã cũ" : "Tự cấp khi lưu"} /></label>{shirtFields || <><div className="grid grid-cols-2 gap-3"><Input value={variantDraft.color} onChange={event => setVariantDraft(prev => ({ ...prev, color: event.target.value }))} placeholder="Màu sắc" /><Input value={variantDraft.size} onChange={event => setVariantDraft(prev => ({ ...prev, size: event.target.value }))} placeholder="Size" /></div><Textarea value={variantDraft.attributes} onChange={event => setVariantDraft(prev => ({ ...prev, attributes: event.target.value }))} placeholder="Kiểu, chất liệu… mỗi dòng một mục" /></>}<Input value={variantDraft.image} onChange={event => setVariantDraft(prev => ({ ...prev, image: event.target.value }))} placeholder="URL ảnh SKU" /><div className="grid grid-cols-4 gap-3"><Input type="number" value={variantDraft.priceAdjustment} onChange={event => setVariantDraft(prev => ({ ...prev, priceAdjustment: event.target.value }))} placeholder="Chênh giá" /><Input type="number" min="0" value={variantDraft.stock} onChange={event => setVariantDraft(prev => ({ ...prev, stock: event.target.value }))} placeholder="Tồn kho" /><Input type="number" min="0" value={variantDraft.weightGrams ?? ""} onChange={event => setVariantDraft(prev => ({ ...prev, weightGrams: event.target.value }))} placeholder="Khối lượng g" /></div><label className="flex items-center gap-2 text-xs font-semibold text-slate-700"><input type="checkbox" checked={variantDraft.isActive} onChange={event => setVariantDraft(prev => ({ ...prev, isActive: event.target.checked }))} />Đang bán</label><Button type="submit" disabled={createVariant.isPending || updateVariant.isPending} className="w-full bg-blue-600 font-black text-white hover:bg-blue-700"><Check className="mr-2 h-4 w-4" />{editingVariantId ? "Lưu SKU" : "Tạo SKU"}</Button></form>}</div>
            </div>
            <section className="overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-sm"><div className="flex flex-col gap-3 border-b border-blue-100 bg-blue-50/60 p-5 lg:flex-row lg:items-center lg:justify-between"><div><p className="text-[10px] font-black uppercase tracking-[0.16em] text-blue-700">Kho trong Catalog</p><h2 className="font-display text-2xl font-black uppercase text-slate-900">Tồn kho & SKU</h2><p className="mt-1 text-xs text-slate-600">Chọn các sản phẩm hoặc biến thể cần sửa, nhập số lượng mới rồi lưu một lần.</p></div><div className="flex flex-col gap-2 sm:flex-row"><Input value={inventorySearch} onChange={event => setInventorySearch(event.target.value)} className="sm:w-60" placeholder="Tìm sản phẩm, SKU..." /><Input value={inventoryReason} onChange={event => setInventoryReason(event.target.value)} className="sm:w-48" placeholder="Lý do điều chỉnh" /><Button disabled={!selectedInventoryChanges.length || bulkSetInventory.isPending} onClick={() => bulkSetInventory.mutate({ changes: selectedInventoryChanges, reason: inventoryReason })} className="bg-blue-600 text-white hover:bg-blue-700"><Archive className="mr-2 h-4 w-4" />Lưu {selectedInventoryChanges.length || ""} dòng</Button></div></div><div className="overflow-x-auto"><div className="min-w-[780px]"><div className="grid grid-cols-[2.5rem_minmax(16rem,1fr)_minmax(8rem,0.7fr)_7rem_6rem_7rem] gap-3 border-b border-slate-100 bg-slate-50 px-4 py-3 text-[10px] font-black uppercase tracking-wide text-slate-500"><span></span><span>Sản phẩm / lựa chọn</span><span>SKU</span><span>Tồn</span><span>Đã giữ</span><span>Số lượng mới</span></div>{inventoryRows.map(row => { const key = `${row.target}:${row.id}`; return <div key={key} className="grid grid-cols-[2.5rem_minmax(16rem,1fr)_minmax(8rem,0.7fr)_7rem_6rem_7rem] items-center gap-3 border-b border-slate-100 px-4 py-3 last:border-0"><input type="checkbox" checked={selectedInventoryRows.includes(key)} onChange={event => setSelectedInventoryRows(current => event.target.checked ? [...current, key] : current.filter(item => item !== key))} /><div><p className="text-sm font-bold text-slate-900">{row.productName}</p><p className="text-xs text-slate-500">{row.variantLabel}</p></div><span className="font-mono text-xs text-slate-600">{row.sku || "—"}</span><span className={row.stock <= 5 ? "font-black text-rose-600" : "font-black text-slate-900"}>{row.stock}</span><span className="text-sm text-sky-700">{row.reserved}</span><Input type="number" min="0" value={inventoryDraftStocks[key] ?? String(row.stock)} onChange={event => setInventoryDraftStocks(current => ({ ...current, [key]: event.target.value }))} className="h-9" /></div>})}{inventoryRows.length === 0 && <p className="p-8 text-center text-sm text-slate-500">Chưa có hàng vật lý hoặc biến thể để quản lý tồn kho.</p>}</div></div></section>
            <section className="overflow-hidden rounded-2xl border border-sky-200 bg-white shadow-sm"><div className="flex flex-col gap-3 border-b border-sky-100 bg-sky-50/70 p-5 lg:flex-row lg:items-center lg:justify-between"><div><p className="text-[10px] font-black uppercase tracking-[0.16em] text-sky-700">Tồn kho đa sản phẩm</p><h2 className="font-display text-2xl font-black uppercase text-slate-900">Chỉnh hàng loạt</h2><p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-600">Chọn SKU trong nhiều sản phẩm từ danh sách Catalog, nhập số tồn mới ở từng dòng rồi lưu một lần. Mỗi lần lưu đều tạo nhật ký kho.</p></div><div className="flex flex-wrap gap-2"><Button type="button" size="sm" variant="outline" className="border-sky-200 text-sky-800" onClick={() => setSelectedInventoryRows(current => current.length === visibleCatalogInventoryRowKeys.length ? [] : visibleCatalogInventoryRowKeys)}>{selectedInventoryRows.length === visibleCatalogInventoryRowKeys.length && visibleCatalogInventoryRowKeys.length ? "Bỏ chọn trong bộ lọc" : `Chọn ${visibleCatalogInventoryRowKeys.length} SKU đang lọc`}</Button><Button type="button" size="sm" className="bg-sky-600 font-black text-white hover:bg-sky-700" disabled={!selectedInventoryChangedCount || bulkSetInventory.isPending} onClick={() => bulkSetInventory.mutate({ changes: selectedInventoryChanges, reason: inventoryReason.trim().length >= 3 ? inventoryReason : "Cập nhật hàng loạt từ Catalog" })}><Archive className="mr-1.5 h-4 w-4" />{bulkSetInventory.isPending ? "Đang lưu…" : `Lưu ${selectedInventoryChangedCount} dòng đã đổi`}</Button></div></div><div className="grid gap-3 p-4 md:grid-cols-[minmax(0,1fr)_18rem]"><label className="text-[10px] font-black uppercase tracking-wide text-slate-600">Lý do ghi lịch sử<Input value={inventoryReason} onChange={event => setInventoryReason(event.target.value)} placeholder="Ví dụ: Nhập hàng đợt tháng 8" className="mt-1 bg-white text-sm normal-case tracking-normal" /></label><div className="rounded-xl border border-sky-100 bg-sky-50 p-3"><p className="text-[10px] font-black uppercase text-sky-800">Đang chọn</p><p className="mt-1 text-sm font-black text-slate-900">{selectedInventoryRows.length} SKU · {selectedInventoryChangedCount} dòng đã thay đổi</p><p className="mt-1 text-[10px] leading-relaxed text-slate-600">Chỉ các dòng có số tồn thay đổi mới được lưu.</p></div></div></section>
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="flex flex-col gap-3 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between"><div><p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">Nhật ký kho</p><h2 className="font-display text-2xl font-black uppercase text-slate-900">Lịch sử thay đổi tồn</h2><p className="mt-1 text-xs leading-relaxed text-slate-500">Xem số tồn trước/sau, lý do và thời điểm điều chỉnh theo từng sản phẩm hoặc toàn bộ kho.</p></div><label className="text-[10px] font-black uppercase tracking-wide text-slate-500">Lọc sản phẩm<select value={inventoryHistoryProductId} onChange={event => setInventoryHistoryProductId(Number(event.target.value))} className="mt-1 flex h-10 min-w-64 rounded-md border border-slate-200 bg-white px-3 text-xs font-bold normal-case tracking-normal text-slate-700"><option value={0}>Tất cả sản phẩm</option>{products.filter(product => product.type === "physical").map(product => <option key={product.id} value={product.id}>{product.name}</option>)}</select></label></div><div className="overflow-x-auto"><div className="min-w-[720px]"><div className="grid grid-cols-[10rem_minmax(14rem,1fr)_minmax(10rem,0.8fr)_7rem_7rem_minmax(12rem,1fr)] gap-3 border-b border-slate-100 bg-slate-50 px-4 py-3 text-[10px] font-black uppercase tracking-wide text-slate-500"><span>Thời điểm</span><span>Sản phẩm / SKU</span><span>Lý do</span><span>Trước</span><span>Sau</span><span>Biến động</span></div>{inventoryMovementRows.map(movement => <div key={movement.id} className="grid grid-cols-[10rem_minmax(14rem,1fr)_minmax(10rem,0.8fr)_7rem_7rem_minmax(12rem,1fr)] items-center gap-3 border-b border-slate-100 px-4 py-3 text-xs last:border-0"><span className="text-slate-500">{new Date(movement.createdAt).toLocaleString("vi-VN")}</span><div className="min-w-0"><p className="truncate font-black text-slate-900">{movement.productName}</p><p className="truncate font-mono text-[10px] text-slate-500">{movement.variantLabel} · {movement.sku || "—"}</p></div><span className="truncate text-slate-600" title={movement.reason}>{movement.reason}</span><span className="font-black text-slate-700">{movement.quantityBefore}</span><span className="font-black text-slate-900">{movement.quantityAfter}</span><span className={`font-black ${movement.delta > 0 ? "text-emerald-700" : movement.delta < 0 ? "text-rose-700" : "text-slate-500"}`}>{movement.delta > 0 ? "+" : ""}{movement.delta}</span></div>)}{inventoryMovementRows.length === 0 && <p className="p-8 text-center text-sm text-slate-500">Chưa có lịch sử thay đổi tồn kho cho bộ lọc này.</p>}</div></div></section>
          </TabsContent>

          <TabsContent value="variants" className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_25rem]">
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 p-5">
                <h2 className="font-display text-2xl font-black uppercase text-slate-900">Biến thể hàng vật lý</h2>
                <p className="mt-1 text-xs text-slate-500">Chọn sản phẩm để quản lý kích thước, màu sắc, mã SKU và tồn kho từng phiên bản.</p>
              </div>
              <div className="space-y-4 p-5">
                <select className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm" value={selectedVariantProductId || 0} onChange={event => { setSelectedVariantProductId(Number(event.target.value) || null); setEditingVariantId(null); setVariantDraft(emptyVariant); }}>
                  <option value={0}>Chọn sản phẩm vật lý</option>
                  {products.filter(product => product.type === "physical").map(product => <option key={product.id} value={product.id}>{product.name}</option>)}
                </select>
                {!selectedVariantProductId ? <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">Hãy tạo hoặc chọn một sản phẩm thuộc danh mục hàng vật lý trước.</div> : <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">{variants.map(variant => <div key={variant.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-bold text-slate-900">{[variant.size && `Size: ${variant.size}`, variant.color && `Màu: ${variant.color}`, ...(variant.attributes || "").split(/\n|;/).map(item => item.trim()).filter(Boolean)].filter(Boolean).join(" · ") || "Biến thể chưa đặt tên"}</p><p className="mt-1 text-xs text-slate-500">SKU: {variant.sku || "—"} · Tồn: {variant.stock} · Điều chỉnh: {formatCurrency(variant.priceAdjustment)}</p></div><div className="flex items-center gap-2"><Badge className={variant.isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}>{variant.isActive ? "Đang bán" : "Đang ẩn"}</Badge><Button size="sm" variant="outline" onClick={() => { setEditingVariantId(variant.id); setVariantDraft({ size: variant.size || "", color: variant.color || "", attributes: variant.attributes || "", sku: variant.sku || "", image: variant.image || "", priceAdjustment: variant.priceAdjustment, costPrice: variant.costPrice, stock: String(variant.stock), isActive: variant.isActive }); }}><Pencil className="h-3.5 w-3.5" /></Button></div></div>)}{variants.length === 0 && <div className="p-8 text-center text-sm text-slate-500">Chưa có biến thể. Thêm size, màu hoặc kiểu đầu tiên ở biểu mẫu bên phải.</div>}</div>}
              </div>
            </section>
            <form onSubmit={handleVariantSubmit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between"><div><h2 className="font-display text-2xl font-black uppercase text-slate-900">{editingVariantId ? "Sửa biến thể" : "Thêm biến thể"}</h2><p className="mt-1 text-xs text-slate-500">Mỗi biến thể có tồn kho riêng.</p></div>{editingVariantId && <Button type="button" size="sm" variant="ghost" onClick={() => { setEditingVariantId(null); setVariantDraft(emptyVariant); }}>Tạo mới</Button>}</div>
              <div className="space-y-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4"><div><p className="text-xs font-black uppercase tracking-wide text-blue-900">Tạo tổ hợp nhanh</p>{shirtDraft ? <>
                <p className="my-2 text-xs">Mỗi dòng là một nhóm. Bỏ dòng Mẫu nếu áo chỉ có một mẫu. Kiểm tra giá và tồn kho từng SKU trước khi bán.</p>
                <button type="button" className="mr-3 text-sm underline disabled:opacity-50" disabled={!!optionGroupsDraft.trim() || !variantSizes.length}
                  onClick={()=>setOptionGroupsDraft(sizePreset)}>Áo một mẫu</button>
                <button type="button" className="text-sm underline disabled:opacity-50" disabled={!!optionGroupsDraft.trim() || !variantSizes.length}
                  onClick={()=>setOptionGroupsDraft("Mẫu: 01, 02\n"+sizePreset)}>Áo nhiều mẫu</button>
              </> : <p className="mt-1 text-[11px] leading-relaxed text-blue-800">Mỗi dòng là một nhóm. Ví dụ: <strong>Màu sắc: Đỏ, Xanh</strong> hoặc <strong>Kiểu: Sân nhà, Sân khách</strong>. Lưu nhóm trước, rồi hệ thống sẽ tạo mọi tổ hợp cùng SKU và tồn kho mặc định.</p>}</div><Textarea value={optionGroupsDraft} onChange={event => setOptionGroupsDraft(event.target.value)} placeholder={shirtDraft ? "Mẫu: 01, 02\n"+sizePreset : "Màu sắc: Đỏ, Xanh\nKiểu: Sân nhà, Sân khách\nKích thước: M, L"} disabled={!selectedVariantProductId} /><div className="grid grid-cols-3 gap-2"><Input value={combinationDefaults.skuPrefix} onChange={event => setCombinationDefaults(current => ({ ...current, skuPrefix: event.target.value }))} placeholder={selectedProduct?.sku || "Mã SKU sản phẩm"} disabled={!selectedVariantProductId} /><Input type="number" min="0" value={combinationDefaults.stock} onChange={event => setCombinationDefaults(current => ({ ...current, stock: event.target.value }))} placeholder="Tồn mỗi SKU" disabled={!selectedVariantProductId} /><Input type="number" value={combinationDefaults.priceAdjustment} onChange={event => setCombinationDefaults(current => ({ ...current, priceAdjustment: event.target.value }))} placeholder="Chênh giá" disabled={!selectedVariantProductId} /></div><div className="grid grid-cols-2 gap-2"><Button type="button" variant="outline" disabled={!selectedVariantProductId || saveProductOptionGroups.isPending} onClick={() => { const groups = optionGroupsDraft.split("\n").map(line => { const [name, ...values] = line.split(":"); return { name: name.trim(), values: values.join(":").split(",").map(value => value.trim()).filter(Boolean) }; }).filter(group => group.name && group.values.length); if (!groups.length) return toast.error("Hãy nhập ít nhất một nhóm, ví dụ: Màu sắc: Đỏ, Xanh"); saveProductOptionGroups.mutate({ productId: selectedVariantProductId!, groups }); }}>Lưu nhóm lựa chọn</Button><Button type="button" disabled={!selectedVariantProductId || generateProductVariantCombinations.isPending} onClick={() => generateProductVariantCombinations.mutate({ productId: selectedVariantProductId!, skuPrefix: combinationDefaults.skuPrefix || undefined, stock: Number(combinationDefaults.stock || 0), priceAdjustment: Number(combinationDefaults.priceAdjustment || 0) })} className="bg-blue-600 text-white hover:bg-blue-700">Tạo tổ hợp biến thể</Button></div></div>
              {shirtFields || <>
              <Input value={variantDraft.size} onChange={event => setVariantDraft(prev => ({ ...prev, size: event.target.value }))} placeholder="Kích thước, ví dụ: L" disabled={!selectedVariantProductId} />
              <Input value={variantDraft.color} onChange={event => setVariantDraft(prev => ({ ...prev, color: event.target.value }))} placeholder="Màu sắc, ví dụ: Đỏ" disabled={!selectedVariantProductId} />
              <Textarea value={variantDraft.attributes} onChange={event => setVariantDraft(prev => ({ ...prev, attributes: event.target.value }))} placeholder={"Lựa chọn bổ sung, mỗi dòng một mục\nVí dụ: Kiểu: Sân khách\nChất liệu: Thun lạnh"} disabled={!selectedVariantProductId} />
              </>}
              <label className="block text-sm font-semibold">SKU biến thể<Input maxLength={128} value={variantDraft.sku} onChange={event => setVariantDraft(prev => ({ ...prev, sku: event.target.value }))} placeholder={editingVariantId ? "Để trống để giữ mã cũ" : "Tự cấp khi lưu"} disabled={!selectedVariantProductId} /></label>
              <Input value={variantDraft.image} onChange={event => setVariantDraft(prev => ({ ...prev, image: event.target.value }))} placeholder="URL ảnh riêng của biến thể (tùy chọn)" disabled={!selectedVariantProductId} />
              <div className="grid grid-cols-3 gap-3"><Input type="number" value={variantDraft.priceAdjustment} onChange={event => setVariantDraft(prev => ({ ...prev, priceAdjustment: event.target.value }))} placeholder="Chênh giá" disabled={!selectedVariantProductId} /><Input type="number" min="0" value={variantDraft.costPrice} onChange={event => setVariantDraft(prev => ({ ...prev, costPrice: event.target.value }))} placeholder="Giá vốn" disabled={!selectedVariantProductId} /><Input type="number" min="0" value={variantDraft.stock} onChange={event => setVariantDraft(prev => ({ ...prev, stock: event.target.value }))} placeholder="Tồn kho" disabled={!selectedVariantProductId} /><Input type="number" min="0" value={variantDraft.weightGrams ?? ""} onChange={event => setVariantDraft(prev => ({ ...prev, weightGrams: event.target.value }))} placeholder="Khối lượng g" disabled={!selectedVariantProductId} /></div>
              <label className="flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-700"><input type="checkbox" checked={variantDraft.isActive} onChange={event => setVariantDraft(prev => ({ ...prev, isActive: event.target.checked }))} disabled={!selectedVariantProductId} />Đang bán</label>
              <Button type="submit" disabled={!selectedVariantProductId || createVariant.isPending || updateVariant.isPending} className="w-full bg-blue-600 font-black text-white hover:bg-blue-500"><Check className="mr-2 h-4 w-4" />{editingVariantId ? "Lưu biến thể" : "Thêm biến thể"}</Button>
            </form>
          </TabsContent>

          <TabsContent value="categories" className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_25rem]">
            <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="space-y-3 border-b border-slate-100 p-5">
                <h2 className="font-display text-2xl font-black uppercase text-slate-900">Danh mục hiện có · {categoryRows.length}/{categories.length}</h2>
                <div className="flex flex-wrap gap-2">
                  <Input type="search" aria-label="Tìm danh mục" value={categoryText} className="min-w-32 flex-1" onChange={e=>setCategoryText(e.target.value)} placeholder="Tìm theo tên hoặc đường dẫn"/>
                  <select className="rounded-md border bg-white px-2 py-2 text-sm" aria-label="Lọc danh mục" value={categoryType} onChange={e=>setCategoryType(e.target.value)}>
                    <option value="any">Tất cả danh mục</option><option value="physical">Vật lý</option><option value="digital">Digital</option><option value="all">Dùng chung</option><option value="hidden">Đang ẩn</option>
                  </select>
                </div>
              </div>
              {!categoryRows.length && <p className="p-5 text-sm">Không tìm thấy danh mục phù hợp.</p>}
              <div className="divide-y divide-slate-100">{categoryRows.map(c=>{
                const Icon=getCategoryIcon(c.iconKey);
                return <div key={c.id} className={"flex flex-wrap items-center justify-between gap-3 p-4 "+(c.id===editingCategoryId?"bg-sky-50":"")}>
                  <div className="flex min-w-0 flex-1 basis-48 items-center gap-3">
                    <Icon className="h-5 w-5 shrink-0 text-sky-700"/>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900">{c.name}</p>
                      {c.nameEn && <p className="text-xs text-sky-700">{c.nameEn}</p>}
                      <p className="mt-1 text-xs text-slate-600">{c.type==="physical"?"Vật lý":c.type==="digital"?"Digital":"Dùng chung"} · {productsQuery.isSuccess?(categoryCount.get(c.id)??0)+" sản phẩm":"…"} · {c.isActive===false?"Đang ẩn":"Đang hiện"}</p>
                      <p className="truncate text-xs text-slate-500">{c.slug}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button type="button" size="sm" variant="outline" onClick={()=>openCategory(c,true)}>Nhân bản</Button>
                    <Button type="button" size="sm" variant="outline" onClick={()=>openCategory(c)}><Pencil className="h-3.5 w-3.5"/> Sửa</Button>
                  </div>
                </div>;
              })}</div>
            </section>
            <form id="new-category" onSubmit={handleCategorySubmit} className="order-first scroll-mt-24 space-y-4 xl:order-last rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><h2 className="font-display text-2xl font-black uppercase text-slate-900">{editingCategoryId ? "Sửa danh mục" : "Tạo danh mục mới"}</h2>{editingCategoryId && <Button type="button" size="sm" variant="ghost" onClick={() => { setEditingCategoryId(null); setCategoryDraft(emptyCategory); }}>Tạo mới</Button>}</div><div className="grid gap-3 sm:grid-cols-2"><label className="text-xs font-black uppercase tracking-wide text-slate-700">Tên VIE<Input value={categoryDraft.name} onChange={event => setCategoryDraft(prev => ({ ...prev, name: event.target.value, slug: !editingCategoryId && (!prev.slug || prev.slug===slugify(prev.name)) ? slugify(event.target.value) : prev.slug }))} placeholder="Ví dụ: Áo bóng đá trẻ em" required className="mt-1 normal-case tracking-normal" /></label><label className="text-xs font-black uppercase tracking-wide text-slate-700">Tên EN<Input value={categoryDraft.nameEn} onChange={event => setCategoryDraft(prev => ({ ...prev, nameEn: event.target.value }))} placeholder="Example: Kids football kits" className="mt-1 normal-case tracking-normal" /></label></div><label className="block text-sm font-semibold">Đường dẫn danh mục<Input value={categoryDraft.slug} onChange={event => setCategoryDraft(prev => ({ ...prev, slug: slugify(event.target.value) }))} placeholder="slug-danh-muc" maxLength={128} required /></label>
              {editingCategoryId && <p className="text-xs text-slate-600">Giữ đường dẫn hiện tại nếu chỉ đổi tên hiển thị. Danh mục đang dùng có thể được liên kết từ trang chủ.</p>}
              <label className="block text-sm font-semibold">Mô tả tiếng Việt<Textarea maxLength={2000} value={categoryDraft.description} onChange={event => setCategoryDraft(prev => ({ ...prev, description: event.target.value }))} placeholder="Mô tả ngắn" /></label>
              <label className="block text-sm font-semibold">Mô tả tiếng Anh<Textarea maxLength={2000} value={categoryDraft.descriptionEn} onChange={event=>setCategoryDraft(prev=>({...prev,descriptionEn:event.target.value}))} /></label>
              <select aria-label="Loại danh mục" value={categoryDraft.type} onChange={event => setCategoryDraft(prev => ({ ...prev, type: event.target.value as CategoryDraft["type"] }))} className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"><option value="all">Dùng cho mọi loại</option><option value="physical">Hàng vật lý</option><option value="digital">Tài nguyên số</option></select>
              {!editingCategoryId && categoryDraft.type==="physical" && <label className="block rounded-xl bg-sky-50 p-3 text-sm">
                <input type="checkbox" className="mr-2" checked={apparelCategory} onChange={e=>setApparelCategory(e.target.checked)}/>
                Quần áo dùng bảng size theo hãng
                <small className="mt-1 block text-slate-600">Tự nhận diện hãng từ tên sản phẩm khi nhập áo hoặc nhập Excel.</small>
              </label>}
              <div><p className="mb-2 text-xs font-black uppercase tracking-wide text-slate-700">Chọn icon danh mục</p><div className="grid max-h-60 grid-cols-5 gap-1 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-2">{CATEGORY_ICON_OPTIONS.map(option => <button type="button" key={option.key} onClick={() => setCategoryDraft(prev => ({ ...prev, iconKey: option.key }))} title={option.label} className={`grid aspect-square place-items-center rounded-lg border transition ${categoryDraft.iconKey === option.key ? "border-sky-500 bg-sky-400 text-slate-950 shadow-sm" : "border-transparent bg-white text-slate-600 hover:border-sky-200 hover:text-sky-700"}`}><option.Icon className="h-4 w-4" /><span className="sr-only">{option.label}</span></button>)}</div><p className="mt-2 text-[11px] text-slate-500">Đã chọn: <strong>{CATEGORY_ICON_OPTIONS.find(option => option.key === categoryDraft.iconKey)?.label || "Gói hàng"}</strong> · có 51 icon để dùng cho danh mục hiện tại hoặc danh mục mới.</p></div><label className="flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-700"><input type="checkbox" checked={categoryDraft.isActive} onChange={event => setCategoryDraft(prev => ({ ...prev, isActive: event.target.checked }))} />Hiển thị danh mục công khai</label><Button type="submit" className="w-full bg-sky-500 font-black text-slate-950 hover:bg-sky-400" disabled={saveCategory.isPending||updateCategory.isPending}>
                {editingCategoryId ? "Lưu danh mục" : returnToProduct?"Tạo và chọn cho sản phẩm":"Tạo danh mục"}</Button></form>
          </TabsContent>

          <TabsContent value="media" className="space-y-5"><div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h2 className="font-display text-2xl font-black uppercase text-slate-900">Thư viện tệp</h2><p className="mt-1 text-xs text-slate-500">Ảnh, video, PDF và ZIP đã tải vào kho S3 của website. Mỗi tệp tối đa 20 MB.</p></div><Button onClick={() => selectFile("file")} className="bg-blue-600 font-bold text-white hover:bg-blue-500"><Plus className="mr-2 h-4 w-4" />Tải tệp mới</Button></div></div><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{media.map(asset => <div key={asset.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex items-start justify-between gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700"><FileArchive className="h-5 w-5" /></div><Badge variant="outline" className="max-w-[11rem] truncate text-[10px]">{asset.mimeType}</Badge></div><p className="mt-4 truncate text-sm font-bold text-slate-900">{asset.fileName}</p><p className="mt-1 text-xs text-slate-500">{formatBytes(asset.sizeBytes)}</p><div className="mt-4 flex gap-2"><a href={asset.url} target="_blank" rel="noreferrer" className="inline-flex items-center text-xs font-bold text-blue-700 hover:text-blue-900"><Link2 className="mr-1 h-3.5 w-3.5" />Mở tệp</a><button type="button" onClick={() => setProductDraft(prev => ({ ...prev, fileUrl: asset.url, fileSize: formatBytes(asset.sizeBytes) }))} className="text-xs font-bold text-sky-700 hover:text-sky-900">Dùng làm file tải</button></div></div>)}{media.length === 0 && <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">Chưa có tệp. Hãy tải ảnh hoặc tài nguyên đầu tiên.</div>}</div></TabsContent>

          <TabsContent value="orders" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <PayPalConnection products={products} />
            <div className="border-b border-slate-100 p-5"><div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><h2 className="font-display text-2xl font-black uppercase text-slate-900">Đơn hàng của khách</h2><p className="mt-1 text-xs text-slate-500">Bạn đang xem toàn bộ đơn thực tế của khách hàng. Có thể tìm theo tên, username, email, mã đơn hoặc tên người nhận.</p></div><Badge className="w-fit bg-slate-950 text-sky-300"><ShieldCheck className="mr-1.5 h-3.5 w-3.5" />Owner · {filteredAdminOrders.length}/{orders.length}</Badge></div><div className="mt-4 grid gap-2 lg:grid-cols-[minmax(0,1fr)_14rem_auto]"><label className="relative block"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><Input value={orderSearch} onChange={event => setOrderSearch(event.target.value)} placeholder="Tên khách, username, email, mã đơn…" className="h-10 pl-9" aria-label="Tìm đơn hàng theo tên khách hàng" /></label><select value={orderStatusFilter} onChange={event => setOrderStatusFilter(event.target.value as typeof orderStatusFilter)} className="h-10 rounded-md border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700" aria-label="Lọc đơn hàng theo trạng thái"><option value="all">Tất cả trạng thái</option><option value="pending">Chờ thanh toán</option><option value="processing">Đang xử lý</option><option value="shipping">Đang giao hàng</option><option value="completed">Hoàn tất</option><option value="cancelled">Đã hủy</option></select><Button type="button" variant="outline" className="h-10" onClick={() => { setOrderSearch(""); setOrderStatusFilter("all"); }}>Xóa bộ lọc</Button></div></div>
            <section className="m-5 grid gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(17rem,.8fr)]"><div><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-[10px] font-black uppercase tracking-[0.16em] text-indigo-700">Chọn SKU nhanh</p><p className="mt-1 text-xs text-slate-600">Gõ mã SKU, màu, size hoặc tên sản phẩm; bấm một lần để thêm 1 sản phẩm vào đơn đang soạn.</p></div><Badge className={adminOrderHasInsufficientStock ? "bg-rose-100 text-rose-800" : adminOrderItems.length ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"}>{adminOrderHasInsufficientStock ? "Cần xử lý tồn kho" : adminOrderItems.length ? "Tồn kho hợp lệ" : "Chưa chọn SKU"}</Badge></div><Input value={adminOrderSearch} onChange={event => setAdminOrderSearch(event.target.value)} placeholder="Ví dụ: 10#MESSI, size L, đỏ…" className="mt-3 bg-white" />{adminOrderSuggestions.length > 0 && <div className="mt-2 grid gap-2 sm:grid-cols-2">{adminOrderSuggestions.map(row => { const key = `${row.target}:${row.id}`; const selected = Number(adminOrderQuantities[key] || 0); return <button key={key} type="button" onClick={() => { if (row.stock <= 0) return toast.error("SKU này hiện đã hết tồn kho"); setAdminOrderQuantities(current => ({ ...current, [key]: String(Math.min(row.stock, Number(current[key] || 0) + 1)) })); }} className={`flex items-center gap-3 rounded-xl border bg-white p-3 text-left transition ${row.stock <= 0 ? "cursor-not-allowed border-rose-200 opacity-60" : "border-indigo-100 hover:border-indigo-400 hover:bg-indigo-50"}`} disabled={row.stock <= 0}><div className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">{row.image ? <img src={row.image} alt="" className="h-full w-full object-contain" /> : <Package className="h-4 w-4 text-slate-400" />}</div><span className="min-w-0 flex-1"><span className="block truncate text-xs font-black text-slate-900">{row.productName}</span><span className="block truncate font-mono text-[10px] text-slate-500">{row.sku || row.variantLabel || "SKU mặc định"}</span></span><span className={`text-right text-[10px] font-black ${row.stock <= 0 ? "text-rose-700" : row.stock <= 5 ? "text-sky-800" : "text-emerald-700"}`}>{selected ? `Đã chọn ${selected}` : `Kho ${row.stock}`}</span></button>; })}</div>}{adminOrderSearch.trim() && adminOrderSuggestions.length === 0 && <p className="mt-2 rounded-lg border border-dashed border-slate-300 bg-white px-3 py-2 text-xs text-slate-500">Không có SKU phù hợp. Thử nhập một phần mã, tên, màu hoặc size.</p>}</div><div className={`rounded-xl border p-4 ${adminOrderHasInsufficientStock ? "border-rose-300 bg-rose-50" : "border-slate-200 bg-white"}`}><p className="text-[10px] font-black uppercase tracking-wide text-slate-500">Kiểm tra tồn trước khi lưu</p>{adminOrderHasInsufficientStock ? <div className="mt-2 flex gap-2 text-xs font-bold text-rose-800"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /><p>{adminOrderOverstockItems.length} SKU vượt tồn khả dụng: {adminOrderOverstockItems.map(item => `${item.row.sku || item.row.variantLabel || item.row.productName} (${item.quantity}/${item.row.stock})`).join(", ")}. Giảm số lượng trước khi tạo đơn.</p></div> : <p className="mt-2 text-xs leading-relaxed text-slate-600">{adminOrderItems.length ? `Đang giữ ${adminOrderItems.reduce((sum, item) => sum + item.quantity, 0)} sản phẩm trên ${adminOrderItems.length} SKU. Máy chủ sẽ kiểm tra tồn lần cuối khi tạo đơn.` : "Chưa có SKU nào trong đơn. Gõ mã SKU ở bên trái để thêm nhanh."}</p>}<div className="mt-4 border-t border-slate-200 pt-3"><p className="text-[10px] font-black uppercase tracking-wide text-slate-500">Hóa đơn gần đây</p><div className="mt-2 flex flex-wrap gap-2">{orders.slice(0, 4).map(order => <Button key={order.id} type="button" size="sm" variant="outline" onClick={() => printOrderInvoice(order)} className="border-slate-300 bg-white text-xs text-slate-700 hover:border-indigo-300 hover:bg-indigo-50"><Printer className="mr-1.5 h-3.5 w-3.5" />#{order.orderCode}</Button>)}{orders.length === 0 && <span className="text-xs text-slate-500">Chưa có đơn để in.</span>}</div><p className="mt-2 text-[10px] text-slate-500">Bấm mã đơn để mở hộp thoại in của trình duyệt; chọn “Lưu dưới dạng PDF” khi cần gửi file hóa đơn.</p></div></div></section>
            <section className="m-5 overflow-hidden rounded-2xl border border-sky-200 bg-white shadow-sm"><div className="flex flex-col gap-3 border-b border-sky-100 bg-sky-50/70 p-5 lg:flex-row lg:items-start lg:justify-between"><div><p className="text-[10px] font-black uppercase tracking-[0.16em] text-sky-700">Đơn quản trị · Trừ kho thật</p><h3 className="mt-1 font-display text-2xl font-black uppercase text-slate-900">Tạo đơn hàng mới</h3><p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-600">Chọn SKU còn trong kho, điền người nhận và tạo đơn. Hệ thống kiểm tra tồn lần cuối trong transaction, trừ tồn theo SKU và ghi biến động kho gắn với mã đơn.</p></div><div className="rounded-xl border border-sky-100 bg-white px-3 py-2 text-right"><p className="text-[10px] font-black uppercase text-sky-700">Đơn đang soạn</p><p className="mt-0.5 text-sm font-black text-slate-900">{adminOrderItems.length} SKU · {adminOrderItems.reduce((sum, item) => sum + item.quantity, 0)} sản phẩm</p></div></div><div className="grid gap-5 p-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(20rem,.9fr)]"><div className="space-y-3"><label className="block text-[10px] font-black uppercase tracking-wide text-slate-600">Tìm SKU trong kho<Input value={adminOrderSearch} onChange={event => setAdminOrderSearch(event.target.value)} placeholder="Tên sản phẩm, SKU, màu, size…" className="mt-1 bg-white text-sm normal-case tracking-normal" /></label><div className="max-h-[24rem] divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200 bg-white">{adminOrderInventoryRows.map(row => { const key = `${row.target}:${row.id}`; const quantity = adminOrderQuantities[key] ?? ""; const isInvalid = Number(quantity || 0) > row.stock; return <div key={key} className={`grid grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-3 p-3 ${isInvalid ? "bg-rose-50" : ""}`}><div className="flex h-12 w-12 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">{row.image ? <img src={row.image} alt="" className="h-full w-full object-contain" /> : <Package className="m-auto h-5 w-5 text-slate-300" />}</div><div className="min-w-0"><p className="truncate text-sm font-black text-slate-900">{row.productName}</p><p className="truncate text-[11px] text-slate-500">{row.variantLabel} · <span className="font-mono">{row.sku || "Kho mặc định"}</span></p><p className={`mt-1 text-[10px] font-black ${row.stock <= 0 ? "text-rose-700" : row.stock <= 5 ? "text-sky-800" : "text-emerald-700"}`}>Khả dụng: {row.stock}{row.reserved ? ` · đang giữ ${row.reserved}` : ""}</p></div><div className="flex items-center gap-1"><Button type="button" size="icon" variant="outline" className="h-8 w-8" aria-label={`Giảm số lượng ${row.productName}`} onClick={() => setAdminOrderQuantities(current => ({ ...current, [key]: String(Math.max(0, Number(current[key] || 0) - 1)) }))}>−</Button><Input type="number" min="0" max={row.stock} value={quantity} onChange={event => setAdminOrderQuantities(current => ({ ...current, [key]: event.target.value }))} className={`h-8 w-16 text-center text-xs font-black ${isInvalid ? "border-rose-400 bg-rose-50" : ""}`} aria-label={`Số lượng đơn quản trị ${row.productName}`} /><Button type="button" size="icon" variant="outline" className="h-8 w-8" aria-label={`Tăng số lượng ${row.productName}`} disabled={Number(quantity || 0) >= row.stock} onClick={() => setAdminOrderQuantities(current => ({ ...current, [key]: String(Math.min(row.stock, Number(current[key] || 0) + 1)) }))}>+</Button></div></div>; })}{adminOrderInventoryRows.length === 0 && <p className="p-8 text-center text-sm text-slate-500">Không tìm thấy SKU vật lý phù hợp trong kho.</p>}</div></div><div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"><div><p className="text-[10px] font-black uppercase tracking-wide text-slate-500">Khách & giao hàng</p><p className="mt-1 text-xs text-slate-600">Tạo đơn cho một tài khoản khách đang hoạt động. Giá, phí SPX và tổng tiền được máy chủ tính lại theo sản phẩm thực tế.</p></div><label className="block text-[10px] font-black uppercase tracking-wide text-slate-600">Tài khoản khách<select value={adminOrderCustomerId} onChange={event => { const customerId = Number(event.target.value); setAdminOrderCustomerId(customerId); setAdminOrderAddressId(0); setAdminOrderAddressMode("saved"); setAdminOrderShipping(current => ({ ...current, name: "", phone: "", address: "" })); }} className="mt-1 flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm font-bold normal-case tracking-normal text-slate-700"><option value={0}>Chọn khách hàng</option>{users.filter(account => account.status === "active").map(account => <option key={account.id} value={account.id}>{account.name || account.username || account.email || `Khách #${account.id}`}</option>)}</select></label>{adminOrderCustomerId > 0 && <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-3"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-[10px] font-black uppercase tracking-wide text-indigo-800">Sổ địa chỉ của khách</p><p className="mt-1 text-[11px] text-slate-600">Chọn địa chỉ đã lưu hoặc tạo mới để lưu lại cho lần sau.</p></div><Button type="button" size="sm" variant="outline" className="border-indigo-200 bg-white text-indigo-800" onClick={() => { setAdminOrderAddressMode("new"); setAdminOrderAddressId(0); setAdminOrderShipping({ name: "", phone: "", address: "", note: adminOrderShipping.note }); }}>+ Tạo địa chỉ mới</Button></div>{customerAddresses.length > 0 && <select value={adminOrderAddressMode === "new" ? "new" : String(selectedCustomerAddress?.id || "")} onChange={event => { if (event.target.value === "new") { setAdminOrderAddressMode("new"); setAdminOrderAddressId(0); return; } const address = customerAddresses.find(item => item.id === Number(event.target.value)); if (address) { setAdminOrderAddressMode("saved"); setAdminOrderAddressId(address.id); setAdminOrderShipping(current => ({ ...current, name: address.recipientName, phone: address.phone, address: address.address })); } }} className="mt-3 flex h-10 w-full rounded-md border border-indigo-200 bg-white px-3 text-xs font-bold text-slate-700"><option value={selectedCustomerAddress?.id || ""}>Địa chỉ mặc định / đã lưu</option>{customerAddresses.map(address => <option key={address.id} value={address.id}>{address.isDefault ? "Mặc định · " : ""}{address.recipientName} · {address.phone} · {address.address}</option>)}<option value="new">+ Tạo địa chỉ mới</option></select>}{customerAddresses.length === 0 && <p className="mt-3 rounded-lg border border-dashed border-indigo-200 bg-white px-3 py-2 text-[11px] text-slate-500">Khách chưa có địa chỉ đã lưu. Hãy tạo địa chỉ đầu tiên.</p>}</div>}{adminOrderAddressMode === "new" && adminOrderCustomerId > 0 && <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3"><p className="text-[10px] font-black uppercase tracking-wide text-emerald-800">Địa chỉ mới</p><p className="mt-1 text-[11px] text-slate-600">Sau khi lưu, địa chỉ sẽ thuộc về đúng tài khoản khách đang chọn.</p><div className="mt-3 grid gap-2 sm:grid-cols-2"><Input value={adminOrderShipping.name} onChange={event => setAdminOrderShipping(current => ({ ...current, name: event.target.value }))} placeholder="Họ tên người nhận" /><Input value={adminOrderShipping.phone} onChange={event => setAdminOrderShipping(current => ({ ...current, phone: event.target.value }))} placeholder="Số điện thoại" /></div><div className="mt-2 flex flex-wrap gap-1.5"><span className="self-center text-[10px] font-bold text-slate-500">Gợi ý tỉnh/thành:</span>{["Hà Nội", "TP. Hồ Chí Minh", "Đà Nẵng", "Hải Phòng", "Cần Thơ"].map(location => <button key={location} type="button" className="rounded-full border border-emerald-200 bg-white px-2 py-1 text-[10px] font-bold text-emerald-800 hover:bg-emerald-50" onClick={() => setAdminOrderShipping(current => ({ ...current, address: current.address.includes(location) ? current.address : `${current.address}${current.address.trim() ? ", " : ""}${location}` }))}>{location}</button>)}</div><Textarea value={adminOrderShipping.address} onChange={event => setAdminOrderShipping(current => ({ ...current, address: event.target.value }))} className="mt-2 min-h-20 bg-white text-sm normal-case tracking-normal" placeholder="Số nhà, đường, phường/xã, tỉnh/thành phố" /><Button type="button" size="sm" className="mt-2 bg-emerald-700 font-black text-white hover:bg-emerald-800" disabled={createCustomerShippingAddress.isPending || adminOrderShipping.name.trim().length < 2 || adminOrderShipping.phone.trim().length < 8 || adminOrderShipping.address.trim().length < 5} onClick={() => createCustomerShippingAddress.mutate({ customerId: adminOrderCustomerId, data: { recipientName: adminOrderShipping.name.trim(), phone: adminOrderShipping.phone.trim(), address: adminOrderShipping.address.trim() } })}>{createCustomerShippingAddress.isPending ? "Đang lưu địa chỉ…" : "Lưu vào sổ địa chỉ"}</Button></div>}{adminOrderAddressMode === "saved" && selectedCustomerAddress && <div className="mt-2 rounded-lg border border-indigo-100 bg-white px-3 py-2 text-[11px] text-slate-600">Đang dùng: <strong>{selectedCustomerAddress.recipientName}</strong> · {selectedCustomerAddress.phone} · {selectedCustomerAddress.address}</div>}{adminOrderCustomerId > 0 && <CustomerAddressBook customerId={adminOrderCustomerId} selectedAddressId={adminOrderAddressId} onSelect={address => { setAdminOrderAddressMode("saved"); setAdminOrderAddressId(address.id); setAdminOrderShipping(current => ({ ...current, name: address.recipientName, phone: address.phone, address: address.address })); }} />}<div className="grid gap-3 sm:grid-cols-2"><label className="text-[10px] font-black uppercase tracking-wide text-slate-600">Người nhận<Input value={adminOrderShipping.name} onChange={event => setAdminOrderShipping(current => ({ ...current, name: event.target.value }))} className="mt-1 bg-white normal-case tracking-normal" placeholder="Họ tên" /></label><label className="text-[10px] font-black uppercase tracking-wide text-slate-600">Số điện thoại<Input value={adminOrderShipping.phone} onChange={event => setAdminOrderShipping(current => ({ ...current, phone: event.target.value }))} className="mt-1 bg-white normal-case tracking-normal" placeholder="Số điện thoại" /></label></div><label className="block text-[10px] font-black uppercase tracking-wide text-slate-600">Địa chỉ giao hàng<Textarea value={adminOrderShipping.address} onChange={event => setAdminOrderShipping(current => ({ ...current, address: event.target.value }))} className="mt-1 min-h-20 bg-white text-sm normal-case tracking-normal" placeholder="Số nhà, đường, phường/xã, tỉnh/thành phố" /></label><label className="block text-[10px] font-black uppercase tracking-wide text-slate-600">Ghi chú đơn<Textarea value={adminOrderShipping.note} onChange={event => setAdminOrderShipping(current => ({ ...current, note: event.target.value }))} className="mt-1 min-h-16 bg-white text-sm normal-case tracking-normal" placeholder="Tùy chọn" /></label>{adminOrderHasInsufficientStock && <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-800">Có SKU vượt tồn khả dụng. Hãy giảm số lượng trước khi tạo đơn.</p>}<Button type="button" className="w-full bg-sky-700 font-black text-white hover:bg-sky-800" disabled={!adminOrderCustomerId || !adminOrderItems.length || adminOrderHasInsufficientStock || adminOrderShipping.name.trim().length < 2 || adminOrderShipping.phone.trim().length < 8 || adminOrderShipping.address.trim().length < 5 || createAdminOrder.isPending} onClick={() => createAdminOrder.mutate({ customerId: adminOrderCustomerId, items: adminOrderItems.map(item => ({ productId: item.productId, variantId: item.variantId, quantity: item.quantity })), shipping: { ...adminOrderShipping, note: adminOrderShipping.note.trim() || undefined } })}><Archive className="mr-2 h-4 w-4" />{createAdminOrder.isPending ? "Đang tạo đơn và trừ kho…" : "Tạo đơn & trừ tồn kho"}</Button><p className="text-center text-[10px] leading-relaxed text-slate-500">Đơn mới được tạo ở trạng thái chờ thanh toán; tồn kho được giữ/trừ ngay như checkout để tránh bán vượt kho.</p></div></div></section>
            {lastCreatedOrderCode && <AdminOrderCreatedPanel orderCode={lastCreatedOrderCode} order={orders.find(order => order.orderCode === lastCreatedOrderCode)} products={products} onPrint={printOrderInvoice} onClose={() => setLastCreatedOrderCode(null)} />}
            <div className="divide-y divide-slate-100">{filteredAdminOrders.map(order => {
              const savedStage = order.trackingStage || "ordered";
              const trackingStage = orderTrackingStageDrafts[order.id] || savedStage;
              const trackingUrl = orderTrackingDrafts[order.id] ?? order.trackingUrl ?? "";
              const stageIndex = ["ordered", "central_warehouse", "ready_hanoi", "tracking"].indexOf(savedStage);
              const steps = [["ordered", "Đã đặt"], ["central_warehouse", "Về kho trung"], ["ready_hanoi", "Sẵn sàng gửi Hà Nội"], ["tracking", "Link theo dõi"]] as const;
              const shippingWeightGrams = Number(order.shippingWeightGrams || 0);
              const physicalShippingSummary = shippingWeightGrams > 0 || order.shippingMethod === "spx"
                ? ` · SPX · ${shippingWeightGrams.toLocaleString("vi-VN")} g · Phí ${formatCurrency(order.shippingFee || 0)}`
                : ` · Phí giao đã chốt ${formatCurrency(order.shippingFee || 0)} (đơn cũ)`;
              const customer = users.find(member => member.id === order.userId);
              return <div key={order.id} className="space-y-4 p-5"><div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><div className="flex flex-wrap items-center gap-2"><p className="text-sm font-bold text-slate-900">#{order.orderCode} · {order.paymentMethod.startsWith("paypal_") ? paypalPrice(order.paymentMethod,order.totalAmount) : formatCurrency(order.totalAmount)}</p><Badge className={order.paymentStatus === "paid" ? "bg-emerald-100 text-emerald-700" : "bg-sky-100 text-sky-800"}>{order.paymentStatus === "paid" ? "Đã thanh toán" : order.status==="cancelled" ? "Đã hủy" : order.paymentMethod.startsWith("paypal_") ? "Chờ PayPal" : order.hasPhysicalItems ? "Chờ tiền về Techcombank" : "Chờ SePay đối soát"}</Badge>{order.hasPreorderItems && <Badge className="bg-rose-100 text-rose-700">Đặt trước{order.preorderEstimatedDays && ` · ${order.preorderEstimatedDays}`}{Number(order.preorderDiscountAmount) > 0 && ` · giảm ${formatCurrency(order.preorderDiscountAmount || 0)}`}</Badge>}</div><p className="mt-1 text-xs text-slate-500">{new Date(order.createdAt).toLocaleString("vi-VN")} · {order.items?.length || 0} sản phẩm{order.hasPhysicalItems ? physicalShippingSummary : ""}</p><p className="mt-1 text-xs font-bold text-indigo-700">Khách: {customer?.name || customer?.username || customer?.email || order.shippingName || `Tài khoản #${order.userId}`}{customer?.email ? ` · ${customer.email}` : ""}</p></div><div className="flex flex-wrap items-center gap-2">{order.hasPhysicalItems && order.paymentStatus === "pending" && <Button size="sm" onClick={() => confirmManualPayment.mutate({ orderId: order.id })} disabled={confirmManualPayment.isPending} className="bg-emerald-600 text-xs font-black text-white hover:bg-emerald-700"><Check className="mr-1 h-3.5 w-3.5" />Xác nhận tiền về</Button>}<select className="h-9 rounded-md border border-slate-200 bg-white px-3 text-xs" value={order.status} onChange={event => updateOrderStatus.mutate({ orderId: order.id, status: event.target.value as "pending" | "processing" | "shipping" | "completed" | "cancelled" })}><option value="pending">Chờ xử lý</option><option value="processing">Đang xử lý</option><option value="shipping">Đang giao hàng</option><option value="completed">Hoàn tất</option><option value="cancelled">Đã hủy</option></select><Button size="sm" variant="outline" className="border-rose-200 text-rose-700 hover:bg-rose-50" onClick={() => { if (window.confirm(`Xóa đơn #${order.orderCode}? Đơn chưa thanh toán sẽ được hoàn tồn kho.`)) deleteOrder.mutate({ orderId: order.id }); }} disabled={deleteOrder.isPending}><Trash2 className="mr-1 h-3.5 w-3.5" />Xóa</Button></div></div>
              {(isInvoice(order.paymentMethod) || isPayPalMe(order.paymentMethod)) && <PayPalInvoiceAdmin order={order} />}
              {order.hasPhysicalItems && <div className="rounded-xl border border-slate-200 bg-slate-50 p-4"><div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"><div className="flex flex-wrap gap-2">{(order.hasPreorderItems ? steps : steps.slice(3)).map(([stage, label], index) => { const orderStepIndex = order.hasPreorderItems ? index : 3; return <Badge key={stage} className={stageIndex >= orderStepIndex ? "bg-blue-100 text-blue-800" : "bg-slate-200 text-slate-500"}>{stageIndex >= orderStepIndex && <Check className="mr-1 h-3 w-3" />}{label}</Badge>; })}</div><p className="text-xs text-slate-500">Khách chỉ thấy mốc chủ cửa hàng đã lưu.</p></div><div className="mt-3 grid gap-2 lg:grid-cols-[12rem_minmax(0,1fr)_auto]"><select className="h-9 rounded-md border border-slate-200 bg-white px-3 text-xs" value={trackingStage} onChange={event => setOrderTrackingStageDrafts(current => ({ ...current, [order.id]: event.target.value as "ordered" | "central_warehouse" | "ready_hanoi" | "tracking" }))}><option value="ordered">Đã đặt</option>{order.hasPreorderItems && <><option value="central_warehouse">Hàng đã về kho trung</option><option value="ready_hanoi">Hàng đã ở Hà Nội</option></>}<option value="tracking">Đã có link theo dõi</option></select><Input value={trackingUrl} onChange={event => setOrderTrackingDrafts(current => ({ ...current, [order.id]: event.target.value }))} placeholder="Dán link theo dõi vận chuyển" /><Button type="button" size="sm" className="bg-blue-600 text-white hover:bg-blue-700" disabled={updateOrderTracking.isPending} onClick={() => updateOrderTracking.mutate({ orderId: order.id, stage: trackingStage, trackingUrl: trackingUrl.trim() || undefined })}>Lưu mốc</Button></div>{order.trackingUrl && <a href={order.trackingUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex text-xs font-bold text-blue-700 hover:text-blue-900"><Link2 className="mr-1 h-3.5 w-3.5" />Mở link theo dõi hiện tại</a>}{order.hasPreorderItems && <OrderTrackingTimeline orderId={order.id} />}</div>}</div>;
            })}{filteredAdminOrders.length === 0 && <div className="p-12 text-center text-sm text-slate-500">{orders.length === 0 ? "Chưa có đơn hàng." : "Không có đơn phù hợp với bộ lọc hiện tại."}</div>}</div>
          </TabsContent>

          <TabsContent value="users" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 p-5"><h2 className="font-display text-2xl font-black uppercase text-slate-900">Tài khoản khách hàng</h2><p className="mt-1 text-xs text-slate-500">Chỉ tài khoản chủ cửa hàng mới có quyền quản trị; mọi tài khoản khác luôn là khách hàng.</p></div><div className="divide-y divide-slate-100">{users.map(account => <div key={account.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600"><Users className="h-4 w-4" /></div><div><p className="text-sm font-bold text-slate-900">{account.name || account.username || "Chưa đặt tên"}</p><p className="text-xs text-slate-500">{account.username ? `@${account.username} · ` : ""}{account.email || account.openId}</p></div></div><div className="flex flex-wrap items-center gap-2"><Badge className={account.role === "owner" ? "bg-blue-100 text-blue-800" : "bg-slate-100 text-slate-700"}>{account.role === "owner" ? "Chủ cửa hàng" : "Khách hàng"}</Badge><Badge className={account.status === "blocked" ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"}>{account.status === "blocked" ? "Đã khóa" : "Hoạt động"}</Badge>{account.role !== "owner" && <Button size="sm" variant="outline" onClick={() => updateUserStatus.mutate({ userId: account.id, status: account.status === "blocked" ? "active" : "blocked" })}>{account.status === "blocked" ? <Check className="mr-1 h-3.5 w-3.5" /> : <CircleOff className="mr-1 h-3.5 w-3.5" />}{account.status === "blocked" ? "Mở khóa" : "Khóa"}</Button>}</div></div>)}</div></TabsContent>
        </Tabs>
      </div>
    </StoreLayout>
  );
}
// Edit only the chosen attribute. Preserve legacy finish names, other metadata and the existing SKU.
function ShirtFields({ draft, update, sizes, allowPrint }: { allowPrint:boolean; sizes:string[]; draft: VariantDraft; update: (next: VariantDraft) => void }) {
  const sizeList = "shirt-sizes-"+useId();
  const entries = draft.attributes.split(/[;\n]/).filter(x => x.trim());
  const key = (entry:string) => entry.split(":")[0].trim();
  const val = (entry:string) => entry.slice(entry.indexOf(":")+1).trimStart();
  const model = entries.find(e => /^mẫu$/i.test(key(e)));
  const printing = entries.find(e => printMode(key(e), val(e)));
  const size = entries.find(e => /^(size|kích\s*(cỡ|thước))$/i.test(key(e)));
  const legacyColor = !model && !!draft.color;
  const color = entries.find(e => /^(màu(?: sắc)?|colou?r)$/i.test(key(e)));
  const updateColor = (value:string) => change(color, "Màu sắc", color ? value : "", {color:value});
  function change(entry: string | undefined, name: string, value: string, extra: Partial<VariantDraft> = {}) {
    const next = entries.filter(e => e !== entry);
    if (value) next.push(name + ": " + value);
    update({...draft, ...extra, attributes: next.join("\n")});
  }
  const style = printing ? val(printing) : "";
  return <div className="grid gap-3 text-sm font-semibold">
    <label>Mẫu áo <span className="font-normal">(bỏ trống nếu chỉ có một mẫu)</span>
      <Input value={model ? val(model) : draft.color} placeholder="01, sân nhà…"
        onChange={e=> legacyColor ? updateColor(e.target.value) : change(model,"Mẫu",e.target.value)} />
    </label>
    {allowPrint && <label>Kiểu in
      <select className="mt-1 block h-10 w-full rounded border bg-white px-2" value={style}
        onChange={e=>change(printing,"Kiểu in",e.target.value)}>
        <option value="" disabled>Chọn kiểu in</option>
        <option>Không in</option><option>Có in</option>
        {style && !["Không in","Có in"].includes(style) && <option>{style}</option>}
      </select>
    </label>}
    <label>Size<Input list={sizeList} value={draft.size || (size && val(size)) || ""} placeholder="M"
      onChange={e=>change(size,"Size",size ? e.target.value : "",{size:e.target.value})}/></label>
    <datalist id={sizeList}>{sizes.map(z=><option key={z} value={z}/>)}</datalist>
    <details className="text-xs font-normal"><summary className="cursor-pointer">Màu và thuộc tính chi tiết</summary>
      <Input aria-label="Màu sắc" value={draft.color} placeholder="Màu sắc" onChange={e=>updateColor(e.target.value)}/>
      <Textarea aria-label="Thuộc tính" value={draft.attributes} placeholder="Mỗi dòng một thuộc tính" onChange={e=>update({...draft,attributes:e.target.value})}/>
    </details>
  </div>;
}
