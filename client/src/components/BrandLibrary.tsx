import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { isBrand, sizeWords, titleMatches, type SizeChart } from "@shared/size-charts";

const field="mt-1 block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal text-slate-900";
const secondary="min-h-10 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold hover:border-blue-600";

export default function BrandLibrary({charts,edit,back}:{
  charts: SizeChart[];
  edit:(id:string)=>void;
  back:()=>void;
}) {
  const [label,setLabel]=useState("");
  const [aliases,setAliases]=useState("");
  const [example,setExample]=useState("");
  const [search,setSearch]=useState("");
  const utils=trpc.useUtils();
  const add=trpc.catalogAdmin.createBrand.useMutation({
    onSuccess:async chart=>{
      utils.catalogAdmin.sizeCharts.setData(undefined,prev=>[...(prev??[]).filter(c=>c.id!==chart.id),chart]);
      await Promise.all([utils.catalogAdmin.sizeCharts.invalidate(),utils.store.productBySlug.invalidate(),utils.store.products.invalidate()]);
      toast.success("Đã lưu hãng "+chart.label+". Có thể bổ sung số đo sau.");
      setLabel("");setAliases("");setSearch("");
      edit(chart.id);
    },
    onError:err=>toast.error(err.message)
  });
  const brands=charts.filter(isBrand);
  const matches=titleMatches({name:example},brands);
  const filtered=brands.filter(c=>sizeWords([c.label,...c.aliases].join(" ")).includes(sizeWords(search)))
    .sort((x,y)=>x.label.localeCompare(y.label,"vi"));
  function submit(e:FormEvent) {
    e.preventDefault();
    if(!add.isPending) add.mutate({label:label.trim(),aliases:aliases.split(/[,;\n]/).map(t=>t.trim()).filter(Boolean)});
  }
  return <section className="space-y-5 rounded-xl border bg-white p-4 text-sm text-slate-900 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-xl font-bold">Hãng và bảng size</h2>
      <button type="button" className={secondary} onClick={back}>Về sản phẩm</button>
    </div>
    <div className="grid gap-6 lg:grid-cols-[minmax(260px,1fr)_minmax(320px,1.6fr)]">
      <div className="space-y-5">
        <form onSubmit={submit} className="rounded-xl border bg-slate-50 p-4">
          <fieldset disabled={add.isPending} className="grid min-w-0 gap-3 font-semibold">
            <legend className="mb-3 text-base font-bold">Thêm hãng</legend>
            <label>Tên hãng<input required maxLength={48} className={field} value={label}
              onChange={e=>setLabel(e.target.value)} placeholder="Tên in trên nhãn áo"/></label>
            <label>Tên viết tắt hoặc tên khác<input className={field} value={aliases}
              onChange={e=>setAliases(e.target.value)} placeholder="Cách nhau bằng dấu phẩy"/></label>
            <p className="font-normal leading-5 text-slate-600">Lưu hãng trước rồi điền bảng size. Khi có số đo, áo mang tên hãng sẽ tự dùng bảng đó.</p>
            <button type="submit" className="min-h-11 rounded-lg bg-sky-800 px-3 py-2 font-bold text-white disabled:opacity-60">
              {add.isPending?"Đang lưu…":"Lưu hãng và mở bảng size"}</button>
          </fieldset>
        </form>
        <label className="block font-semibold">Thử nhận diện tên sản phẩm
          <input className={field} value={example} onChange={e=>setExample(e.target.value)} placeholder="Ví dụ, Áo HD sân nhà"/>
        </label>
        {example.trim() && <p role="status" className="rounded-lg bg-sky-50 p-3">
          {matches.length>1?"Có nhiều hãng. Kiểm tra lại tên áo.":!matches.length?"Chưa nhận diện được hãng.":
          matches[0].label+(matches[0].rows.length?" · Tự gắn bảng "+matches[0].rows.length+" size":" · Chờ nhập số đo")}</p>}
      </div>
      <div>
        <label className="block font-semibold">Hãng đã lưu ({brands.length})
          <input type="search" value={search} onChange={e=>setSearch(e.target.value)} className={field} placeholder="Tìm hãng hoặc tên viết tắt"/>
        </label>
        <ul className="mt-2 divide-y">
          {filtered.map(c=><li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="min-w-0 flex-1 break-words">
              <b className="text-base">{c.label}</b>
              <span className={c.rows.length?"ml-2 text-emerald-800":"ml-2 text-amber-800"}>{c.rows.length?c.rows.length+" size":"Chờ số đo"}</span>
              {!!c.aliases.length && <p className="mt-1 text-slate-600">{c.aliases.join(", ")}</p>}
            </div>
            <button type="button" className={secondary} onClick={()=>edit(c.id)}>{c.rows.length?"Sửa bảng size":"Nhập số đo"}</button>
          </li>)}
        </ul>
        {!filtered.length && <p className="py-4 text-slate-600">Không tìm thấy hãng phù hợp.</p>}
      </div>
    </div>
  </section>
}
