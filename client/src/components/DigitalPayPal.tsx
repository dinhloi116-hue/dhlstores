import { useEffect, useState } from "react";
import { CreditCard, LoaderCircle } from "lucide-react";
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
  card?:string; pending:boolean; onPay:(mode:PaymentChannel,preferCard:boolean)=>void;
};

export function DigitalPayPal({vi,mode,cents,accepted,disabled,pending,onPay,card}:Props) {
  if (!mode || !Number.isInteger(cents) || cents<1 || cents>maxPayPalCents) return null;
  const invoice=mode==="invoice";
  // In invoice mode the buyer explicitly requests an invoice, then picks their
  // funding source on PayPal. Never send a direct card request in that mode.
  const hostedCard=!!card && !invoice;
  const label=invoice ? (vi?"Yêu cầu hóa đơn PayPal":"Request PayPal invoice")
    : mode==="sandbox"?"PayPal Sandbox":hostedCard?(vi?"Dùng thẻ qua PayPal":"Pay by card via PayPal")
      :(vi?"Thanh toán qua PayPal":"Pay with PayPal");
  let previous="";
  try {previous=localStorage.getItem("dhl-payment") || "";} catch {}
  if (!previous) try {previous=sessionStorage.getItem("dhl-payment") || "";} catch {}
  return <div className="space-y-3">
    <p className="text-[13px] leading-5 text-slate-600">{invoice
      ? card
        ? (vi?`Shop sẽ gửi hóa đơn PayPal trên trang đơn hàng. Chọn ${card} nếu được hỗ trợ. Shop mở link tải sau khi xác nhận tiền về.`
          :`The shop will post a PayPal invoice on your order page. Choose ${card} if available. The shop releases your file after checking payment.`)
        : (vi?"Shop sẽ gửi hóa đơn trên trang đơn hàng. Trả bằng USD tại PayPal và chờ shop xác nhận.":"The shop posts an invoice on your order page. Pay in USD on PayPal and wait for the shop to confirm.")
      : card
        ? (vi?`Nhập thẻ ${card} trên PayPal nếu có tùy chọn thanh toán bằng thẻ. Link tải tự mở khi PayPal xác nhận đủ tiền.`
          :`Enter your ${card} on PayPal if offered. Your download unlocks when PayPal confirms payment.`)
        : (vi?"Thanh toán bằng USD trên PayPal. Link tải sẽ tự hiện khi PayPal xác nhận đủ tiền.":"Pay in USD on PayPal. Downloads unlock automatically when PayPal confirms payment.")}</p>
    <button type="button" disabled={!accepted||disabled||pending} onClick={()=>onPay(mode,hostedCard)}
      className={"flex min-h-12 w-full items-center justify-center gap-2 rounded-lg px-2 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-60 "+
        (hostedCard?"bg-[#122e65] text-white hover:bg-blue-900":"bg-[#ffc439] text-[#122e65] hover:bg-[#ffba16]")}>
      {pending?<LoaderCircle className="size-4 animate-spin"/>:hostedCard?<CreditCard className="size-4" aria-hidden="true"/>:null}
      {label}
    </button>
    {/^[1-9]\d*$/.test(previous) && <a className="block text-center text-xs font-bold text-blue-700 underline" href={"/international?order="+previous}>{vi?"Xem đơn PayPal gần nhất":"Open last PayPal order"}</a>}
  </div>;
}
