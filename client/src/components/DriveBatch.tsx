import { useRef, useState } from "react";
import type { inferRouterOutputs } from "@trpc/server";
import type { AppRouter } from "../../../server/routers";
import { trpc } from "@/lib/trpc";

type Item = inferRouterOutputs<AppRouter>["catalogAdmin"]["previewDrive"];
type Row = { item: Item; status: string };

export default function DriveBatch() {
  const input = useRef<HTMLTextAreaElement>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const utils = trpc.useUtils();
  const api = utils.client.catalogAdmin;
  const ready = rows.filter(r => !r.status).length;

  async function preview() {
    if (busy) return;
    setBusy(true);
    setRows([]);
    try {
      const packs = JSON.parse(input.current?.value ?? "");
      if (!Array.isArray(packs) || !packs.length || packs.length > 20 ||
          !packs.every(p => p?.prepared?.format === "dhl-drive-1")) {
        throw new Error("Cần danh sách gồm 1–20 bộ theo mẫu nhập của Dot.");
      }
      const seen = new Set<string>();
      const checked: Row[] = [];
      for (const pack of packs) {
        setMessage("Đang kiểm tra bộ " + (checked.length + 1) + "/" + packs.length);
        const item = await api.previewDrive.mutate(pack);
        const keys = [item.sku, item.slug, item.fileUrl];
        const duplicate = item.existingId || keys.some(key => seen.has(key));
        const complete = item.sku && item.slug && item.categoryId && item.nameEn &&
          item.description && item.descriptionEn && Number(item.price) > 0 && Number(item.priceUsd) > 0;
        const status = duplicate ? "Đã có, bỏ qua" : complete ? "" : "Thiếu dữ liệu, bỏ qua";
        if (!status) keys.forEach(key => seen.add(key));
        checked.push({ item, status });
      }
      setRows(checked);
      if (input.current) input.current.value = "";
      setMessage("Kiểm tra bìa, SKU, giá và tên ZIP trước khi đăng.");
    } catch (error) {
      setMessage(error instanceof SyntaxError ? "Kiểm tra lại dữ liệu JSON." : "Chưa đọc được danh sách. Kiểm tra từng bộ và thử lại.");
    } finally { setBusy(false); }
  }

  async function publish() {
    if (busy || !ready) return;
    setBusy(true);
    const list = [...rows];
    let saved = 0;
    let failed = 0;
    try {
      for (const [i, row] of list.entries()) {
        if (row.status) continue;
        const { item } = row;
        list[i] = { item, status: "Đang lưu…" };
        setRows([...list]);
        setMessage("Đang lưu " + item.sku + " · Giữ trang này mở");
        try {
          const created = await api.createProduct.mutate({
            name: item.name, nameEn: item.nameEn, sku: item.sku, slug: item.slug,
            description: item.description, descriptionEn: item.descriptionEn,
            price: Number(item.price), priceUsd: Number(item.priceUsd),
            image: item.image, gallery: item.gallery, categoryId: item.categoryId,
            fileUrl: item.fileUrl, fileSize: item.fileSize, specs: item.specs, specsEn: item.specsEn,
            fromDrive: true, isActive: true, stock: 9999,
          });
          if (!created.isActive || created.sku !== item.sku) throw new Error();
          list[i] = { item, status: "Đã đăng" };
          saved++;
        } catch {
          list[i] = { item, status: "Cần kiểm tra lại" };
          failed++;
        }
        setRows([...list]);
        if (failed >= 2) break;
      }
      setMessage("Đã đăng " + saved + "/" + ready + " bộ mới." +
        (failed ? " Kiểm tra lại các mã chưa xác nhận trước khi nhập lại." : ""));
      await utils.catalogAdmin.products.invalidate();
      await utils.store.products.invalidate();
    } finally { setBusy(false); }
  }

  return <details className="mt-3 border-t pt-3">
    <summary className="cursor-pointer font-semibold text-blue-800">Nhập nhiều bộ file từ Drive</summary>
    <p className="my-2 text-xs text-slate-600">Dán danh sách JSON của Dot, tối đa 20 bộ. Web kiểm tra trùng mã, đường dẫn và file tải, rồi lưu từng bộ khi bạn bấm đăng.</p>
    <textarea aria-label="Danh sách sản phẩm Drive" ref={input} disabled={busy} spellCheck={false}
      onChange={()=>{setRows([]);setMessage("")}}
      className="block h-20 w-full rounded-lg border p-2 font-mono text-xs"/>
    <button type="button" disabled={busy} onClick={preview}
      className="my-2 rounded-lg border px-4 py-2 font-semibold text-blue-800 disabled:opacity-50">Kiểm tra danh sách</button>
    <p role="status" className="my-2 font-medium">{message}</p>
    {rows.length>0 && <ul className="divide-y">
      {rows.map(({item,status},i)=><li key={i} className="flex flex-wrap items-center gap-3 py-2">
        <img alt="" src={item.image.replace(/=w1600$/, "=w160")} referrerPolicy="no-referrer" className="size-14 rounded object-contain"/>
        <div className="min-w-0 flex-1 break-words">
          <b>{item.sku}</b> · {item.name}
          <p className="text-xs text-slate-600">{item.nameEn}</p>
          <p className="text-xs">{item.gallery.length} ảnh · {item.downloadName}</p>
        </div>
        <div className="text-right">{Number(item.price).toLocaleString("vi-VN")} ₫ · ${item.priceUsd}
          <p className="font-semibold">{status || "Sẵn sàng"}</p>
        </div>
      </li>)}
    </ul>}
    {!!ready && <button type="button" disabled={busy} onClick={publish}
      className="mt-2 rounded-lg bg-blue-700 px-4 py-3 font-bold text-white disabled:opacity-50">Đăng công khai {ready} bộ đã kiểm tra</button>}
  </details>;
}
