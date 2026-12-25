import React from "react";
import { Check, QrCode, WalletCards } from "lucide-react";
import type { PaymentChannel } from "@shared/digital-payment";

const cards = { visa:"Visa", mastercard:"Mastercard", discover:"Discover", diners:"Diners Club" } as const;
type Card = keyof typeof cards;
export type FileMethod = "qr" | "wallet" | "paypal" | Card;
export type CartMethod = Exclude<FileMethod,"wallet">;
export const isInternational = (method:FileMethod) => method!=="qr" && method!=="wallet";
export const cardName = (method:FileMethod) =>
  method==="qr" || method==="wallet" || method==="paypal" ? undefined : cards[method];

export function paymentGuide(method:FileMethod, mode:PaymentChannel|undefined, vi:boolean) {
  if (method==="qr") return vi
    ? "Quét mã bằng ứng dụng ngân hàng, giữ nguyên số tiền và nội dung chuyển khoản."
    : "Scan with your banking app. Keep the amount and reference unchanged.";
  if (method==="wallet") return "";
  if (!mode) return vi?"PayPal hiện chưa khả dụng.":"PayPal is unavailable.";
  if (mode==="sandbox") return vi?"PayPal Sandbox chỉ dùng để thử nghiệm.":"PayPal Sandbox is for testing only.";
  const brand=cardName(method);
  if (mode==="invoice") {
    if (brand) return vi
      ? `Trên hóa đơn PayPal, chọn trả bằng ${brand} nếu có. Shop xác nhận tiền về rồi mở link tải.`
      : `Choose ${brand} on the PayPal invoice if available. The shop confirms payment before releasing your file.`;
    return vi?"Trả bằng USD qua hóa đơn PayPal. Shop xác nhận tiền về rồi mở link tải."
      :"Pay the invoice in USD on PayPal. The shop verifies payment before releasing your file.";
  }
  if (brand) return vi
    ? `Nhập thẻ ${brand} trên PayPal nếu được hỗ trợ. Link tải tự hiện sau khi PayPal xác nhận đủ tiền.`
    : `Use ${brand} on PayPal if available. Your link opens when PayPal confirms the full payment.`;
  return vi?"Xác nhận bằng USD trên PayPal rồi quay lại trang đơn hàng để tải file."
    :"Approve in USD on PayPal, then return to your order to download.";
}

type Props = {
  vi:boolean; mode?:PaymentChannel; hint:string; disabled?:boolean;
} & (
  | { wallet:true; method:FileMethod; choose:(id:FileMethod)=>void }
  | { wallet:false; method:CartMethod; choose:(id:CartMethod)=>void }
);

// The logos choose a checkout route. Only the separate confirmation can submit an order.
export function PaymentLogos(props:Props) {
  const {vi,mode,hint,method,wallet,disabled}=props;
  const group=React.useId();
  const options:FileMethod[]=wallet?["qr","wallet","paypal"]:["qr","paypal"];
  options.push(...Object.keys(cards) as Card[]);
  return <fieldset className="@container min-w-0" disabled={disabled} aria-describedby={group+"-hint"}>
    <legend className="mb-3 text-[15px] font-semibold">{vi?"Thanh toán bằng":"Pay with"}</legend>
    <div className={"grid grid-cols-12 gap-2.5 "+(wallet
      ?"@min-[590px]:grid-cols-[1.32fr_1.2fr_repeat(5,minmax(0,1fr))]"
      :"@min-[590px]:grid-cols-[1.3fr_repeat(5,minmax(0,1fr))]")}>
      {options.map(id=>{
        const label=id==="qr"?(vi?"Chuyển khoản VietQR":"VietQR bank transfer")
          : id==="wallet"?(vi?"Ví DHL Stores":"DHL Stores wallet")
          : id==="paypal"?(mode==="invoice"?(vi?"Hóa đơn PayPal":"PayPal invoice"):mode==="sandbox"?"PayPal Sandbox":"PayPal")
          : cards[id]+(vi?" qua PayPal":" via PayPal");
        return <label key={id} title={label}
          className={"relative min-w-0 @min-[590px]:col-span-1 "+(cardName(id)?"col-span-3":wallet?"col-span-4":"col-span-6")}>
          <input type="radio" name={group} value={id} checked={id===method} aria-label={label}
            onChange={()=>{
              if (id!=="wallet") props.choose(id);
              else if (props.wallet) props.choose("wallet");
            }}
            className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-wait"/>
          <span aria-hidden="true" className="flex h-14 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-1 text-[13px] font-bold text-slate-900 transition-colors peer-hover:border-blue-500 peer-checked:border-blue-700 peer-checked:ring-1 peer-checked:ring-blue-700 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-blue-700 peer-disabled:opacity-60">
            {id==="qr"?<><QrCode className="size-[18px] shrink-0"/>VietQR</>
              :id==="wallet"?<><WalletCards className="size-[18px] shrink-0"/>{vi?"Ví DHL":"Wallet"}</>
              :<img src={"/payment-marks/"+id+".svg"} alt="" width="66" height="44" className="h-11 w-[66px] max-w-full object-contain" draggable={false}/>}
          </span>
          {id===method && <span aria-hidden="true" className="pointer-events-none absolute -top-1 -right-1 grid size-[17px] place-items-center rounded-full bg-blue-700 text-white ring-2 ring-white"><Check className="size-3" strokeWidth={3}/></span>}
        </label>;
      })}
    </div>
    <p id={group+"-hint"} aria-live="polite" className="mt-3 min-h-10 text-[13px] leading-5 text-slate-600">{hint}</p>
  </fieldset>;
}
