import { useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { isPayPalMe, invoiceUrl, paypalPrice, paypalUsd } from "@shared/digital-payment";

type InvoiceOrder = {
  id:number; orderCode:string; paymentMethod:string; paymentStatus:string; status:string;
  totalAmount:string|number; customerEmail?:string|null; paymentReference?:string|null;
};

export default function PayPalInvoiceAdmin({order}:{order:InvoiceOrder}) {
  const [url,setUrl] = useState("");
  const [usd,setUsd] = useState("");
  const [transaction,setTransaction] = useState("");
  const utils = trpc.useUtils();
  const refresh = ()=>utils.store.orders.invalidate();
  const publish = trpc.store.paypalInvoiceLink.useMutation({
    onSuccess:async()=>{ toast.success("Đã gắn hóa đơn vào đơn hàng."); await refresh(); },
    onError:()=>{ toast.error("Kiểm tra liên kết và trạng thái đơn."); void refresh(); },
  });
  const verify = trpc.store.paypalInvoicePaid.useMutation({
    onSuccess:async()=>{ toast.success("Đã ghi nhận thanh toán và mở tải file."); await refresh(); },
    onError:()=>{ toast.error("Kiểm tra số tiền, trạng thái và mã giao dịch đã dùng."); void refresh(); },
  });
  if (order.paymentStatus==="paid") return <p className="break-all text-xs font-bold text-emerald-800">PayPal · Giao dịch {order.paymentReference}</p>;
  if (order.status!=="pending") return null;
  const direct = isPayPalMe(order.paymentMethod);
  const link = invoiceUrl(order.paymentReference);
  const normalized = invoiceUrl(url.trim());
  const amount = paypalPrice(order.paymentMethod,order.totalAmount);
  const cents = Math.round(Number(usd.replace(",","."))*100);
  const matches = /^\d{1,5}([.,]\d{1,2})?$/.test(usd) && cents===Math.round(paypalUsd(order.paymentMethod,order.totalAmount)*100);
  const transactionId = transaction.trim().toUpperCase();
  const input = "mt-1 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-normal";
  const button = "min-h-10 rounded-lg bg-blue-800 px-4 py-2 font-bold text-white disabled:opacity-50";
  return <section className="space-y-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm">
    <div className="flex flex-wrap justify-between gap-2">
      <h3 className="font-extrabold text-blue-950">{direct?"PayPal.Me":"Hóa đơn PayPal"} · {amount} · #{order.orderCode}</h3>
      {order.customerEmail && <span className="break-all">{order.customerEmail}</span>}
    </div>
    {!direct && !link ? <>
      <p><a className="font-bold text-blue-800 underline" href="https://www.paypal.com/invoice/manage" rel="noopener noreferrer" target="_blank">Tạo hóa đơn trên PayPal</a> cho đúng mã đơn và số USD ở trên. Dán liên kết chia sẻ để khách mở trên trang đơn hàng.</p>
      <label className="block font-semibold">Liên kết cho khách
        <input type="url" className={input} value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://www.paypal.com/invoice/p/…"/>
      </label>
      {url && !normalized && <p className="text-red-700">Cần liên kết hóa đơn từ paypal.com.</p>}
      <button type="button" className={button} disabled={!normalized || publish.isPending}
        onClick={()=>{if(normalized && window.confirm("Đăng hóa đơn "+normalized+" cho đơn #"+order.orderCode+"? Liên kết đã đăng sẽ bị khóa.")) publish.mutate({orderId:order.id,link:normalized});}}>Đăng hóa đơn cho khách</button>
    </> : <>
      <p>{direct ? "Nếu chưa tự khớp, đối chiếu mã đơn, người gửi và thời gian trong Hoạt động PayPal. " :
        <a className="font-bold text-blue-800 underline" href={link!} target="_blank" rel="noopener noreferrer">Xem hóa đơn · </a>}
        Chỉ xác nhận giao dịch đã hoàn tất trên PayPal của shop. Nhập tổng USD trước phí. Không xác nhận theo ảnh chụp của khách.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="font-semibold">Mã giao dịch PayPal<input autoComplete="off" className={input} value={transaction} maxLength={64} onChange={e=>setTransaction(e.target.value)}/></label>
        <label className="font-semibold">Số tiền đã thanh toán (USD)<input autoComplete="off" inputMode="decimal" className={input} value={usd} onChange={e=>setUsd(e.target.value)}/></label>
      </div>
      {usd && !matches && <p className="text-red-700">Số tiền cần khớp {amount}.</p>}
      <button type="button" className={button} disabled={!matches||! /^[A-Z0-9-]{8,64}$/.test(transactionId)||verify.isPending}
        onClick={()=>{if(window.confirm("Đã nhận đủ "+amount+" cho #"+order.orderCode+" qua giao dịch "+transactionId+"? Xác nhận sẽ mở file cho khách.")) verify.mutate({orderId:order.id,channel:direct?"me":"invoice",transactionId,cents,verified:true});}}>
        Xác nhận tiền về và mở tải file
      </button>
    </>}
  </section>;
}
