import { useState } from "react";
import { CatalogImage } from "@/components/CatalogImage";
import { fullPrintSet, printPrices, designPercent, DESIGN_CENTS, DESIGN_VND } from "@shared/art-pricing";

type Option={id:number;attributes?:string;sku?:string;image?:string};
export default function ArtPicker({variants,count,sku,vi,onPhoto,onAdd,busy}:{
  sku?:string|null; variants:Option[]; count:number; vi:boolean; busy:boolean;
  onPhoto:(src:string)=>void; onAdd:(ids:number[],buy:boolean)=>void;
}) {
  const [picked,select]=useState<number[]>([]);
  if(variants.length!==count) return <p className="p-3 text-sm" role="status">{vi?"Đang kiểm tra danh sách hình…":"Checking available designs…"}</p>;
  const ids=count===1?[variants[0].id]:picked.filter(id=>variants.some(v=>v.id===id));
  const n=ids.length, all=n===count;
  const percent=designPercent(n,count);
  const price=(qty:number,off=0)=>vi? (qty*DESIGN_VND*(100-off)/100).toLocaleString("vi-VN")+" ₫" :
    "$"+(qty*DESIGN_CENTS*(100-off)/10000).toFixed(2);
  const special=fullPrintSet(sku,count,count);
  const bundle=special?(vi?printPrices.vnd.toLocaleString("vi-VN")+" ₫":"$"+printPrices.usd.toFixed(2)):price(count,30);
  const promo=special&&all?(vi?"Giá trọn bộ":"Set price"):"−"+percent+"%";
  return <section id="product-purchase-actions" className="space-y-3 px-3 py-2 sm:px-0">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-base font-bold text-slate-900">{vi?"Chọn hình":"Choose designs"} · {n}/{count}</h2>
      <span className="font-bold text-blue-800">{price(1)}{vi?" / hình":" / design"}</span>
    </div>
    {count>1 && <div className="flex flex-wrap items-center justify-between gap-2">
      {count>2 && <span className="text-sm font-semibold text-emerald-800">{vi?"Từ 2 hình giảm 10%":"Pick 2+ to save 10%"}</span>}
      <button type="button" onClick={()=>select(all?[]:variants.map(v=>v.id))}
        className="rounded-lg border border-emerald-700 bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-900">
        {all?(vi?"Bỏ chọn tất cả":"Clear selection"):(vi?"Chọn cả bộ":"Select all")+(special?" · ":" · −30% · ")+bundle}
      </button>
    </div>}
    {special && n>=(vi?4:3) && !all && <p className="rounded-lg bg-amber-50 p-2 text-sm text-amber-950">{vi?"Chọn cả 6 hình sẽ tiết kiệm hơn.":"All six designs would cost less."} {bundle}</p>}
    <div className={"grid max-h-[27rem] gap-2 overflow-y-auto p-0.5 "+(count===1?"grid-cols-1":count===2?"grid-cols-2":"grid-cols-3 sm:grid-cols-4")}>
      {variants.map((v,i)=>{
        const chosen=ids.includes(v.id);
        const label=(v.attributes||v.sku||"").replace(/^M\d+ - /,"");
        return <button key={v.id} type="button" aria-pressed={chosen} title={v.sku+" · "+label}
          onClick={()=>{
            if(v.image) onPhoto(v.image);
            if(count>1) select(chosen?ids.filter(id=>id!==v.id):[...ids,v.id]);
          }}
          className={"relative flex rounded-lg border-2 p-1 text-left text-xs "+(count===1?"items-center gap-3 ":"flex-col ")+(chosen?"border-blue-700 bg-blue-50":"border-slate-200 bg-white hover:border-blue-400")}>
          {v.image && <CatalogImage src={v.image} alt={label} size={160} className={(count===1?"h-16 w-20":"aspect-square w-full")+" rounded object-contain"}/>}
          <span className={"absolute left-1 top-1 rounded px-1.5 py-1 font-bold text-white "+(chosen?"bg-blue-800":"bg-slate-900/80")}>{chosen?"✓ ":""}{String(i+1).padStart(2,"0")}</span>
          <span className="line-clamp-2 break-words px-1 py-1 font-medium leading-4">{label}</span>
        </button>
      })}
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 tabular-nums" aria-live="polite">
      <span className="text-sm font-semibold">{vi?"Tạm tính":"Subtotal"} {percent>0 && <span className="text-emerald-800"> · {promo}</span>}</span>
      <span>{percent>0 && <s className="mr-2 text-sm text-slate-500">{price(n)}</s>}<strong className="text-xl text-blue-900">{special && all?bundle:price(n,percent)}</strong></span>
    </div>
    <div className="grid grid-cols-2 gap-2 text-sm font-bold">
      <button type="button" disabled={!n||busy} onClick={()=>onAdd(ids,false)} className="rounded-lg border border-blue-800 px-2 py-3 text-blue-900 disabled:opacity-45">{vi?"Thêm vào giỏ":"Add to cart"}</button>
      <button type="button" disabled={!n||busy} onClick={()=>onAdd(ids,true)} className="rounded-lg bg-blue-800 px-2 py-3 text-white disabled:opacity-45">{vi?"Đến thanh toán":"Checkout"}</button>
    </div>
    <p className="text-xs leading-5 text-slate-600">{vi?"Giảm giá tính riêng từng bộ. Thanh toán xong, bạn nhận link tải cho từng hình đã chọn.":"Discount applies within each set. After payment you get a download link for each selected design."}</p>
  </section>
}
