import React, {useState} from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { chartForSave, checkChart, resolveChart, sizeWords, kitVariantCount, type KitPlan, type ShirtTitle, type SizeChart } from "../../../shared/size-charts";
import { SizeTable } from "./SizeGuide";

const field="mt-1 block w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm font-normal text-slate-900";
const action="min-h-10 rounded border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800 hover:border-blue-600";
const blank=():SizeChart=>({id:"",label:"",aliases:[],columns:["Size","Chiều cao (cm)","Cân nặng (kg)"],rows:[],note:""});
const edit=(chart:SizeChart)=>({...chart,rows:chart.rows.length?chart.rows:
  ["S","M","L","XL","XXL"].map(z=>[z,...chart.columns.slice(1).map(()=>"")])});

export function ChartAdmin({charts,back}:{charts:SizeChart[];back:()=>void}) {
  const utils=trpc.useUtils();
  const [draft,set]=useState(()=>edit(charts[0]));
  const [aliases,setAliases]=useState(draft.aliases.join(", "));
  const [dirty,mark]=useState(false);
  const select=(chart:SizeChart)=>{
    if(dirty && !window.confirm("Bỏ các thay đổi chưa lưu trong bảng này?")) return;
    set(edit(chart));setAliases(chart.aliases.join(", "));mark(false);
  };
  const change=(part:Partial<SizeChart>)=>{set(prev=>({...prev,...part}));mark(true)};
  const save=trpc.catalogAdmin.saveSizeChart.useMutation({
    onSuccess: async chart=>{
      await Promise.all([utils.catalogAdmin.sizeCharts.invalidate(),utils.store.productBySlug.invalidate(),utils.store.products.invalidate()]);
      set(chart);mark(false);toast.success("Đã lưu bảng "+chart.label+" cho các áo dùng bảng này.");
    },
    onError:e=>toast.error(e.message),
  });
  function submit(e:React.FormEvent) {
    e.preventDefault();
    const next={...draft,label:draft.label.trim(),id:draft.id||"brand-"+sizeWords(draft.label).replace(/ /g,"-"),
      aliases:aliases.split(/[,;\n]/).map(a=>a.trim()).filter(Boolean),
      columns:draft.columns.map(c=>c.trim()), rows:draft.rows.map(row=>row.map((x,i)=>i===0?x.trim().toUpperCase():x.trim()))};
    if(!draft.id&&charts.some(c=>c.id===next.id))return toast.error("Tên này đã có trong kho bảng size.");
    try{checkChart(next,charts)}catch(e){return toast.error((e as Error).message)}
    save.mutate(next);
  }
  function pasteTable(e:React.ClipboardEvent<HTMLInputElement>,row:number,col:number) {
    const raw=e.clipboardData.getData("text/plain").trimEnd();
    if(!/[\t\n]/.test(raw))return;
    e.preventDefault();
    const input=raw.split(/\r?\n/).map(line=>line.split("\t"));
    if(input.length+row>24||input.some(r=>r.length+col>draft.columns.length))
      return toast.error("Thêm đủ cột trước khi dán. Mỗi bảng có tối đa 24 size.");
    const rows=draft.rows.map(r=>[...r]);
    input.forEach((values,i)=>{
      rows[row+i]??=draft.columns.map(()=>"");
      values.forEach((v,j)=>rows[row+i][col+j]=v.trim());
    });
    change({rows});
  }
  return <section className="space-y-4 rounded-xl border bg-white p-4 text-slate-900 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-xl font-bold">Bảng size áo bóng đá</h2>
      <button type="button" className={action} onClick={back}>Về sản phẩm</button>
    </div>
    <p className="text-sm text-slate-600">Chọn bảng để sửa hoặc thêm hãng mới. Lưu một lần để dùng cho mọi áo cùng phiên bản hoặc hãng.</p>
    <div className="flex flex-wrap gap-2">{charts.map(c=><button key={c.id} type="button" aria-pressed={c.id===draft.id}
      className={action+" aria-pressed:border-blue-700 aria-pressed:bg-blue-50"} onClick={()=>select(c)}>
      {c.label} · {c.rows.length ? c.rows.length+" size" : "Chờ nhập số đo"}</button>)}
      <button type="button" onClick={()=>select(blank())} className={action}>+ Thêm hãng</button></div>
    <form onSubmit={submit}>
      <fieldset disabled={save.isPending} className="min-w-0 space-y-4 text-sm">
        <div className="grid gap-3 sm:grid-cols-[1fr_2fr]">
          <label>Tên phiên bản hoặc hãng<input className={field} required maxLength={48} disabled={!!draft.id} value={draft.label} onChange={e=>change({label:e.target.value})}/></label>
          <label>Từ khóa nhận diện thêm, cách nhau bằng dấu phẩy
            <input className={field} value={aliases} onChange={e=>{setAliases(e.target.value);mark(true)}} placeholder="Tên khác của hãng hoặc phiên bản"/></label>
        </div>
        <p className="text-xs text-slate-600">Tên bảng là từ khóa chính. Ghi đơn vị ở đầu cột. Có thể dán nhiều ô từ Excel vào ô đầu tiên.</p>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead><tr>{draft.columns.map((name,j)=><th className="min-w-[110px] bg-slate-100 p-1" key={j}>
              {j===0?"Size":<div className="flex items-center"><input required className={field} maxLength={48} value={name} aria-label={"Tên cột "+(j+1)}
                onChange={e=>change({columns:draft.columns.map((v,k)=>k===j?e.target.value:v)})}/>
                <button type="button" className="p-2" aria-label={"Bỏ cột "+name} disabled={draft.columns.length<=2}
                  onClick={()=>change({columns:draft.columns.filter((_,k)=>j!==k),rows:draft.rows.map(r=>r.filter((_,k)=>k!==j))})}><X size={15}/></button></div>}
            </th>)}<th/></tr></thead>
            <tbody>{draft.rows.map((row,i)=><tr key={i}>{row.map((cell,j)=><td className="p-1" key={j}>
              <input required maxLength={40} className={field} value={cell} onPaste={e=>pasteTable(e,i,j)}
                aria-label={"Dòng "+(i+1)+" · "+draft.columns[j]}
                onChange={e=>change({rows:draft.rows.map((r,n)=>i===n?r.map((v,k)=>k===j?e.target.value:v):r)})}/>
            </td>)}<td><button type="button" className="p-2" aria-label={"Bỏ dòng "+(i+1)} disabled={draft.rows.length===1}
              onClick={()=>change({rows:draft.rows.filter((_,n)=>i!==n)})}><X size={16}/></button></td></tr>)}</tbody>
          </table>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={action} disabled={draft.rows.length>=24} onClick={()=>change({rows:[...draft.rows,draft.columns.map(()=>"")]})}>+ Thêm size</button>
          <button type="button" className={action} disabled={draft.columns.length>=10} onClick={()=>change({columns:[...draft.columns,""],rows:draft.rows.map(r=>[...r,""])})}>+ Thêm cột</button>
        </div>
        <label className="block">Lưu ý khi chọn size<textarea className={field} maxLength={500} value={draft.note} onChange={e=>change({note:e.target.value})}/></label>
        <details open className="space-y-3"><summary className="cursor-pointer font-semibold">Khách sẽ thấy</summary><SizeTable chart={draft}/></details>
        <button className="w-full rounded-md bg-blue-700 px-5 py-3 font-bold text-white sm:w-auto" type="submit">{save.isPending?"Đang lưu…":"Lưu bảng size"}</button>
      </fieldset>
    </form>
  </section>;
}

export type ShirtDraft={sizeChartId?:string; manual?:boolean; modelText?:string; sizes?:string[]; printPrice?:string; units?:string};
export function salePlan(draft:ShirtDraft, chart:SizeChart):KitPlan {
  return {models:(draft.modelText||"").split(/[,\n]/).map(m=>m.trim()).filter(Boolean),
    sizes:draft.sizes??chart.rows.map(r=>r[0]), printPrice:Number(draft.printPrice),stock:Number(draft.units||0)};
}
export function ChartSelect({value,charts,onSelect,label="Bảng size"}:{
  value?:string;charts:SizeChart[];onSelect:(id:string)=>void;label?:string
}) {
  return <label className="block text-sm font-semibold">{label}
    <select className={field} value={value||"auto"} onChange={e=>onSelect(e.target.value)}>
      <option value="auto">Tự nhận diện theo tên</option>
      {charts.map(c=><option value={c.id} key={c.id}>{c.label}{c.rows.length?"":" · Chờ số đo"}</option>)}
    </select>
  </label>;
}

export function ShirtSetup({draft,charts,editing,change,manage,allowPrint=true}:{
  allowPrint?:boolean;
  draft:ShirtDraft & ShirtTitle;charts:SizeChart[];editing:boolean;change:(updates:ShirtDraft)=>void;manage:()=>void
}) {
  const chart=resolveChart(draft,charts,draft.sizeChartId);
  const plan=chart && salePlan(draft,chart);
  let warning="",title="";
  try {title=chartForSave(draft,charts,draft.sizeChartId).name} catch(e){warning=(e as Error).message}
  const sizes=chart?.rows.map(r=>r[0])||[];
  return <section className="min-w-0 space-y-3 rounded-lg border border-blue-200 bg-blue-50/40 p-3 text-sm">
    <div className="flex flex-wrap items-center justify-between gap-2"><strong>Phân loại áo</strong>
      <button className="text-blue-700 underline" type="button" onClick={manage}>Quản lý bảng size</button></div>
    <ChartSelect charts={charts} value={draft.sizeChartId} onSelect={sizeChartId=>change({sizeChartId,sizes:undefined})}/>
    {warning && <p className="text-amber-800">{warning}</p>}
    {chart && <>
      {!!title && <div className="rounded border bg-white p-3"><p className="text-xs text-slate-600">Tên khi lưu</p><strong>{title}</strong></div>}
      <details className="space-y-2"><summary className="cursor-pointer text-blue-800">Xem bảng {chart.label} · {chart.rows.length || "Chưa có"} size</summary>
        <SizeTable chart={chart}/></details>
    </>}
    {editing && <p className="text-xs text-slate-600">Đổi bảng size giữ nguyên các SKU, giá và tồn kho hiện có.</p>}
    {!editing && chart && plan && sizes.length>0 && <>
      <label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={!draft.manual}
        onChange={e=>change({manual:!e.target.checked})}/>Tạo SKU khi lưu áo</label>
      {!draft.manual && <>
        <label className="block">Mẫu áo <span className="text-slate-500">· Bỏ trống nếu chỉ có một mẫu</span>
          <textarea rows={2} className={field} value={draft.modelText||""} placeholder="Sân nhà, Sân khách" onChange={e=>change({modelText:e.target.value})}/></label>
        {allowPrint && <p>Không in · Dùng giá bán bên dưới</p>}
        <div className="grid gap-2 sm:grid-cols-2">
          {allowPrint && <label>Giá có in (đ)<input className={field} required type="number" min="1" value={draft.printPrice||""} placeholder="Giá sau khi in" onChange={e=>change({printPrice:e.target.value})}/></label>}
          <label>Tồn mỗi SKU<input className={field} type="number" min="0" max="999999" value={draft.units||""} placeholder="0" onChange={e=>change({units:e.target.value})}/></label>
        </div>
        <p className="font-semibold">Size bán</p>
        <div className="flex flex-wrap gap-2">{sizes.map(size=><button key={size} className={action+" aria-pressed:border-blue-700 aria-pressed:text-blue-800"}
          type="button" aria-pressed={plan.sizes.includes(size)} onClick={()=>change({sizes:sizes.filter(z=>z===size?!plan.sizes.includes(z):plan.sizes.includes(z))})}>
          {plan.sizes.includes(size)?"✓ ":""}{size}</button>)}</div>
        <p className="text-xs text-slate-600">{plan.models.length>1?"Mẫu → ":""}{allowPrint && "Không in / Có in → "}Size · {kitVariantCount(plan,allowPrint)} SKU</p>
      </>}
    </>}
  </section>;
}
