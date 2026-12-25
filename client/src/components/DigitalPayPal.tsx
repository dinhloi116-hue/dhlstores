import { useEffect, useState } from "react";
import { CreditCard, Globe2, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { maxPayPalCents, type PaymentChannel } from "@shared/digital-payment";

export function useDigitalPayment(enabled:boolean, vi:boolean) {
  const [leaving,setLeaving]=useState(false);
  useEffect(()=>{
    const reset=()=>setLeaving(false);
    window.addEventListener("pageshow",reset);
    return ()=>window.removeEventListener("pageshow",reset);
  },[]);
  const mode = trpc.store.paypalAvailability.useQuery(undefined,{enabled,staleTime:60000});
  const create = trpc.store.paypalCreateOrder.useMutation({
    onSuccess(result) {
      setLeaving(true);
      try { localStorage.setItem("dhl-payment",String(result.orderId)); } catch {}
      try { sessionStorage.setItem("dhl-payment",String(result.orderId)); } catch {}
      window.location.assign(result.next);
    },
    onError(error) {
      if (error.message==="PAYPAL_DOWNLOAD_MISSING") {
        toast.error(vi?"Sản phẩm chưa có đường dẫn tải. Chưa thu tiền. Vui lòng liên hệ shop.":"A download is unavailable. You have not been charged. Contact the shop for help.");
        return;
      }
      void mode.refetch();
      toast.error(vi?"Chưa tạo được đơn PayPal. Hãy kiểm tra giá và giỏ hàng rồi thử lại.":"Could not start PayPal. Review your prices and cart, then try again.");
    }
  });
  return {mode:enabled?mode.data?.mode:undefined,mutate:create.mutate,isPending:create.isPending||leaving};
}

type Props = {
  vi:boolean; mode?:PaymentChannel; cents:number; accepted:boolean; disabled:boolean;
  compact?:boolean; preferCard?:boolean; pending:boolean; onPay:(mode:PaymentChannel,preferCard:boolean)=>void;
};

export function DigitalPayPal({vi,mode,cents,accepted,disabled,pending,onPay,compact,preferCard=false}:Props) {
  if (!mode || !Number.isInteger(cents) || cents<1 || cents>maxPayPalCents) return null;
  const invoice=mode==="invoice";
  if (preferCard && invoice) return null;
  const amount="$"+(cents/100).toFixed(2)+" USD";
  const label=invoice ? (vi?"Yêu cầu hóa đơn PayPal":"Request PayPal invoice")
    : mode==="sandbox"?"PayPal Sandbox":(vi?"Thanh toán qua PayPal":"Pay with PayPal");
  let previous="";
  try {previous=localStorage.getItem("dhl-payment") || "";} catch {}
  if (!previous) try {previous=sessionStorage.getItem("dhl-payment") || "";} catch {}
  return <div className={compact?"space-y-3":"space-y-2 rounded-xl border border-blue-200 bg-white p-3 text-left text-slate-900"}>
    {!compact && <div className="flex flex-wrap items-center justify-between gap-1 text-sm font-extrabold">
      <span className="flex items-center gap-1.5 text-[#142e69]"><Globe2 className="size-4" aria-hidden="true"/>
        {vi?"Thanh toán quốc tế":"International payment"}</span>
      <span className="tabular-nums">{amount}</span>
    </div>}
    <p className="text-[13px] leading-5 text-slate-600">{invoice
      ? (vi?"Shop sẽ gửi hóa đơn trên trang đơn hàng. Trả bằng USD tại PayPal và chờ shop xác nhận.":"The shop posts an invoice on your order page. Pay in USD on PayPal and wait for the shop to confirm.")
      : preferCard || !compact
        ? (vi?"Nhập thẻ trên PayPal nếu có tùy chọn thanh toán bằng thẻ. Link tải tự mở khi PayPal xác nhận đủ tiền.":"Enter your card on PayPal if offered. Your download unlocks when PayPal confirms payment.")
        : (vi?"Thanh toán bằng USD trên PayPal. Link tải sẽ tự hiện khi PayPal xác nhận đủ tiền.":"Pay in USD on PayPal. Downloads unlock automatically when PayPal confirms payment.")}</p>
    <div className={!compact && !invoice?"grid gap-2 sm:grid-cols-2":""}>
      {!preferCard && <button type="button" disabled={!accepted||disabled||pending} onClick={()=>onPay(mode,false)}
        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#ffc439] px-2 py-2 text-sm font-extrabold text-[#122e65] hover:bg-[#ffba16] disabled:cursor-not-allowed disabled:saturate-50">
        {pending && <LoaderCircle className="size-4 animate-spin"/>}{label}
      </button>}
      {!invoice && (preferCard || !compact) && <button type="button" disabled={!accepted||disabled||pending} onClick={()=>onPay(mode,true)}
        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#122e65] px-2 py-2 text-sm font-bold text-white hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60">
        {pending?<LoaderCircle className="size-4 animate-spin"/>:<CreditCard className="size-4" aria-hidden="true"/>}
        {mode==="sandbox"?"Card · Sandbox":compact?(vi?"Dùng thẻ qua PayPal":"Pay by card via PayPal"):(vi?"Thẻ quốc tế":"Credit or debit card")}
      </button>}
    </div>
    {/^[1-9]\d*$/.test(previous) && <a className="block text-center text-xs font-bold text-blue-700 underline" href={"/international?order="+previous}>{vi?"Xem đơn PayPal gần nhất":"Open last PayPal order"}</a>}
  </div>;
}
