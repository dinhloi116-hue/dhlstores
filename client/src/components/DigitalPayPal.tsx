import { useEffect, useState } from "react";
import { CreditCard, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { maxPayPalCents, payPalMeHandle, type PaymentChannel } from "@shared/digital-payment";

export function useDigitalPayment(enabled:boolean, vi:boolean) {
  const [leaving,setLeaving]=useState(false);
  useEffect(()=>{
    const reset=()=>setLeaving(false);
    window.addEventListener("pageshow",reset);
    return ()=>window.removeEventListener("pageshow",reset);
  },[]);
  const mode = trpc.store.paypalAvailability.useQuery(undefined,{enabled,staleTime:60000});
  const create = trpc.store.paypalCreateOrder.useMutation({
    async onSuccess(result) {
      setLeaving(true);
      try { localStorage.setItem("dhl-payment",String(result.orderId)); } catch {}
      try { sessionStorage.setItem("dhl-payment",String(result.orderId)); } catch {}
      if ("orderCode" in result && result.orderCode) {
        const status="/international?order="+result.orderId;
        // The buyer explicitly selected "Copy code & open PayPal". On browsers
        // without clipboard access, the same code remains on the order page.
        try { await navigator.clipboard.writeText(result.orderCode); }
        catch {
          // Avoid asking a buyer to paste stale clipboard contents in PayPal.
          window.location.assign(status+"#copy");
          return;
        }
        let payWindow:Window|null=null;
        try { payWindow=window.open("about:blank","_blank"); } catch {}
        if (payWindow && !payWindow.closed) {
          try {
            payWindow.opener=null;
            payWindow.location.replace(result.next);
          } catch { payWindow.close(); }
          window.location.assign(status);
        } else {
          // When popups are blocked leave an order page in the back stack.
          try {
            sessionStorage.setItem("dhl-paypal-next",String(result.orderId));
            window.location.assign(status);
          } catch {
            window.history.replaceState(null,"",status);
            window.location.assign(result.next);
          }
        }
        return;
      }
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
  return {hidden:mode.isLoading || mode.isError || mode.data?.hidden===true,studio:mode.data?.studio,
    mode:enabled && !mode.data?.hidden?mode.data?.mode:undefined,mutate:create.mutate,isPending:create.isPending||leaving};
}

type Props = {
  vi:boolean; mode?:PaymentChannel; cents:number; accepted:boolean; disabled:boolean;
  card?:string; pending:boolean; onPay:(mode:Exclude<PaymentChannel,"invoice">,preferCard:boolean)=>void;
};

export function DigitalPayPal({vi,mode,cents,accepted,disabled,pending,onPay,card}:Props) {
  if (!mode || !Number.isInteger(cents) || cents<1 || cents>maxPayPalCents) return null;
  if (mode==="invoice") return null; // Only existing orders can carry an invoice.
  const direct=mode==="me";
  const hostedCard=!!card && !direct;
  const label=direct ? (vi?"Sao chép mã đơn & mở PayPal":"Copy order code & open PayPal")
    : mode==="sandbox"?"PayPal Sandbox":hostedCard?(vi?"Dùng thẻ qua PayPal":"Pay by card via PayPal")
      :(vi?"Thanh toán qua PayPal":"Pay with PayPal");
  let previous="";
  try {previous=localStorage.getItem("dhl-payment") || "";} catch {}
  if (!previous) try {previous=sessionStorage.getItem("dhl-payment") || "";} catch {}
  return <div className="space-y-3">
    <p className="text-[13px] leading-5 text-slate-600">{direct
      ? (vi?`Dán mã đơn vào ghi chú PayPal của @${payPalMeHandle}. Chọn thanh toán hàng hóa và dịch vụ, sau đó quay lại tab đơn hàng để nhận file.`
          :`Paste the order code in the PayPal note for @${payPalMeHandle}. Choose goods and services, then return to the order tab for your files.`)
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
