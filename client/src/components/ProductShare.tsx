import { useRef, useState } from "react";
import { Check, Copy, Download, Share2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { getPublicImageUrl } from "@/lib/image";
import { productShareImage, productShareUrl, retroSlug } from "../../../shared/product-share";

type Props = { slug: string; name: string; image?: string | null; vi: boolean; compact?: boolean };

export function ProductShare({slug, name, image, vi, compact}: Props) {
  const [status, setStatus] = useState<"copied" | "select" | "failed" | "">("");
  const field = useRef<HTMLInputElement>(null);
  const url = productShareUrl(slug);
  const cover = productShareImage(slug, getPublicImageUrl(image));
  const label = vi ? "Chia sẻ" : "Share";
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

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
      await navigator.share({ title: name, url });
    } catch (error) {
      if (!(error instanceof Error && error.name === "AbortError")) setStatus("failed");
    }
  }

  return <Dialog onOpenChange={() => setStatus("")}>
    <DialogTrigger asChild>
      <button type="button" aria-label={label+" "+name} title={label}
        className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white font-bold text-blue-700 transition hover:border-blue-300 hover:bg-blue-50 focus-visible:ring-2 focus-visible:ring-blue-500 ${compact ? "size-9" : "min-h-10 px-3 text-sm"}`}>
        <Share2 className="size-4" aria-hidden="true" />{!compact && label}
      </button>
    </DialogTrigger>
    <DialogContent className="grid-cols-[minmax(0,1fr)] max-h-[90dvh] max-w-[calc(100vw-2rem)] gap-4 overflow-y-auto rounded-2xl bg-white p-5 text-slate-950 sm:max-w-sm">
      <DialogTitle className="pr-8">{vi ? "Chia sẻ sản phẩm" : "Share product"}</DialogTitle>
      <div className="min-w-0 overflow-hidden rounded-xl border border-slate-200">
        {cover && <img src={cover} alt={name} className="mx-auto block aspect-square max-h-[36dvh] w-full object-contain" onError={e => { e.currentTarget.style.display = "none"; }} />}
        <DialogDescription className="px-3 py-3 text-sm font-bold leading-snug text-slate-900">{name}</DialogDescription>
      </div>
      <input ref={field} readOnly aria-label={vi ? "Link sản phẩm" : "Product link"} value={url} onFocus={e => e.currentTarget.select()}
        className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-base text-slate-700 sm:text-sm" />
      <button type="button" onClick={copy} className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-700 px-3 text-sm font-bold text-white hover:bg-blue-800">
        {status === "copied" ? <Check className="size-4"/> : <Copy className="size-4"/>}
        <span aria-live="polite">{status === "copied" ? (vi ? "Đã sao chép link" : "Link copied") : (vi ? "Sao chép link" : "Copy link")}</span>
      </button>
      {canShare && <button type="button" onClick={share} className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-blue-200 text-sm font-bold text-blue-700 hover:bg-blue-50">
        <Share2 className="size-4"/>{vi ? "Chia sẻ qua ứng dụng" : "Share via app"}
      </button>}
      {status === "select" && <p role="status" className="text-sm">{vi ? "Hãy sao chép đường dẫn đã chọn ở trên." : "Copy the selected link above."}</p>}
      {status === "failed" && <p role="status" className="text-sm">{vi ? "Không mở được ứng dụng. Hãy dùng nút Sao chép link." : "Sharing unavailable. Use Copy link instead."}</p>}
      {slug === retroSlug && <a href={cover} download="DHL-Retro-9.jpg" className="flex min-h-10 items-center justify-center gap-2 text-sm font-semibold text-slate-700 hover:underline">
        <Download className="size-4"/>{vi ? "Tải ảnh đại diện" : "Download cover"}
      </a>}
    </DialogContent>
  </Dialog>;
}
