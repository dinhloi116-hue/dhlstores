import { useEffect, useRef, useState } from "react";
import { Check, Copy, Download, Share2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { sharePreview } from "../../../shared/product-share";

type Props = {
  slug:string; name:string; image?:string|null; gallery?:readonly string[];
  vi:boolean; compact?:boolean;
};

export function ProductShare({slug, name, image, gallery, vi, compact}: Props) {
  const [open,setOpen]=useState(false);
  const [status, setStatus] = useState<"copied" | "select" | "failed" | "">("");
  const [failedCover,setFailedCover]=useState(false);
  const [prepared,setPrepared]=useState<{path:string; file:File|null}>();
  const field = useRef<HTMLInputElement>(null);
  const [englishLink,setEnglishLink] = useState(!vi);
  const {url:baseUrl,original,path} = sharePreview(slug,image,gallery);
  const url=englishLink ? baseUrl+"&lang=en" : baseUrl;
  const label = vi ? "Chia sẻ" : "Share";
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";
  const supportsFiles = canShare && typeof navigator.canShare==="function" && !!original;
  const fileName = "DHL-" + slug + ".jpg";
  const attached = prepared?.path===path ? prepared.file : null;
  const preparing=supportsFiles && !failedCover && prepared?.path!==path;

  // Prepare the file while the dialog is open. Native share must run in the click itself.
  useEffect(()=>{
    if (!open || !supportsFiles) return;
    const controller = new AbortController();
    const timer = window.setTimeout(()=>controller.abort(),8500);
    let disposed=false;
    async function load() {
      let file:File|null=null;
      try {
        const response=await fetch(path,{signal:controller.signal});
        if(response.ok && response.headers.get("content-type")?.startsWith("image/jpeg")) {
          const blob=await response.blob();
          const photo=new File([blob],fileName,{type:"image/jpeg"});
          if (blob.size && navigator.canShare({files:[photo],url,title:name})) file=photo;
        }
      } catch { /* Link sharing stays available on platforms without file support. */ }
      finally {
        clearTimeout(timer);
        if(!disposed) setPrepared({path,file});
      }
    }
    void load();
    return ()=>{disposed=true;clearTimeout(timer);controller.abort();};
  },[open,supportsFiles,path,fileName,url,name]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch {
      field.current?.focus();
      field.current?.select();
      setStatus("select");
    }
  }

  async function share() {
    setStatus("");
    try {
      await navigator.share(attached ? { title:name, url, files:[attached] } : { title:name, url });
    } catch (error) {
      if ((error as Error)?.name === "AbortError") return;
      setPrepared({path,file:null});
      setStatus("failed");
    }
  }

  return <Dialog open={open} onOpenChange={value=>{
    setOpen(value);if(value)setEnglishLink(!vi);setStatus("");setFailedCover(false);
    if(!value) setPrepared(undefined);
  }}>
    <DialogTrigger asChild>
      <button type="button" aria-label={label+" "+name} title={label}
        className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white font-bold text-blue-700 transition hover:border-blue-300 hover:bg-blue-50 focus-visible:ring-2 focus-visible:ring-blue-500 ${compact ? "size-9" : "min-h-10 px-3 text-sm"}`}>
        <Share2 className="size-4" aria-hidden="true" />{!compact && label}
      </button>
    </DialogTrigger>
    <DialogContent className="grid-cols-[minmax(0,1fr)] max-h-[92dvh] overflow-y-auto border-slate-200 bg-white p-5 text-slate-950 sm:max-w-sm">
      <DialogTitle className="pr-8">{vi ? "Chia sẻ sản phẩm" : "Share product"}</DialogTitle>
      <div className="overflow-hidden rounded-xl border border-slate-200">
        {original && <img src={failedCover ? original : path} alt={name}
          className="mx-auto block aspect-square max-h-[36dvh] w-full object-contain"
          onError={e=>{ if(!failedCover) setFailedCover(true); else e.currentTarget.hidden=true; }}/>}
        <div className="border-t border-slate-100 bg-slate-50 px-4 py-3">
          <p className="mb-1 text-xs font-medium text-slate-500">dhlstores.com</p>
          <DialogDescription className="text-sm font-bold leading-snug text-slate-900">{name}</DialogDescription>
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm font-semibold text-slate-800">
        <input type="checkbox" className="size-4 accent-blue-700" checked={englishLink}
          onChange={event=>{setEnglishLink(event.target.checked);setStatus("");}}/>
        {vi?"Link tiếng Anh cho khách quốc tế":"Open link in English"}
      </label>
      <input ref={field} readOnly aria-label={vi ? "Link sản phẩm" : "Product link"} value={url} onFocus={e => e.currentTarget.select()}
        className="w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600" />
      {canShare && <button type="button" onClick={share} disabled={preparing}
        className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-slate-900 px-3 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-60">
        <Share2 className="size-4"/>{preparing ? (vi?"Đang chuẩn bị ảnh…":"Preparing image…")
          : attached ? (vi?"Chia sẻ ảnh và link":"Share photo and link") : (vi?"Chia sẻ link":"Share link")}
      </button>}
      <div className="flex gap-2">
        <button type="button" onClick={copy}
          className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg border px-2 text-sm font-bold ${canShare?"border-slate-300 hover:bg-slate-50":"border-slate-900 bg-slate-900 text-white hover:bg-slate-800"}`}>
          {status==="copied"?<Check className="size-4"/>:<Copy className="size-4"/>}
          <span aria-live="polite">{status==="copied"?(vi?"Đã sao chép":"Copied"):(vi?"Sao chép link":"Copy link")}</span>
        </button>
        {original && !failedCover && <a href={path} download={fileName}
          className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 text-sm font-bold hover:bg-slate-50">
          <Download className="size-4"/>{vi ? "Tải ảnh" : "Save photo"}
        </a>}
      </div>
      {status==="select" && <p role="status" className="text-sm">{vi ? "Hãy sao chép đường dẫn đã chọn ở trên." : "Copy the selected link above."}</p>}
      {status==="failed" && <p role="status" className="text-sm">{vi ? "Chưa gửi được. Thử chia sẻ link hoặc tải ảnh để gửi riêng." : "Try sharing the link or saving the photo instead."}</p>}
    </DialogContent>
  </Dialog>;
}
