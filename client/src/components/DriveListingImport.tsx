import DriveBatch from "./DriveBatch";
import { useState } from "react";
import { FolderOpen, Upload, ArrowRight } from "lucide-react";
import type { inferRouterOutputs } from "@trpc/server";
import type { AppRouter } from "../../../server/routers";
import { trpc } from "@/lib/trpc";

type Preview=inferRouterOutputs<AppRouter>["catalogAdmin"]["previewDrive"];
const field="mt-1.5 block h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal focus:border-blue-600";
const action="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-50";

export default function DriveListingImport({apply,editExisting}:{apply:(preview:Preview)=>void;editExisting:(id:number)=>void}) {
  const [folderUrl,folder]=useState("");
  const [fileUrl,file]=useState("");
  const [warning,error]=useState("");
  const preview=trpc.catalogAdmin.previewDrive.useMutation({retry:false,gcTime:0});
  const row=preview.data;
  const clear=()=>{preview.reset();error("");};
  async function upload(input:HTMLInputElement) {
    const selected=input.files?.[0];
    if(!selected)return;
    input.value="";
    clear();
    try {
      if (selected.size>200000) throw Error();
      const data=JSON.parse(await selected.text());
      if(data?.prepared?.format!=="dhl-drive-1" || typeof data.folderUrl!=="string" || typeof data.fileUrl!=="string") throw Error();
      folder(data.folderUrl);file(data.fileUrl);
      preview.mutate({folderUrl:data.folderUrl,fileUrl:data.fileUrl,prepared:data.prepared});
    } catch {error("Chọn đúng tệp .json do Dot chuẩn bị cho sản phẩm này.");}
  }
  return <div className="rounded-2xl border border-blue-200 bg-white p-4 text-sm text-slate-900 shadow-sm sm:p-5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="flex items-center gap-2 text-lg font-bold"><FolderOpen className="size-5 text-blue-700"/>Nhập sản phẩm số từ Drive</h2>
      <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 font-semibold text-blue-800 hover:bg-blue-50 focus-within:ring-2">
        <Upload className="size-4"/>Mở tệp nhập của Dot
        <input type="file" accept=".json,application/json" className="sr-only" onChange={e=>void upload(e.currentTarget)} disabled={preview.isPending}/>
      </label>
    </div>
    <p className="mt-1 text-sm leading-6 text-slate-600">Dùng thư mục có “Ảnh đăng bán” và tệp “Thong_tin_dang_ban…txt”. Link thứ hai trỏ tới file giao cho khách. Không cần tải ZIP lên web.</p>
    <form className="mt-4 grid items-end gap-3 md:grid-cols-[1fr_1fr_auto]" onSubmit={e=>{e.preventDefault();clear();preview.mutate({folderUrl,fileUrl});}}>
      <label className="min-w-0 font-semibold">1. Thư mục sản phẩm
        <input type="url" className={field} required value={folderUrl} onChange={e=>{clear();folder(e.target.value);}} disabled={preview.isPending} placeholder="Dán link thư mục Google Drive"/>
      </label>
      <label className="min-w-0 font-semibold">2. File tải sau thanh toán
        <input type="url" className={field} required value={fileUrl} onChange={e=>{clear();file(e.target.value);}} disabled={preview.isPending} placeholder="Dán link ZIP hoặc file thiết kế"/>
      </label>
      <button className={action} disabled={preview.isPending}>{preview.isPending?"Đang đọc Drive…":"Xem trước"}</button>
    </form>
    <p className="mt-2 text-xs leading-5 text-slate-600">Xem trước chưa đăng bán. Kiểm tra khách mở được link file. Không chia sẻ công khai thư mục gốc chứa tài liệu nội bộ.</p>
    <DriveBatch />
    {(warning||preview.error)&&<p role="alert" className="mt-2 rounded-lg bg-amber-50 p-3 text-amber-950">{warning||(preview.error!.message.startsWith("[")?"Dữ liệu không đúng mẫu. Kiểm tra lại hai link hoặc tệp nhập.":preview.error!.message)}</p>}
    {row&&<div className="mt-4 space-y-3 border-t pt-4">
      <h3 className="text-base font-bold">{row.name}</h3>
      <p>{row.sku||"Thiếu SKU"} · {row.price?Number(row.price).toLocaleString("vi-VN")+" ₫":"Cần điền giá"} {row.priceUsd&&"· $"+row.priceUsd+" USD"} · {row.gallery.length} ảnh</p>
      <div className="flex gap-2 overflow-x-auto pb-1">{row.gallery.map((url,i)=><img key={url} loading="lazy" alt={i?"Ảnh "+(i+1):"Ảnh bìa"} src={url} referrerPolicy="no-referrer" className="size-20 shrink-0 rounded-lg border object-contain"/>)}</div>
      <div className="break-words text-sm">Tệp giao khách · <a className="text-blue-800 underline" href={row.fileUrl} target="_blank" rel="noopener noreferrer">{row.downloadName}</a> {row.fileSize}</div>
      {row.existingId?<div className="space-y-2"><p className="font-semibold text-amber-800">Đã có sản phẩm trùng SKU, slug hoặc link tải · {row.existingName}</p>
        <button className={action} onClick={()=>editExisting(row.existingId!)}>Mở sản phẩm có sẵn</button></div>:<>
        {(!row.description||!row.price||!row.sku||!row.categoryId)&&<p className="text-amber-900">Thông tin còn thiếu. Điền tên, mô tả, danh mục, SKU và giá trong biểu mẫu trước khi lưu.</p>}
        <button className={action} onClick={()=>apply(row)}>Điền vào biểu mẫu mới <ArrowRight className="size-4"/></button>
        <p className="text-xs text-slate-600">Nội dung đang soạn ở cột 3 sẽ được thay thế. Sản phẩm mặc định ở chế độ nháp.</p>
      </>}
    </div>}
  </div>;
}
