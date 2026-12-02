import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import StoreLayout from "@/components/StoreLayout";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Plus, Save, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";

type TierDraft = { minQuantity: string; unitPrice: string };

export default function WholesalePricingAdmin() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const isAdmin = isAuthenticated && user?.role === "owner";
  const productsQuery = trpc.catalogAdmin.products.useQuery(undefined, { enabled: isAdmin });
  const products = useMemo(() => (productsQuery.data || []).filter(product => product.type === "physical"), [productsQuery.data]);
  const [selectedProductId, setSelectedProductId] = useState(0);
  const [search, setSearch] = useState("");
  const [drafts, setDrafts] = useState<TierDraft[]>([]);
  const tiersQuery = trpc.catalogAdmin.productWholesaleTiers.useQuery({ productId: selectedProductId || 1 }, { enabled: isAdmin && selectedProductId > 0 });
  const utils = trpc.useUtils();
  const saveMutation = trpc.catalogAdmin.replaceProductWholesaleTiers.useMutation({
    onSuccess: () => { toast.success("Đã lưu bảng giá sỉ"); void utils.catalogAdmin.productWholesaleTiers.invalidate(); },
    onError: error => toast.error(error.message),
  });

  useEffect(() => {
    if (!selectedProductId && products[0]) setSelectedProductId(products[0].id);
  }, [products, selectedProductId]);
  useEffect(() => {
    setDrafts((tiersQuery.data || []).map(tier => ({ minQuantity: String(tier.minQuantity), unitPrice: String(Number(tier.unitPrice)) })));
  }, [tiersQuery.data]);

  if (!isAuthenticated || !isAdmin) {
    return <StoreLayout><main className="mx-auto max-w-xl px-4 py-24 text-center"><ShieldCheck className="mx-auto mb-4 h-12 w-12 text-rose-500" /><h1 className="text-2xl font-black text-slate-900">Bạn không có quyền truy cập</h1><p className="mt-2 text-sm text-slate-500">Khu quản lý giá sỉ chỉ dành cho chủ cửa hàng.</p><Button className="mt-5" onClick={() => navigate(isAuthenticated ? "/" : "/admin")}>Quay lại</Button></main></StoreLayout>;
  }

  const filteredProducts = products.filter(product => `${product.name} ${product.slug}`.toLocaleLowerCase("vi").includes(search.trim().toLocaleLowerCase("vi")));
  const selectedProduct = products.find(product => product.id === selectedProductId);
  const updateTier = (index: number, field: keyof TierDraft, value: string) => setDrafts(current => current.map((tier, tierIndex) => tierIndex === index ? { ...tier, [field]: value } : tier));
  const addTier = () => setDrafts(current => [...current, { minQuantity: current.length ? String(Math.max(2, Number(current[current.length - 1].minQuantity) + 10)) : "2", unitPrice: "" }]);
  const removeTier = (index: number) => setDrafts(current => current.filter((_, tierIndex) => tierIndex !== index));

  return <StoreLayout><main className="mx-auto max-w-[1280px] space-y-5 px-4 py-8 sm:px-6 lg:px-8">
    <header className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 shadow-sm sm:p-7"><div><p className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-700">DHL Stores · Admin only</p><h1 className="mt-1 flex items-center gap-2 text-2xl font-black text-slate-900"><ShieldCheck className="h-6 w-6 text-amber-600" />Quản lý giá sỉ</h1><p className="mt-2 max-w-2xl text-sm text-slate-600">Chỉnh các mốc số lượng và đơn giá sỉ. Khách hàng không thấy trang hoặc dữ liệu này.</p></div><div className="flex flex-wrap gap-2"><Badge className="bg-slate-900 text-white">Owner protected</Badge><Link href="/admin"><Button variant="outline" className="font-bold"><ArrowLeft className="mr-2 h-4 w-4" />Về quản trị</Button></Link></div></header>
    <section className="grid gap-5 lg:grid-cols-[minmax(18rem,0.8fr)_minmax(0,1.4fr)]"><div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><h2 className="font-black text-slate-900">Sản phẩm vật lý</h2><Input value={search} onChange={event => setSearch(event.target.value)} placeholder="Tìm sản phẩm…" className="mt-3" /><div className="mt-3 max-h-[36rem] space-y-1 overflow-y-auto">{filteredProducts.map(product => <button key={product.id} type="button" onClick={() => setSelectedProductId(product.id)} className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${selectedProductId === product.id ? "border-amber-400 bg-amber-50" : "border-slate-100 hover:border-amber-200 hover:bg-slate-50"}`}><div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-slate-100">{product.image && <img src={product.image} alt="" className="h-full w-full object-contain" />}</div><span className="min-w-0"><span className="block truncate text-sm font-bold text-slate-900">{product.name}</span><span className="block truncate text-[10px] text-slate-500">{product.slug}</span></span></button>)}{filteredProducts.length === 0 && <p className="p-6 text-center text-xs text-slate-500">Không tìm thấy sản phẩm.</p>}</div></div><div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] font-black uppercase tracking-wide text-amber-700">Bảng giá đang chỉnh</p><h2 className="mt-1 text-xl font-black text-slate-900">{selectedProduct?.name || "Chọn sản phẩm"}</h2><p className="mt-1 text-xs text-slate-500">Mỗi mốc từ 2 sản phẩm trở lên.</p></div><Button type="button" disabled={!selectedProductId || saveMutation.isPending} onClick={() => saveMutation.mutate({ productId: selectedProductId, tiers: drafts.map(tier => ({ minQuantity: Number(tier.minQuantity), unitPrice: Number(tier.unitPrice) })).filter(tier => Number.isInteger(tier.minQuantity) && tier.minQuantity >= 2 && Number.isFinite(tier.unitPrice) && tier.unitPrice >= 0) })} className="bg-amber-600 font-black text-white hover:bg-amber-700"><Save className="mr-2 h-4 w-4" />{saveMutation.isPending ? "Đang lưu…" : "Lưu bảng giá"}</Button></div><div className="mt-5 space-y-3"><div className="flex items-center justify-between"><p className="text-xs font-bold text-slate-500">Các mốc đang có: {drafts.length}/12</p><Button type="button" size="sm" variant="outline" disabled={drafts.length >= 12} onClick={addTier} className="font-black text-amber-700"><Plus className="mr-1 h-4 w-4" />Thêm mốc</Button></div>{drafts.map((tier, index) => <div key={index} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-end gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3"><label className="text-[10px] font-black uppercase tracking-wide text-slate-500">Từ số lượng<Input type="number" min="2" value={tier.minQuantity} onChange={event => updateTier(index, "minQuantity", event.target.value)} className="mt-1 bg-white text-sm normal-case tracking-normal" /></label><label className="text-[10px] font-black uppercase tracking-wide text-slate-500">Đơn giá (VND)<Input type="number" min="0" value={tier.unitPrice} onChange={event => updateTier(index, "unitPrice", event.target.value)} className="mt-1 bg-white text-sm normal-case tracking-normal" /></label><Button type="button" size="icon" variant="outline" aria-label={`Xóa mốc ${index + 1}`} onClick={() => removeTier(index)} className="text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></Button></div>)}{!drafts.length && <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50 p-8 text-center text-sm text-amber-800"><p>Sản phẩm chưa có mốc giá sỉ.</p><Button type="button" size="sm" variant="outline" onClick={addTier} className="mt-3 font-black text-amber-700"><Plus className="mr-1 h-4 w-4" />Tạo mốc đầu tiên</Button></div>}</div></div></section>
  </main></StoreLayout>;
}
