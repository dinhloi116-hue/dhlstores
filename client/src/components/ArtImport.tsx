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
  const replace=trpc.catalogAdmin.changeDelivery.useMutation({retry:false,gcTime:0});
  const [selected,setSelected]=useState(""),[link,setLink]=useState("");
  const [local,setLocal]=useState<File|null>(null);
  const [uploading,setUploading]=useState(false);
  const [message,setMessage]=useState("");
  const [filter,setFilter]=useState("");
  const chosen=delivery.data?.find(d=>d.sku===selected);
  function clearDelivery(){
    setSelected("");setLink("");setLocal(null);setMessage("");delivery.reset();replace.reset();
  }
  async function applyDelivery(restore=false) {
    const productId=delivery.variables?.productId;
    if(uploading || !productId || !chosen?.url || (!restore && !link.trim() && !local))return;
    const note=restore?"Khôi phục tệp gốc cho ":"Đổi tệp giao cho ";
    if(!window.confirm(note+chosen.sku+"? Áp dụng cả cho đơn đã thanh toán còn hạn khi khách mở lại trang tải."))return;
    setUploading(true);setMessage("");
    try {
      let source:string|null=restore?null:link.trim();
      if(!restore && local){
        if(local.size>18_000_000 || !local.name.toLowerCase().endsWith(".zip"))throw Error("Chọn một ZIP tối đa 18 MB.");
        source=await new Promise<string>((resolve,reject)=>{
          const reader=new FileReader();
          reader.onload=()=>resolve(String(reader.result).split(",")[1]);
          reader.onerror=()=>reject(Error("Không thể đọc tệp đã chọn."));
          reader.readAsDataURL(local);
        });
      }
      const result=await replace.mutateAsync({productId,sku:chosen.sku,current:chosen.url,source});
      setMessage(restore?"Đã khôi phục tệp gốc của "+result.sku:"Đã thay ZIP cho "+result.sku+" · "+result.names.join(" · "));
      setLocal(null);setLink("");
      delivery.mutate({productId});
    } catch(err) {setMessage(err instanceof Error?err.message:"Chưa thay đổi tệp.");}
    finally {replace.reset();setUploading(false);}
  }
  const save=trpc.catalogAdmin.importDesigns.useMutation({retry:false,gcTime:0});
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
  const editions=current?.artKind.mode==="edition";
  const links=editions || current?.artKind.mode==="links";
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
  return <details className="my-3 rounded-xl border border-slate-200 bg-white p-4 text-sm">
    <summary className="cursor-pointer font-bold">SKU digital và tệp giao cho khách · {products.filter(p=>p.artCount).length} sản phẩm đang bán lẻ</summary>
    <p className="my-3">25.000 ₫ / $1.50 mỗi hình. Chọn từ 2 hình trong cùng sản phẩm giảm 10%. Trọn bộ từ 2 hình giảm 30%. Mỗi định dạng của cùng hình vào chung một SKU.</p>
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
        {editions && <p>Nhập đủ từng SKU đã kiểm tra. Font 65.000 ₫ / $3.99 mỗi màu. Tên số 25.000 ₫ / $1.50 mỗi cầu thủ. Mỗi mã dùng một file riêng.</p>}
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
            placeholder={editions?"Một dòng cho mỗi mã, gồm SKU, phím Tab và link Drive riêng":links?"M01 - Tên hình, phím Tab, link Drive riêng của hình. Mỗi hình một dòng.":"Link Drive của ZIP hoặc nội dung ZIP dạng Base64"}
            value={source} onChange={e=>setSource(e.target.value)} />
        </>}
        <button type="button" disabled={!size || (links && !source)} className="w-fit rounded bg-blue-700 px-3 py-2 font-bold text-white" onClick={()=>run([current])}>Tạo {size} SKU và áp giá lẻ</button>
      </div>}
    </fieldset>
    <div className="mt-4 border-t pt-3">
      <h3 className="mb-2 font-bold">Tệp giao riêng cho từng SKU</h3>
      <input aria-label="Tìm bộ digital" type="search" className="mb-2 w-full rounded border p-2" placeholder="Tìm sản phẩm theo tên hoặc SKU" value={filter} disabled={uploading||delivery.isPending}
        onChange={e=>{setFilter(e.target.value);clearDelivery()}}/>
      <label className="font-medium">Chọn bộ
        <select aria-label="Xem tệp giao theo bộ" className="ml-2 max-w-full rounded border p-2" disabled={delivery.isPending||uploading}
          value={delivery.variables?.productId||0}
          onChange={e=>{clearDelivery(); if(+e.target.value) delivery.mutate({productId:+e.target.value});}}>
          <option value={0}>Ẩn liên kết tải</option>
          {products.filter(p=>p.artCount && (p.sku+" "+p.name).toLowerCase().includes(filter.trim().toLowerCase())).map(p=><option key={p.id} value={p.id}>{p.sku} · {p.artCount} SKU · {p.name}</option>)}
        </select>
      </label>
      {message && <p role="status" className="my-2 break-words rounded bg-slate-50 p-3">{message}</p>}
      {delivery.isError && <p role="alert">{delivery.error.message}</p>}
      {delivery.data && <div>
        <p className="my-2 text-amber-900">Chỉ dùng trong phần giao tệp sau thanh toán. Giữ kín các liên kết này.</p>
        <fieldset disabled={uploading} className="mb-3 grid min-w-0 gap-3 rounded-lg border p-3">
          <select aria-label="Chọn SKU cần đổi tệp" className="min-w-0 max-w-full rounded border p-2" value={selected} onChange={e=>{setSelected(e.target.value);setMessage("");setLocal(null);setLink("")}}>
            <option value="">Chọn mã để xem, thay ZIP hoặc khôi phục</option>
            {delivery.data.map(d=><option key={d.sku} value={d.sku}>{d.sku} · {d.name}{d.custom?" · Đã thay ZIP":""}</option>)}
          </select>
          {chosen && <div key={chosen.sku} className="grid min-w-0 gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong>{chosen.sku} · {chosen.custom?"Bản tùy chỉnh":"Bản gốc"}</strong>
              {chosen.url && <a className="text-blue-800 underline" href={chosen.url} target="_blank" rel="noreferrer">Mở tệp đang giao</a>}
            </div>
            <p>Chọn ZIP trên máy hoặc dán liên kết một ZIP trên Drive, tối đa 18 MB. Giữ tên các tệp trong ZIP theo bản gốc. Với font màu, cần đủ SVG, PDF, EPS và TTF đi kèm.</p>
            <input type="file" accept=".zip" className="max-w-full" aria-label="Tệp ZIP thay thế" onChange={e=>{setLocal(e.target.files?.[0]??null);setLink("")}}/>
            {!local && <input aria-label="Liên kết ZIP riêng" type="url" className="min-w-0 rounded border p-2" placeholder="Liên kết Drive của đúng SKU" value={link} onChange={e=>setLink(e.target.value)}/>}
            <p className="text-xs text-slate-600">Web lưu một bản riêng để giao cho khách. Các đơn còn hạn tải sẽ nhận bản mới khi mở lại trang tải. Tệp gốc được giữ để khôi phục.</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="rounded bg-blue-800 px-4 py-2 text-white disabled:opacity-50" disabled={!chosen.url||(!link.trim()&&!local)} onClick={()=>applyDelivery()}>{uploading?"Đang kiểm tra…":"Kiểm tra và thay ZIP"}</button>
              {chosen.custom && <button className="rounded border px-4 py-2" type="button" onClick={()=>applyDelivery(true)}>Khôi phục tệp gốc</button>}
            </div>
          </div>}
        </fieldset>
        <details><summary className="mb-2 cursor-pointer">Xem danh sách liên kết trong bộ</summary>
        <textarea aria-label="Tệp giao cho khách" className="w-full border p-2 text-xs" rows={6} readOnly
          value={delivery.data.map(d=>[d.sku,d.name,d.url].join("\t")).join("\n")}/>
        </details>
        <button type="button" className="mt-2 underline" disabled={uploading} onClick={clearDelivery}>Ẩn liên kết tải</button>
      </div>}
    </div>
    <div role="status" className="mt-2 whitespace-pre-wrap break-words">{report.join("\n")}</div>
  </details>
}
