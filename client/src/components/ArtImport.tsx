import { useState } from "react";
import { DESIGN_CENTS, DESIGN_VND, designTotal } from "@shared/art-pricing";
import { trpc } from "@/lib/trpc";

type Product={id:number;sku?:string;name:string;type:string;isActive?:boolean;artCount?:number;artKind:{mode:string;count:number}};
export default function ArtImport({products,refresh}:{products:Product[];refresh:()=>void}) {
  const [id,pick]=useState(0), [num,count]=useState(0), [source,setSource]=useState("");
  const [busy,lock]=useState(false),[report,log]=useState<string[]>([]);
  const utils=trpc.useUtils();
  const [files,setFiles]=useState("");
  const publish=trpc.catalogAdmin.publishPrintSet.useMutation({retry:false,gcTime:0});
  const delivery=trpc.catalogAdmin.designDelivery.useMutation({retry:false,gcTime:0});
  const upgrade=trpc.catalogAdmin.refreshArtPreviews.useMutation({retry:false});
  const save=trpc.catalogAdmin.importDesigns.useMutation({retry:false});
  const eligible=products.filter(p=>p.type==="digital" && p.isActive && p.sku && !p.artCount &&
    (p.artKind.count || !/font|nameset|ttf|otf/i.test(p.name))).sort((a,b)=>b.artKind.count-a.artKind.count);
  const [manifest,setManifest]=useState("");
  const list=new Map<string,{count:number;digest:string;url?:string}>();
  for(const line of manifest.trim().split(/\r?\n/)) {
    const [sku,n,digest,url]=line.split("\t");
    if(/^[a-f0-9]{64}$/.test(digest) && +n>0 && +n<=50) list.set(sku,{count:+n,digest,url});
  }
  const batch=eligible.filter(p=>p.artKind.mode==="zip" && p.sku && list.has(p.sku));
  const current=eligible.find(p=>p.id===id);
  const links=current?.artKind.mode==="links";
  const size=current?.artKind.count || list.get(current?.sku||"")?.count || num;
  async function run(selected:Product[],multi=false) {
    if(busy) return;
    lock(true);
    const results:string[]=[];
    try {
      for(const p of selected) {
        log([...results,"Đang xử lý "+p.sku]);
        try {
          const check=list.get(p.sku!);
          const r=await save.mutateAsync({productId:p.id,sku:p.sku!,expected:p.artKind.count||check?.count||num,
            digest:check?.digest,source:multi?check?.url:source.trim()||check?.url});
          results.push("✓ "+r.sku+" · "+r.count+" hình");
        } catch(e) {results.push("× "+p.sku+" · "+(e instanceof Error?e.message:"Chưa cập nhật"));}
      }
      log(results);
      setSource("");
      pick(0);
      save.reset();
      utils.store.productVariants.invalidate();
      refresh();
    } finally {lock(false);}
  }
  async function refreshPhotos() {
    if(busy) return;
    lock(true);
    const results:string[]=[];
    let total=0, errors=0;
    try {
      for(const p of products.filter(p=>p.isActive && p.artCount && p.sku && p.artKind.mode==="zip")) {
        try {
          let done=0;
          for(;;) {
            log([...results,"Đang cập nhật "+p.sku+" · "+done+"/"+p.artCount]);
            const r=await upgrade.mutateAsync({productId:p.id,sku:p.sku!});
            done=r.hd;
            if(!r.remaining) break;
          }
          if(done) results.push("✓ "+p.sku+" · "+done+" ảnh HD");
          total+=done;
        } catch(e) {
          errors++;
          results.push("× "+p.sku+" · "+(e instanceof Error?e.message:"Vui lòng thử lại"));
        }
      }
      log([...results,"Tổng cộng "+total+" ảnh HD · "+errors+" bộ cần kiểm tra lại."]);
      utils.store.productVariants.invalidate();
      refresh();
    } finally {lock(false)}
  }
  return <details className="my-3 rounded-xl border border-slate-200 bg-white p-4 text-sm">
    <summary className="cursor-pointer font-bold">Tách SKU hình digital · {products.filter(p=>p.artCount).length} sản phẩm đang bán lẻ</summary>
    <p className="my-3">25.000 ₫ / $1.50 mỗi hình. Chọn từ 2 hình trong cùng sản phẩm giảm 10%. Trọn bộ từ 2 hình giảm 30%. Mỗi định dạng của cùng hình vào chung một SKU.</p>
    <button type="button" disabled={busy || publish.isPending} onClick={refreshPhotos}
      className="mb-2 rounded-lg border border-blue-800 px-3 py-2 font-semibold text-blue-900 disabled:opacity-50">
      Cập nhật ảnh nét cho tất cả SKU
    </button>
    <p className="mb-4 text-xs text-slate-600">Dựng lại ảnh thu nhỏ cũ từ file gốc, có watermark. Giữ nguyên tệp giao khách và các ảnh đã nâng cấp.</p>
    {!products.some(p=>p.sku==="LG-VOL01") && <fieldset disabled={busy || publish.isPending} className="mb-4 grid gap-2">
      <legend className="font-semibold">Los Gardelitos Vol. 01 · 6 hình · cả bộ {designTotal(DESIGN_VND,6,6).toLocaleString("vi-VN")} ₫ / ${(designTotal(DESIGN_CENTS,6,6)/100).toFixed(2)}</legend>
      <textarea aria-label="Tệp riêng LG-VOL01" spellCheck={false} rows={3} className="max-w-full rounded border p-2"
        placeholder="Link bộ gốc, tiếp theo là 6 link PNG từ 01 đến 06, mỗi dòng một link. Kiểm tra thứ tự trước khi đăng."
        value={files} onChange={e=>setFiles(e.target.value)} />
      <button type="button" className="w-fit rounded-lg bg-blue-800 px-4 py-2 text-white disabled:opacity-50" disabled={files.trim().split(/\r?\n/).length!==7}
        onClick={()=>publish.mutate({links:files.trim().split(/\r?\n/)},{onSuccess:r=>{setFiles("");log(["Đã đăng "+r.slug+" · "+r.count+" SKU"]);refresh();},
          onError:e=>log([e.message])})}>Kiểm tra và đăng LG-VOL01</button>
    </fieldset>}
    <fieldset disabled={busy} className="grid gap-3 disabled:opacity-60">
      <textarea className="max-w-full rounded border p-2" aria-label="Bảng đối chiếu ZIP" rows={2}
        placeholder="Dán bảng đối chiếu để tách nhiều bộ. Mỗi dòng gồm SKU, số hình, SHA-256 và link Drive tùy chọn, phân cách bằng Tab."
        spellCheck={false} value={manifest} onChange={e=>setManifest(e.target.value)}/>
      {!!batch.length && <button type="button" onClick={()=>run(batch,true)} className="w-fit rounded-lg bg-slate-800 px-4 py-2 text-white">Tách {batch.length} bộ patch đã đối chiếu và áp giá lẻ</button>}
      <select aria-label="Sản phẩm tách hình" value={id} className="min-w-0 max-w-full rounded border p-2" onChange={e=>{pick(+e.target.value);setSource("");count(0)}}>
        <option value={0}>Chọn sản phẩm digital để tách riêng</option>
        {eligible.map(p=><option key={p.id} value={p.id}>{p.sku} · {p.name}</option>)}
      </select>
      {current && <div key={current.id} className="grid gap-2">
        {!current.artKind.count && !list.has(current.sku||"") && <label>Số hình trong ZIP <input aria-label="Số hình" type="number" min={1} max={50} className="w-24 rounded border p-1" onChange={e=>count(+e.target.value)}/></label>}
        {current.artKind.mode!=="single" && <>
          {!links && <label>ZIP chứa file đánh số 01, 02… hoặc một thư mục cùng tên cho mỗi hình. Bỏ trống để đọc từ Drive. <input type="file" accept=".zip" onChange={async e=>{
            const f=e.target.files?.[0];
            if(!f) return;
            if(f.size>18000000){setSource("");log(["ZIP vượt 18 MB"]);return}
            const reader=new FileReader();
            reader.onload=()=>setSource(String(reader.result).split(",")[1]);
            reader.readAsDataURL(f);
          }}/></label>}
          <textarea aria-label="Nguồn tách hình" className="max-w-full rounded border p-2" rows={links?6:2} spellCheck={false}
            placeholder={links?"M01 - Tên hình, phím Tab, link Drive riêng của hình. Mỗi hình một dòng.":"Link Drive của ZIP hoặc nội dung ZIP dạng Base64"}
            value={source} onChange={e=>setSource(e.target.value)} />
        </>}
        <button type="button" disabled={!size || (links && !source)} className="w-fit rounded bg-blue-700 px-3 py-2 font-bold text-white" onClick={()=>run([current])}>Tạo {size} SKU và áp giá lẻ</button>
      </div>}
    </fieldset>
    <div className="mt-4 border-t pt-3">
      <label className="font-medium">Tệp giao riêng cho từng SKU
        <select aria-label="Xem tệp giao theo bộ" className="ml-2 max-w-full rounded border p-2" disabled={delivery.isPending}
          value={delivery.variables?.productId||0}
          onChange={e=>{delivery.reset(); if(+e.target.value) delivery.mutate({productId:+e.target.value});}}>
          <option value={0}>Ẩn liên kết tải</option>
          {products.filter(p=>p.artCount).map(p=><option key={p.id} value={p.id}>{p.sku} · {p.artCount} hình</option>)}
        </select>
      </label>
      {delivery.isError && <p role="alert">{delivery.error.message}</p>}
      {delivery.data && <div>
        <p className="my-2 text-amber-900">Chỉ dùng trong phần giao tệp sau thanh toán. Giữ kín các liên kết này.</p>
        <textarea aria-label="Tệp giao cho khách" className="w-full border p-2 text-xs" rows={6} readOnly
          value={delivery.data.map(d=>[d.sku,d.name,d.url].join("\t")).join("\n")}/>
        <button type="button" className="underline" onClick={()=>delivery.reset()}>Ẩn liên kết tải</button>
      </div>}
    </div>
    <div role="status" className="mt-2 whitespace-pre-wrap break-words">{report.join("\n")}</div>
  </details>
}
