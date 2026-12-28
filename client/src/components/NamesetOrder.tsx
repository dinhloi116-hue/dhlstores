import { PhotoChoiceGrid } from "./PhotoChoiceGrid";
import { CatalogImage } from "@/components/CatalogImage";
import { formatLocalizedPrice } from "@/lib/pricing";
import { ShopContacts } from "@/components/ShopContacts";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

type Row = { id: number; name: string; price: number; image: string; quantity: number };
const currency = (vi:boolean) => (v:number) => vi ? v.toLocaleString("vi-VN")+"đ" : v ? formatLocalizedPrice(v,"en") : "$0.00";
const total = (rows: Row[]) => rows.reduce((n, item) => n + item.price * item.quantity, 0);


export async function billImage(rows: Row[], vi: boolean, bvb = false) {
  const money = currency(vi);
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 470 + rows.length * 116;
  const ctx = canvas.getContext("2d")!;
  function label(value: string, x: number, y: number, size: number, color = "#0f172a", align: CanvasTextAlign = "left", width = 970) {
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.font = "bold " + size + "px Arial, sans-serif";
    ctx.fillText(value, x, y, width);
  }
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, 1080, 150);
  label("ĐHL SPORTS", 46, 65, 44, "#7dd3fc");
  label(vi ? "PHIẾU ĐẶT TRƯỚC" : "PREORDER", 1034, 62, 31, "white", "right");
  label("dhlstores.com   ·   Zalo / WhatsApp +84 963 898 871", 46, 115, 26, "white");
  label(bvb ? (vi ? "Nameset BVB 2026/27 sân khách vàng" : "BVB 2026/27 Away Yellow Nameset") : vi ? "Nameset PSG 2026/27 C1 sân khách 2" : "PSG 2026/27 UCL Away 2 namesets", 46, 205, 37);
  label(new Date().toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }) + "  ·  GMT+7", 46, 247, 24, "#475569");
  await Promise.all(rows.map(async (r, i) => {
    const y = 270 + 116*i;
    ctx.fillStyle = i%2 ? "#ffffff" : "#f1f5f9";
    ctx.fillRect(30, y, 1020, 116);
    label(r.name, 164, y+48, 32, "#0f172a", "left", 550);
    label(r.quantity + " × " + money(r.price), 164, y+89, 28, "#475569");
    label(money(r.quantity*r.price), 1020, y+70, 32, "#0f172a", "right", 290);
    try {
      const img = new Image();
      img.src = new URL(r.image, location.href).pathname;
      await Promise.race([img.decode(), new Promise((_, reject) => setTimeout(reject, 4500))]);
      ctx.drawImage(img, 46, y+8, 100, 100);
    } catch { label(String(i+1), 92, y+68, 28); }
  }));
  const y = canvas.height - 130;
  label((vi ? "Tạm tính" : "Subtotal") + " (" + rows.reduce((n,r)=>n+r.quantity,0) + ")", 46, y, 38);
  label(money(total(rows)), 1034, y, 46, "#0369a1", "right");
  label(vi ? "Chưa gồm phí ship · Chưa thanh toán · Chờ shop xác nhận" : "Shipping excluded · Unpaid · Awaiting confirmation", 46, y+76, 28, "#475569");
  return new Promise<File>((resolve,reject)=>canvas.toBlob(blob => blob ? resolve(new File([blob], (bvb?"DHL-BVB-":"DHL-PSG-")+Date.now()+".png", {type:"image/png"})) : reject(), "image/png"));
}

export default function NamesetOrder({ variants, base, vi, onPreview }: {
  variants: {id:number; attributes?:string|null; image?:string|null; priceAdjustment?:string|number|null; sku?:string|null}[];
  base: number; vi: boolean; onPreview?: (image?:string)=>void;
}) {
  const money = currency(vi);
  const bvb = variants.some(v=>v.sku?.startsWith("BVB-2627-AWAY-YELLOW-"));
  const key=bvb?"dhl:bvb-away:selection":"dhl:psg-a2:selection";
  const [counts,setCounts] = useState<Record<number,number>>(()=>{
    try {
      const saved:Record<string,number>=JSON.parse(localStorage.getItem(key)||"{}");
      return Object.fromEntries(Object.entries(saved).filter(([,q])=>typeof q==="number"&&Number.isInteger(q)&&q>0&&q<=9999));
    }catch{return {}}
  });
  useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(counts))}catch{}},[counts]);
  const [onlySelected,setOnlySelected]=useState(false);
  const [photo,setPhoto] = useState<Row>();
  const [focusId,setFocusId] = useState<number>();
  const [bill,setBill] = useState<{file:File;url:string}>();
  const [busy,setBusy] = useState(false);
  const [note,setNote] = useState("");
  useEffect(()=>()=>{ if(bill) URL.revokeObjectURL(bill.url); },[bill]);
  const rows = variants.map(v=>({id:v.id,sku:v.sku?.trim(),name:v.attributes?.replace(/^Mẫu: /,"").replace(/^Số lớn /i,vi?"Số lớn ":"Large digit ").replace(/^Số (?:lẻ )?/i,vi?"Số ":"Digit ") || v.sku || "",image:v.image || "",price:base+Number(v.priceAdjustment || 0),quantity:counts[v.id] || 0}));
  const selected = rows.filter(r=>r.quantity);
  const useGrid = rows.length > 1 && rows.some(row=>row.image);
  const focusRow = rows.find(r=>r.id===focusId);
  const showingSelected = onlySelected && selected.length>0;
  const shown = showingSelected ? selected : useGrid ? (focusRow ? [focusRow] : []) : rows;
  const count = selected.reduce((n,r)=>n+r.quantity,0);
  const message = [bvb ? (vi?"Đặt nameset BVB 2026/27 sân khách vàng":"BVB 2026/27 Away Yellow nameset order") : vi ? "Đặt trước nameset PSG 2026/27 C1" : "PSG 2026/27 UCL nameset preorder", ...selected.map(r=>r.name+" × "+r.quantity),(vi ? "Tạm tính " : "Subtotal ")+money(total(selected)),location.origin+location.pathname].join("\n");
  async function preview() {
    setBusy(true);
    setNote("");
    try {
      const file = await billImage(selected,vi,bvb);
      setBill({file,url:URL.createObjectURL(file)});
    } catch { setNote(vi?"Không tạo được ảnh. Vui lòng thử lại.":"Please retry creating the image."); }
    finally { setBusy(false); }
  }
  const shareable = !!bill && !!navigator.share && !!navigator.canShare?.({files:[bill.file]});
  async function share() {
    if(!bill) return;
    try {
      if(shareable) await navigator.share({files:[bill.file]});
      else {
        await navigator.clipboard.write([new ClipboardItem({"image/png":bill.file})]);
        setNote(vi?"Đã sao chép ảnh. Mở Zalo hoặc WhatsApp và dán ảnh vào tin nhắn.":"Image copied. Paste it in Zalo or WhatsApp.");
      }
    } catch(e) {
      if((e as Error).name!=="AbortError") setNote(vi?"Hãy tải PNG rồi đính kèm ảnh trong Zalo hoặc WhatsApp.":"Download the PNG and attach it in Zalo or WhatsApp.");
    }
  }
  return <section className="rounded-xl border border-slate-200 bg-white text-slate-950">
    <h2 className="px-3 pt-3 text-base font-bold">{vi?"Chọn mẫu và số lượng":"Designs and quantities"}</h2>
    <p className="px-3 pb-2 text-xs text-slate-500">{vi?"Hàng đặt trước · Chạm vào ảnh để xem lớn":"Preorder · Tap an image to enlarge"}</p>
    {useGrid && <div className="px-3 pb-2"><PhotoChoiceGrid label={vi?"Mẫu":"Design"} vi={vi}
      options={rows.map(r=>({value:String(r.id),label:r.name,keywords:r.sku,image:r.image,quantity:r.quantity}))}
      selected={focusId===undefined?undefined:String(focusId)}
      onPick={id=>{
        const row=rows.find(r=>String(r.id)===id);
        if (!row) return;
        setFocusId(row.id);
        setOnlySelected(false);
        if(onPreview) onPreview(row.image || undefined);
        else if(row.image) setPhoto(row);
      }}/></div>}
    <div className="divide-y divide-slate-100 lg:max-h-[56vh] lg:overflow-y-auto">
      {count>0 && <div className="flex items-center justify-between gap-2 p-3 text-sm font-bold">
        <button className="text-blue-700" onClick={()=>setOnlySelected(v=>!v)}>{onlySelected?(vi?"Chọn thêm mẫu":"Choose more designs"):(vi?"Xem đã chọn":"Selected")+" ("+selected.length+")"}</button>
        <button className="text-rose-700" onClick={()=>{if(confirm(vi?"Xóa các mẫu đã chọn?":"Clear selection?")){setCounts({});setOnlySelected(false)}}}>{vi?"Xóa chọn":"Clear"}</button>
      </div>}
      {shown.map(r=>{
        const change = (n:number)=>setCounts(old=>({...old,[r.id]:Math.max(0,Math.min(9999,Math.floor(n)||0))}));
        return <div key={r.id} className={`flex items-center gap-2 p-2 ${r.quantity?"bg-sky-50":""}`}>
          <button onClick={()=>setPhoto(r)}><CatalogImage size={160} className="size-12 rounded-md object-contain" src={r.image} alt={r.name} loading="lazy"/></button>
          <div className="min-w-0 flex-1 text-sm font-semibold sm:flex sm:justify-between sm:gap-2">
            <span className="break-words">{r.name}</span>
            {r.sku && <span className="block break-all text-xs font-normal text-slate-600" data-variant-sku={r.sku}>
              {vi ? "SKU biến thể" : "Variant SKU"}: {r.sku}
            </span>}<span className="block text-orange-700">{money(r.price)}</span>
          </div>
          <div className="flex items-center rounded-lg border bg-white">
            <button disabled={busy||!r.quantity} aria-label={"− "+r.name} className="size-9 text-xl disabled:opacity-25" onClick={()=>change(r.quantity-1)}>−</button>
            <input disabled={busy} aria-label={r.name} className="w-10 text-center text-base" inputMode="numeric" value={r.quantity} onFocus={e=>e.target.select()} onChange={e=>{if(/^\d*$/.test(e.target.value)) change(Number(e.target.value))}}/>
            <button disabled={busy||r.quantity>=9999} aria-label={"+ "+r.name} className="size-9 rounded-r-lg bg-slate-100 text-xl" onClick={()=>change(r.quantity+1)}>+</button>
          </div>
        </div>
      })}
    </div>
    <div id="product-purchase-actions" className="bill-bar sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 flex items-center justify-between gap-2 rounded-xl border-t bg-white p-3 shadow-lg md:bottom-0">
      <div><p className="text-xs">{count} {vi?"sản phẩm":"items"}</p><strong>{money(total(selected))}</strong></div>
      <button className="rounded-xl bg-blue-600 px-4 py-3 font-bold text-white disabled:bg-slate-400" onClick={preview} disabled={busy||!count}>{busy?"…":vi?"Xem ảnh bill":"View bill"}</button>
      {!bill && note && <p role="alert">{note}</p>}
    </div>
    <Dialog open={!!photo} onOpenChange={o=>{if(!o)setPhoto(undefined)}}><DialogContent><DialogTitle>{photo?.name}</DialogTitle><CatalogImage size={960} instantPreview loading="eager" className="max-h-[75vh] w-full object-contain" src={photo?.image} alt={photo?.name}/></DialogContent></Dialog>
    <Dialog open={!!bill} onOpenChange={o=>{if(!o){setBill(undefined);setNote("")}}}><DialogContent className="max-h-[95dvh] overflow-y-auto bg-white p-4 text-slate-950">
      <DialogTitle>{vi?"Ảnh bill đặt trước":"Preorder bill"}</DialogTitle>
      {bill && <>
        <div className="max-h-[52dvh] overflow-y-auto"><img src={bill.url} className="w-full" alt="Bill PNG"/></div>
        <p className="text-sm">{note || (vi ? shareable?"Chọn Chia sẻ ảnh rồi chọn Zalo hoặc WhatsApp.":"Sao chép hoặc tải ảnh rồi gửi qua Zalo hoặc WhatsApp.": shareable?"Choose Share image, then Zalo or WhatsApp.":"Copy or save the image, then attach it in Zalo or WhatsApp.")}</p>
        <div className="flex flex-wrap gap-2 text-sm font-bold">
          <a className="rounded-lg border p-3" download={bill.file.name} href={bill.url}>{vi?"Tải PNG":"Save PNG"}</a>
          <button className="rounded-lg bg-slate-900 p-3 text-white" onClick={share}>{shareable?(vi?"Chia sẻ ảnh":"Share image"):(vi?"Sao chép ảnh":"Copy image")}</button>

        </div>
        <ShopContacts message={message} showNumber />
      </>}
    </DialogContent></Dialog>
  </section>;
}
