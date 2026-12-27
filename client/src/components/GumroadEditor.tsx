import React, { useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { gumroadBase, gumroadListing, listingCode, type GumroadProduct } from "@shared/gumroad";

export function GumroadEditor({ product }: { product: GumroadProduct }) {
  const settings = trpc.store.siteSettings.useQuery();
  const utils = trpc.useUtils();
  const [draft, setDraft] = useState<{ link: string; price: string }>();
  const save = trpc.catalogAdmin.saveGumroad.useMutation({
    onSuccess: async (_, input) => {
      await utils.store.siteSettings.invalidate();
      setDraft(undefined);
      toast.success(input.link ? "Đã lưu link Gumroad." : "Đã tắt Gumroad cho sản phẩm này.");
    },
    onError: error => toast.error(error.message),
  });
  if (!product.sku || product.categorySlug === "si") return null;
  if (settings.isLoading) return <p>Đang tải link Gumroad…</p>;
  if (settings.isError || !settings.data) return <button type="button" onClick={()=>settings.refetch()}>Tải lại thông tin Gumroad</button>;
  const current = gumroadListing(product, settings.data);
  const { link, price } = draft ?? { link: current?.url ?? "", price: current ? (current.cents/100).toFixed(2) : "" };
  const code = listingCode(link);
  const cents = Math.round(Number(price.replace(",", ".")) * 100);
  const valid = !!code && /^\d{1,5}([.,]\d{1,2})?$/.test(price) && cents > 0 && cents <= 1_000_000;
  const submit = (off: boolean) => {
    if (!off && !valid) return toast.error("Kiểm tra link cửa hàng và giá USD.");
    if (off && !window.confirm("Tắt thanh toán Gumroad cho " + product.sku + "?")) return;
    save.mutate({ productId: product.id, sku: product.sku!, slug: product.slug, link: off ? "" : link, cents: off ? 0 : cents });
  };
  return <form className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-white p-4"
      onSubmit={event=>{event.preventDefault(); submit(false);}}>
    <h3 className="font-bold">Gumroad · {product.sku}</h3>
    <p className="text-sm text-slate-600">Mở xem đúng mẫu trước khi lưu. Nhập giá đang bán trên Gumroad. Giá VietQR và PayPal giữ riêng.</p>
    <div className="grid gap-2 sm:grid-cols-[1fr_8rem]">
      <label className="text-sm">Link sản phẩm
        <input type="url" required maxLength={1024} placeholder={gumroadBase+"…"} value={link} disabled={save.isPending}
          className="mt-1 block w-full rounded-lg border p-2" onChange={event=>setDraft({link:event.target.value, price})}/>
      </label>
      <label className="text-sm">Giá USD
        <input inputMode="decimal" required placeholder="4.99" value={price} disabled={save.isPending}
          className="mt-1 block w-full rounded-lg border p-2" onChange={event=>setDraft({link, price:event.target.value})}/>
      </label>
    </div>
    <div className="flex flex-wrap items-center gap-4 text-sm font-semibold">
      <button type="submit" disabled={save.isPending || !valid} className="rounded-lg bg-slate-900 px-4 py-2 text-white disabled:opacity-50">Lưu link Gumroad</button>
      {code && <a href={gumroadBase+code} target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">Xem sản phẩm ↗</a>}
      {current && <button type="button" disabled={save.isPending} className="text-rose-700" onClick={()=>submit(true)}>Tắt Gumroad</button>}
    </div>
  </form>;
}
