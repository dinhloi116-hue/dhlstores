import { trpc } from "@/lib/trpc";
import { fileDownloadUrl } from "@shared/digital-payment";

type Product = { id:number; type:string; name:string; fileUrl?:string|null; isActive?:boolean };

export default function PayPalConnection({products}:{products:Product[]}) {
  const mode=trpc.store.paypalAvailability.useQuery(undefined,{staleTime:0});
  const check=trpc.store.paypalConnection.useMutation({onSuccess:()=>{void mode.refetch();}});
  const missing=products.filter(p=>p.isActive!==false && p.type==="digital" && !fileDownloadUrl(p.fileUrl));
  const result=check.data;
  const state=check.isPending ? "Đang kết nối với PayPal…"
    : check.isError || mode.isError ? "Chưa kiểm tra được. Vui lòng thử lại."
    : !mode.data ? "Đang đọc cấu hình…"
    : mode.data.mode==="invoice" ? "Chưa có đủ hai mã Live. Shop đang dùng hóa đơn thủ công."
    : mode.data.mode==="sandbox" ? "Đang thử nghiệm với Sandbox."
    : result?.connected && result.mode==="live" ? "Đã xác thực PayPal Live. Đơn mới sẽ tự mở file sau khi PayPal xác nhận đủ tiền."
    : result && !result.connected ? "Xác thực chưa thành công. Kiểm tra lại hai mã Live cùng ứng dụng và thử lại."
    : "Đã có hai mã Live. Bấm kiểm tra để xác minh kết nối.";
  return <section className="mx-5 mt-5 space-y-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-800">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="space-y-1">
        <h3 className="font-extrabold text-blue-950">PayPal · Sản phẩm số</h3>
        <p role="status">{state}</p>
      </div>
      <button type="button" disabled={check.isPending} onClick={()=>check.mutate()}
        className="min-h-10 rounded-lg bg-[#123870] px-4 font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
        Kiểm tra kết nối
      </button>
    </div>
    {missing.length>0 && <details className="rounded-lg border border-amber-200 bg-amber-50 p-3">
      <summary className="cursor-pointer font-semibold text-amber-950">{missing.length} sản phẩm cần bổ sung đường dẫn tải</summary>
      <p className="mt-2">Mở sản phẩm để tải file hoặc điền liên kết HTTPS trước khi nhận tiền tự động.</p>
      <ul className="mt-2 max-h-48 space-y-2 overflow-y-auto">{missing.map(p=>
        <li key={p.id}><a className="font-semibold text-blue-800 underline" href={"/admin?editProduct="+p.id}>{p.name}</a></li>)}</ul>
    </details>}
    <details className="border-t border-slate-200 pt-2 text-xs leading-relaxed">
      <summary className="cursor-pointer font-bold text-blue-800">Cách bật PayPal tự động</summary>
      <ol className="mt-2 list-decimal space-y-2 pl-4">
        <li>Vào <a className="font-semibold underline" target="_blank" rel="noopener noreferrer" href="https://developer.paypal.com/dashboard/applications/live">PayPal Developer</a> bằng tài khoản nhận tiền. Trong Apps &amp; Credentials, chọn Live, mở hoặc tạo ứng dụng Merchant của shop.</li>
        <li>Trong <a className="font-semibold underline" target="_blank" rel="noopener noreferrer" href="https://dashboard.render.com/web/srv-dagqbfijnfac73dcjj0g/env">Render Environment</a>, thêm Client ID vào <code className="break-all">PAYPAL_LIVE_CLIENT_ID</code> và Secret vào <code className="break-all">PAYPAL_LIVE_CLIENT_SECRET</code>. Chọn Save and deploy.</li>
        <li>Sau khi triển khai, tải lại trang và bấm Kiểm tra kết nối. Thao tác này chỉ xác thực ứng dụng, không thu tiền. Giữ kín Secret.</li>
      </ol>
    </details>
  </section>;
}
