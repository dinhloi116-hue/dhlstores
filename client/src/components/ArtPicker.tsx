import { digitalRate } from "@shared/store-promotions";
import { edition } from "@shared/file-editions";
import { useState } from "react";
import { CatalogImage } from "@/components/CatalogImage";
import { designTotal, designPercent, DESIGN_CENTS, DESIGN_VND } from "@shared/art-pricing";

type Option={id:number;attributes?:string;sku?:string;image?:string};
export default function ArtPicker({parent,variants,count,vi,onPhoto,onAdd,busy}:{
  parent?:string|null; variants:Option[]; count:number; vi:boolean; busy:boolean;
  onPhoto:(src:string)=>void; onAdd:(ids:number[],buy:boolean)=>void;
}) {
  const [picked,select]=useState<number[]>([]);
  if(variants.length!==count) return <p className="p-3 text-sm" role="status">{vi?"Đang kiểm tra danh sách hình…":"Checking available designs…"}</p>;
  const ids=count===1?[variants[0].id]:picked.filter(id=>variants.some(v=>v.id===id));
  const n=ids.length, all=n===count;
  const def=edition(parent), colour=def?.font;
  const percent=colour?digitalRate(n)*100:designPercent(n,count);
  const swatches:Record<string,string>={Black:"#101317",Navy:"#182e53",Red:"#c82236",White:"#fff",Yellow:"#f5d52e","Home Navy":"#162e51","Away Gold":"#edcb83"};
  const names:Record<string,string>={Black:"Đen",Navy:"Xanh navy",Red:"Đỏ",White:"Trắng",Yellow:"Vàng","Home Navy":"Sân nhà · Navy","Away Gold":"Sân khách · Vàng"};
  const display=(value:number)=>vi?value.toLocaleString("vi-VN")+" ₫":"$"+(value/100).toFixed(2);
  const unit=colour?(vi?65000:399):vi?DESIGN_VND:DESIGN_CENTS;
  const subtotal=colour?Math.round(unit*n*(100-percent)/100):designTotal(unit,n,count), bundle=designTotal(unit,count,count);
  return <section id="product-purchase-actions" className="space-y-3 px-3 py-2 sm:px-0">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-base font-bold text-slate-900">{colour?(vi?"Chọn màu":"Choose colour"):def?(vi?"Chọn cầu thủ":"Choose player"):vi?"Chọn hình":"Choose designs"} · {n}/{count}</h2>
      <span className="font-bold text-blue-800">{display(unit)}{colour?(vi?" / màu":" / colour"):vi?" / hình":" / design"}</span>
    </div>
    {colour && <p className="text-xs text-emerald-800">{vi?"Giá mỗi màu gồm SVG, PDF, EPS và 2 TTF. Chọn từ 2 màu giảm 10%, từ 5 màu giảm 20%.":"SVG, PDF, EPS and 2 TTFs per colour. Save 10% on 2+ or 20% on 5+."}</p>}
    {!colour && count>1 && <div className="flex flex-wrap items-center justify-between gap-2">
      {count>2 && <span className="text-sm font-semibold text-emerald-800">{vi?"Từ 2 hình giảm 10%":"Pick 2+ to save 10%"}</span>}
      <button type="button" onClick={()=>select(all?[]:variants.map(v=>v.id))}
        className="rounded-lg border border-emerald-700 bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-900">
        {all?(vi?"Bỏ chọn tất cả":"Clear selection"):(vi?"Chọn cả bộ":"Select all")+" · −30% · "+display(bundle)}
      </button>
    </div>}
    {!colour && !all && subtotal>bundle && <p className="rounded-lg bg-amber-50 p-2 text-sm text-amber-950">{vi?"Mua cả bộ sẽ rẻ hơn.":"The full set costs less."} {display(bundle)}</p>}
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
          {colour && <span aria-hidden="true" className="grid h-16 w-full place-items-center rounded border text-lg font-bold" style={{background:swatches[label]||"#f4f6fa",color:["White","Yellow","Away Gold"].includes(label)?"#142139":"white"}}>{colour?"10":""}</span>}
          {!def && v.image && <CatalogImage src={v.image} alt={label} size={480} className={(count===1?"h-16 w-20":"aspect-square w-full")+" rounded object-contain"}/>}
          <span className={"absolute left-1 top-1 rounded px-1.5 py-1 font-bold text-white "+(chosen?"bg-blue-800":"bg-slate-900/80")}>{chosen?"✓ ":""}{String(i+1).padStart(2,"0")}</span>
          <span className={"break-words px-1 py-1 font-semibold leading-4 "+(def&&!colour?"mt-6":"")}>{vi?names[label]||label:label}</span>
        </button>
      })}
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 tabular-nums" aria-live="polite">
      <span className="text-sm font-semibold">{vi?"Tạm tính":"Subtotal"} {percent>0 && <span className="text-emerald-800"> · −{percent}%</span>}</span>
      <span>{percent>0 && <s className="mr-2 text-sm text-slate-500">{display(n*unit)}</s>}<strong className="text-xl text-blue-900">{display(subtotal)}</strong></span>
    </div>
    <div className="grid grid-cols-2 gap-2 text-sm font-bold">
      <button type="button" disabled={!n||busy} onClick={()=>onAdd(ids,false)} className="rounded-lg border border-blue-800 px-2 py-3 text-blue-900 disabled:opacity-45">{vi?"Thêm vào giỏ":"Add to cart"}</button>
      <button type="button" disabled={!n||busy} onClick={()=>onAdd(ids,true)} className="rounded-lg bg-blue-800 px-2 py-3 text-white disabled:opacity-45">{vi?"Đến thanh toán":"Checkout"}</button>
    </div>
    <p className="text-xs leading-5 text-slate-600">{colour?(vi?"Mỗi màu đã mua có một link tải riêng sau khi thanh toán.":"Each purchased colour comes with its own download link."):vi?"Giảm giá tính riêng từng bộ. Thanh toán xong, bạn nhận link tải cho từng hình đã chọn.":"Discount applies within each set. After payment you get a download link for each selected design."}</p>
  </section>
}
