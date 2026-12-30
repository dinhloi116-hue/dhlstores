import React, {useState} from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { isBrand, pastedSizes, withBrandAlias, chartForSave, checkChart, resolveChart, sizeWords, kitVariantCount, type KitPlan, type ShirtTitle, type SizeChart } from "../../../shared/size-charts";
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
  const [table,setTable]=useState("");
  const [horizontal,setHorizontal]=useState(false);
  const previous=charts.find(c=>c.id===draft.id);
  function swap<T,>(items:T[],i:number,j:number) {
    const copy=[...items];
    [copy[i],copy[j]]=[copy[j],copy[i]];
    return copy;
  }
  function moveColumn(i:number,j:number) {
    change({columns:swap(draft.columns,i,j),rows:draft.rows.map(r=>swap(r,i,j))});
  }
  const select=(chart:SizeChart)=>{
    if(dirty && !window.confirm("Bỏ các thay đổi chưa lưu trong bảng này?")) return;
    setTable("");set(edit(chart));setAliases(chart.aliases.join(", "));mark(false);
  };
  const change=(part:Partial<SizeChart>)=>{set(prev=>({...prev,...part}));mark(true)};
  const save=trpc.catalogAdmin.saveSizeChart.useMutation({
    onSuccess: async chart=>{
      await Promise.all([utils.catalogAdmin.sizeCharts.invalidate(),utils.store.productBySlug.invalidate(),utils.store.products.invalidate()]);
      set(chart);setAliases(chart.aliases.join(", "));setTable("");mark(false);toast.success("Đã lưu bảng "+chart.label+" cho các áo dùng bảng này.");
    },
    onError:e=>toast.error(e.message),
  });
  function submit(e:React.FormEvent) {
    e.preventDefault();
    const next=withBrandAlias({...draft,label:draft.label.trim(),id:draft.id||"brand-"+sizeWords(draft.label).replace(/ /g,"-"),
      aliases:aliases.split(/[,;\n]/).map(a=>a.trim()).filter(Boolean),
      columns:draft.columns.map(c=>c.trim()), rows:draft.rows.map(row=>row.map((x,i)=>i===0?x.trim().toUpperCase():x.trim()))},previous);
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
          <label>Tên phiên bản hoặc hãng<input className={field} required maxLength={48} disabled={!!draft.id&&!isBrand(draft)} value={draft.label} onChange={e=>change({label:e.target.value})}/></label>
          <label>Từ khóa nhận diện thêm, cách nhau bằng dấu phẩy
            <input className={field} value={aliases} onChange={e=>{setAliases(e.target.value);mark(true)}} placeholder="Tên khác của hãng hoặc phiên bản"/></label>
        </div>
        {previous && previous.label!==draft.label.trim() && <p className="rounded bg-amber-50 p-2">Tên cũ “{previous.label}” sẽ được giữ làm từ khóa. Các áo đang dùng bảng này vẫn dùng cùng bảng sau khi lưu.</p>}
        <div className="flex flex-wrap gap-2">
          <button type="button" className={action} disabled={!draft.id} onClick={()=>{
            set({...draft,id:"",label:"",aliases:[],note:""});setAliases("");setTable("");mark(true);
          }}>Nhân bản số đo cho hãng mới</button>
          <select aria-label="Sao chép số đo từ bảng khác" value="" className={action+" max-w-full"} onChange={e=>{
            const other=charts.find(c=>c.id===e.target.value);
            if(other && window.confirm("Thay số đo đang soạn bằng bảng "+other.label+"? Tên hãng và ghi chú vẫn giữ nguyên."))
              change({columns:other.columns,rows:other.rows});
          }}>
            <option value="">Lấy số đo từ bảng khác…</option>
            {charts.filter(c=>c.id!==draft.id && c.rows.length).map(c=><option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
          <button type="button" className={action} disabled={!dirty} onClick={()=>select(previous??blank())}>Bỏ chỉnh sửa</button>
        </div>
        <details className="space-y-2 rounded-lg border p-3">
          <summary className="cursor-pointer font-semibold">Nhập hoặc sao chép cả bảng Excel</summary>
          <p>Chọn cả tiêu đề và số đo rồi dán vào đây. Ô đầu ghi Size. Mỗi bảng tối đa 24 size và 10 cột.</p>
          <label className="flex gap-2"><input type="checkbox" checked={horizontal} onChange={e=>setHorizontal(e.target.checked)}/>Size nằm ngang ở hàng đầu như bảng AMAC</label>
          <textarea rows={4} aria-label="Dữ liệu Excel" className={field+" whitespace-pre font-mono"} value={table} onChange={e=>setTable(e.target.value)} />
          <div className="flex flex-wrap gap-2">
            <button type="button" className={action} disabled={!table.trim()} onClick={()=>{
              try {change(pastedSizes(table,horizontal));setTable("");toast.success("Đã nhập vào bản nháp. Kiểm tra trước khi lưu.");}
              catch(err){toast.error((err as Error).message)}
            }}>Đưa vào bản nháp</button>
            <button type="button" className={action} onClick={async()=>{
              const value=[draft.columns,...draft.rows].map(row=>row.join("\t")).join("\n");
              try {await navigator.clipboard.writeText(value);toast.success("Đã sao chép để dán vào Excel.");}
              catch {setHorizontal(false);setTable(value);toast.info("Chọn và sao chép nội dung trong ô trên.");}
            }}>Sao chép sang Excel</button>
          </div>
        </details>
        <p className="text-xs text-slate-600">Ghi đơn vị ở đầu cột. Có thể dán nhiều ô từ Excel vào ô đầu tiên.</p>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead><tr>{draft.columns.map((name,j)=><th className="min-w-[110px] bg-slate-100 p-1" key={j}>
              {j>0 && draft.columns.length>2 && <div className="flex justify-between">
                <button type="button" className="px-3 py-1 disabled:opacity-25" disabled={j===1} aria-label={"Chuyển "+name+" sang trái"} onClick={()=>moveColumn(j,j-1)}>←</button>
                <button type="button" className="px-3 py-1 disabled:opacity-25" disabled={j===draft.columns.length-1} aria-label={"Chuyển "+name+" sang phải"} onClick={()=>moveColumn(j,j+1)}>→</button>
              </div>}
              {j===0?"Size":<div className="flex items-center"><input required className={field} maxLength={48} value={name} aria-label={"Tên cột "+(j+1)}
                onChange={e=>change({columns:draft.columns.map((v,k)=>k===j?e.target.value:v)})}/>
                <button type="button" className="p-2" aria-label={"Bỏ cột "+name} disabled={draft.columns.length<=2}
                  onClick={()=>change({columns:draft.columns.filter((_,k)=>j!==k),rows:draft.rows.map(r=>r.filter((_,k)=>k!==j))})}><X size={15}/></button></div>}
            </th>)}<th/></tr></thead>
            <tbody>{draft.rows.map((row,i)=><tr key={i}>{row.map((cell,j)=><td className="p-1" key={j}>
              <input required maxLength={40} className={field} value={cell} onPaste={e=>pasteTable(e,i,j)}
                aria-label={"Dòng "+(i+1)+" · "+draft.columns[j]}
                onChange={e=>change({rows:draft.rows.map((r,n)=>i===n?r.map((v,k)=>k===j?e.target.value:v):r)})}/>
            </td>)}<td className="whitespace-nowrap">
              <button type="button" className="p-2 disabled:opacity-25" disabled={!i} aria-label={"Chuyển size "+row[0]+" lên"} onClick={()=>change({rows:swap(draft.rows,i,i-1)})}>↑</button>
              <button type="button" className="p-2 disabled:opacity-25" disabled={i===draft.rows.length-1} aria-label={"Chuyển size "+row[0]+" xuống"} onClick={()=>change({rows:swap(draft.rows,i,i+1)})}>↓</button>
              <button type="button" className="p-2" aria-label={"Bỏ dòng "+(i+1)} disabled={draft.rows.length===1}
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
