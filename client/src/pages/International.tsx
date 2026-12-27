import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { CheckCircle2, Clock3, Download, RotateCw } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { getClientLanguage } from "@/lib/i18n";
import StoreLayout from "@/components/StoreLayout";
import { ShopContacts } from "@/components/ShopContacts";
import { fileDownloadUrl, isInvoice, invoiceUrl, paypalPrice, isPayPalMe, payPalMeUrl, payPalMeHandle, centVnd } from "@shared/digital-payment";

export default function International() {
  const [vi,setVi]=useState(()=>getClientLanguage()==="vi");
  useEffect(()=>{
    const sync=()=>setVi(getClientLanguage()==="vi");
    window.addEventListener("dhlstores-language-detected",sync);
    return ()=>window.removeEventListener("dhlstores-language-detected",sync);
  },[]);
  const params = new URLSearchParams(window.location.search);
  const orderId = Number(params.get("order"));
  const valid = Number.isSafeInteger(orderId) && orderId>0;
  const token = params.get("token");
  const cancelled = params.get("cancel")==="1";
  const utils = trpc.useUtils();
  const query = trpc.store.paymentStatus.useQuery({orderId},{
    enabled:valid, retry:false, refetchOnWindowFocus:true,
    refetchInterval:q=>{
      const current=q.state.data;
      if (current?.status!=="pending" || current.paymentStatus!=="pending") return false;
      // Check promptly during the return, then back off while the server reconciles.
      return !cancelled && !isInvoice(current.paymentMethod) && q.state.dataUpdateCount<12 ? 2000 : 8000;
    },
  });
  const order = query.data;
  const digital = order && !order.hasPhysicalItems && order.paymentMethod.startsWith("paypal_usd_");
  const paid = !!digital && order.paymentStatus==="paid";
  const pending = !!digital && order.status==="pending" && order.paymentStatus==="pending";
  const invoice = !!order && isInvoice(order.paymentMethod);
  const direct = !!order && isPayPalMe(order.paymentMethod);
  const needsCopy = window.location.hash==="#copy";
  const [copyStatus,setCopyStatus]=useState<"ok"|"manual"|null>(null);
  const payLink = direct && pending && !order?.paypalHidden ? payPalMeUrl(Math.round(Number(order.totalAmount)/centVnd)) : null;
  // Consume the one-shot intent only for a new, pending order in the same tab.
  // A reload, a shared URL, or Back from PayPal must never start a new checkout.
  useEffect(()=>{
    if (!payLink) return;
    try {
      if (sessionStorage.getItem("dhl-paypal-next")!==String(orderId)) return;
      sessionStorage.removeItem("dhl-paypal-next");
      window.location.assign(payLink);
    } catch { /* the payment link is still visible on this page */ }
  },[orderId,payLink]);
  const link = invoice && pending && !order?.paypalHidden ? invoiceUrl(order?.paymentReference) : null;
  const downloads = trpc.store.instantDownloads.useQuery({orderId},{enabled:paid, retry:1});
  const capture = trpc.store.paypalCaptureOrder.useMutation({
    onSuccess:()=>{void query.refetch();},
    onError:()=>{void query.refetch();},
  });
  // Reopening the user's own order can also recover a checkout with no redirect token.
  // The server independently verifies the bound order and the completed USD capture.
  const attempted = useRef<string | null>(null);
  const reference = pending && !invoice && !direct && !cancelled ? order?.paymentReference : null;
  const providerId = reference && (!token || token===reference) ? reference : null;
  const { mutate } = capture;
  useEffect(()=>{
    if (!providerId || attempted.current===orderId+":"+providerId) return;
    attempted.current=orderId+":"+providerId;
    mutate({orderId,paypalOrderId:providerId});
  },[providerId,orderId,mutate]);
  useEffect(()=>{
    if (!paid) return;
    void utils.store.cart.invalidate();
    if (token) window.history.replaceState(window.history.state,"","/international?order="+orderId);
  },[paid,orderId,token,utils]);
  const refresh = <button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 font-semibold hover:bg-slate-50"
    disabled={query.isFetching||capture.isPending} onClick={()=>void query.refetch()}>
    <RotateCw className={"size-4 "+(query.isFetching?"animate-spin":"")}/>{vi?"Kiểm tra trạng thái":"Refresh status"}</button>;
  return <StoreLayout>
    <main className="mx-auto max-w-xl space-y-5 px-4 py-8 text-sm leading-relaxed text-slate-800 sm:py-14">
      <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <span className="text-lg font-extrabold text-[#142e69]">PayPal</span>
          <span className="font-semibold">{vi?"Sản phẩm số":"Digital products"}</span>
        </div>
        {!digital || !order ? valid && query.isLoading ?
          <p role="status">{vi?"Đang kiểm tra đơn…":"Checking your order…"}</p> :
          <div className="space-y-3"><p>{vi?"Không tìm thấy đơn PayPal. Hãy dùng đúng tài khoản hoặc trình duyệt đã đặt hàng.":"Order unavailable. Use the account or browser you ordered with."}</p>{valid && refresh}</div> :
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono font-bold">#{order.orderCode}</span>
            <span className="text-xl font-extrabold tabular-nums">{paypalPrice(order.paymentMethod,order.totalAmount)}</span>
          </div>
          <div role="status" className="space-y-3">
            {paid ? <>
              <h1 className="flex items-center gap-2 text-xl font-extrabold text-emerald-700"><CheckCircle2/>{vi?"Đã nhận thanh toán":"Payment confirmed"}</h1>
              <p>{vi?"Bạn có thể tải file trong 7 ngày kể từ khi thanh toán. Hãy lưu file trước khi rời trang.":"Downloads are available for 7 days after payment. Save your files before leaving."}</p>
              {downloads.isLoading ? <p>{vi?"Đang lấy file…":"Getting your files…"}</p> :
                !downloads.data?.length ? <p>{vi?"Link tải chưa sẵn sàng hoặc đã hết hạn. Đừng thanh toán lại. Hãy thử lấy lại link hoặc gửi mã đơn cho shop.":"Link unavailable or expired. Contact us with your order number."}</p> :
                downloads.data.map((file,index)=>{
                  const url=file.expiresAt>Date.now()?fileDownloadUrl(file.driveUrl):null;
                  return url ?
                  <a key={index} href={url} rel="noopener noreferrer" target="_blank" className="flex items-center gap-2 rounded-lg bg-blue-700 p-3 font-bold text-white hover:bg-blue-800">
                    <Download className="size-5 shrink-0"/>{vi?"Tải":"Download"} · {file.productName}</a> :
                  <p key={index}>{file.productName} · {vi?"Liên hệ shop để nhận file":"Contact us for this file"}</p>;})}
              {!downloads.isLoading && (downloads.isError || !downloads.data?.length || downloads.data.some(f=>!fileDownloadUrl(f.driveUrl))) &&
                <button className="font-medium text-blue-800 underline" onClick={()=>void downloads.refetch()}>{vi?"Lấy lại link tải":"Retry downloads"}</button>}
            </> : !pending ? <h1 className="text-lg font-bold">{vi?"Đơn đã đóng":"Order closed"}</h1> :
              order.paypalHidden && (direct || invoice) ? <p role="status">
                {vi?"Tạm dừng nhận thanh toán PayPal. Nếu đã trả tiền, vui lòng chờ xác nhận và không thanh toán lại."
                  :"PayPal is paused. If you have already paid, wait for confirmation and do not pay again."}
              </p> : direct && payLink ? <>
                <h1 className="flex items-center gap-2 text-xl font-extrabold"><Clock3 className="size-5 text-amber-600"/>
                  {needsCopy?(vi?"Sao chép mã để thanh toán":"Copy your order code first"):(vi?"Chờ xác nhận thanh toán":"Waiting for payment confirmation")}</h1>
                {needsCopy && <p>{vi?"Trình duyệt chặn sao chép tự động. Hãy sao chép mã đơn bên dưới rồi mở PayPal.":"Your browser blocked automatic copy. Copy the code below, then open PayPal."}</p>}
                <div className="rounded-xl border bg-slate-50 p-4">
                  <p>{vi?"Ghi chú trên PayPal":"PayPal payment note"}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="select-all font-mono text-base">{order.orderCode}</strong>
                    <button type="button" className="min-h-10 font-bold text-blue-800 underline" onClick={async()=>{
                      try { await navigator.clipboard.writeText(order.orderCode); setCopyStatus("ok"); }
                      catch { setCopyStatus("manual"); }
                    }}>{copyStatus==="ok"?(vi?"Đã sao chép":"Copied"):(vi?"Sao chép mã":"Copy code")}</button>
                  </div>
                  {copyStatus==="manual" && <p>{vi?"Chọn và sao chép mã ở trên.":"Select and copy the code above."}</p>}
                  <p>{vi?"Người nhận":"Recipient"} · @{payPalMeHandle}</p>
                </div>
                <p>{vi?"Dán mã đơn vào ghi chú PayPal và chọn thanh toán hàng hóa và dịch vụ. Sau khi trả tiền, quay lại trang này. Link tải tự hiện khi giao dịch được xác nhận."
                  :"Paste the code in your PayPal note and select goods and services. Return here after payment. Downloads appear when payment is verified."}</p>
                <p className="text-slate-600">{vi?"Đã thanh toán? Đừng chuyển lại. Nếu chưa thấy file, gửi mã đơn và mã giao dịch cho shop."
                  :"Already paid? Do not pay twice. If your files are missing, contact us with the order code and transaction ID."}</p>
                <a href={payLink} target="_blank" rel="noopener noreferrer" className={needsCopy?"block rounded-lg bg-[#ffc439] px-4 py-3 text-center font-bold text-blue-950":"block font-semibold text-blue-800 underline"}>
                  {vi?"Chưa thanh toán? Mở PayPal":"Haven’t paid yet? Open PayPal"}</a>
                {refresh}
              </> : invoice ? <>
                <h1 className="flex items-center gap-2 text-xl font-extrabold"><Clock3 className="shrink-0 text-amber-600"/>
                  {link ? vi?"Hóa đơn đã sẵn sàng":"Invoice ready" : vi?"Đã gửi yêu cầu hóa đơn":"Invoice requested"}</h1>
                {link ? <>
                  <p>{vi?"Kiểm tra mã đơn và số USD trên PayPal. Nếu đã trả, hãy chờ shop đối soát, không trả lại lần nữa.":"Check the order number and USD amount on PayPal. If you have paid, wait for verification. Do not pay twice."}</p>
                  <a href={link} target="_blank" rel="noopener noreferrer" className="block rounded-lg bg-[#ffc439] px-3 py-3 text-center font-extrabold text-[#142e69]">{vi?"Mở hóa đơn trên PayPal":"Open invoice on PayPal"}</a>
                </> : <p>{vi?"Shop sẽ đăng liên kết hóa đơn tại đây. Bạn chưa bị trừ tiền. Có thể gửi mã đơn cho shop qua WhatsApp hoặc Zalo.":"Your invoice link will appear here. You have not been charged. You can send your order number via WhatsApp or Zalo."}</p>}
                <p className="rounded-lg bg-blue-50 p-3">{vi?"Lưu trang này và mở lại bằng cùng trình duyệt hoặc tài khoản. File sẽ hiện tại đây sau khi shop xác nhận tiền về.":"Bookmark this page. Return using the same browser or account. Files will appear here once the shop verifies your payment."}</p>
                {refresh}
              </> : <>
                <h1 className="text-lg font-bold">{cancelled ? vi?"Đã thoát PayPal":"PayPal checkout cancelled" : vi?"Chờ PayPal xác nhận":"Waiting for PayPal"}</h1>
                <p>{cancelled ? vi?"Đơn chưa được xác nhận. Giỏ hàng vẫn được giữ.":"Payment has not been confirmed. Your cart is saved." :
                  vi?"Hệ thống sẽ tự kiểm tra thanh toán và hiện nút tải tại đây. Nếu đã trả tiền, bạn không cần trả lại.":"This page checks payment automatically and will show your downloads. If you have paid, do not pay again."}</p>
                {providerId && capture.isError && <button className="mr-2 rounded-lg bg-blue-700 px-4 py-3 font-bold text-white" disabled={capture.isPending}
                  onClick={()=>mutate({orderId,paypalOrderId:providerId})}>{vi?"Kiểm tra lại với PayPal":"Retry confirmation"}</button>}
                {refresh}
              </>}
          </div>
          <div className="space-y-2 border-t border-slate-200 pt-4">
            <p className="text-xs font-bold">{vi?"Liên hệ shop về đơn này":"Contact the shop about this order"}</p>
            <ShopContacts message={(vi?"Nhờ shop kiểm tra đơn PayPal #":"Please check PayPal order #")+order.orderCode}/>
          </div>
        </>}
      </section>
      <div className="flex justify-between font-bold text-blue-700"><Link href="/cart">{vi?"Giỏ hàng":"Cart"}</Link><Link href="/orders">{vi?"Đơn của tôi":"My orders"}</Link></div>
    </main>
  </StoreLayout>;
}
