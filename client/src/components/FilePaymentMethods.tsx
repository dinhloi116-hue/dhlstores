import React from "react";
import { ArrowRight, Check, CreditCard, Download, Minus, Plus, QrCode, ShoppingBag, WalletCards } from "lucide-react";
import { Link } from "wouter";
import { maxPayPalCents, fileDownloadUrl, type PaymentChannel } from "@shared/digital-payment";
import { digitalOffer, digitalRate } from "@shared/store-promotions";

export type FileMethod = "qr" | "paypal" | "card" | "wallet";
export const cardCheckout = (mode?:PaymentChannel)=>mode==="live" || mode==="sandbox";
export const vnd = (amount:number)=>amount.toLocaleString("vi-VN")+" ₫";
export const usd = (cents:number)=>"$"+(cents/100).toFixed(2)+" USD";
export const paypalReady = (mode:PaymentChannel|undefined,cents:number) =>
  !!mode && Number.isInteger(cents) && cents>=1 && cents<=maxPayPalCents;

type QuantityProps = {
  vi:boolean; quantity:number; changeQuantity:(next:number)=>void; disabled:boolean;
};

export function FileQuantity({vi,quantity,changeQuantity,disabled}:QuantityProps) {
  return <div role="group" aria-label={vi?"Số lượng":"Quantity"}
    className="inline-flex shrink-0 items-center rounded-lg border border-slate-300 bg-white text-slate-900">
    <button type="button" aria-label={vi?"Giảm số lượng":"Decrease quantity"}
      className="grid size-10 place-items-center rounded-l-lg enabled:hover:bg-slate-50 disabled:text-slate-300"
      disabled={disabled || quantity<=1} onClick={()=>changeQuantity(quantity-1)}>
      <Minus className="size-4" aria-hidden="true"/>
    </button>
    <input aria-label={vi?"Số lượng":"Quantity"} type="number" inputMode="numeric" min={1} max={99} step={1}
      value={quantity} disabled={disabled} onFocus={event=>event.currentTarget.select()}
      onChange={event=>changeQuantity(Math.max(1,Math.min(99,Math.floor(Number(event.target.value)||1))))}
      className="h-10 w-8 bg-white text-center text-sm font-semibold tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"/>
    <button type="button" aria-label={vi?"Tăng số lượng":"Increase quantity"}
      className="grid size-10 place-items-center rounded-r-lg enabled:hover:bg-slate-50 disabled:text-slate-300"
      disabled={disabled || quantity>=99} onClick={()=>changeQuantity(quantity+1)}>
      <Plus className="size-4" aria-hidden="true"/>
    </button>
  </div>;
}

type Props = QuantityProps & {
  total:number; cents:number; paypal?:PaymentChannel; ready:boolean; priced:boolean;
  signedIn:boolean; balance?:number; adding:boolean; add:()=>void;
  method:FileMethod; choose:(method:FileMethod)=>void; select:(method:FileMethod)=>void;
};

export function FilePaymentMethods({vi,total,cents,paypal,ready,priced,disabled,signedIn,balance,adding,
  add,method,choose,select,quantity,changeQuantity}:Props) {
  const t=(a:string,b:string)=>vi?a:b;
  const group=React.useId();
  const canPayPal=paypalReady(paypal,cents);
  const showCard=cardCheckout(paypal);
  const international=method==="paypal" || method==="card";
  const low=signedIn && balance!==undefined && balance<total;
  const blocked=disabled || !ready || !priced;
  const methods = [
    {id:"qr", label:t("Chuyển khoản VietQR","VietQR bank transfer"),
      mark:<><QrCode className="size-4 sm:size-5"/><b>VietQR</b></>,
      hint:t("Quét mã bằng ứng dụng ngân hàng, giữ nguyên số tiền và nội dung chuyển khoản.",
        "Scan with your banking app. Keep the amount and reference unchanged."),
      action:t("Tiếp tục với VietQR","Continue with VietQR")},
    {id:"paypal", label:paypal==="invoice"?t("Hóa đơn PayPal","PayPal invoice"):paypal==="sandbox"?"PayPal Sandbox":"PayPal",
      mark:<span className="text-lg font-black italic tracking-tight text-[#003087]">Pay<span className="text-[#0070ba]">Pal</span></span>,
      hint:!canPayPal?t("PayPal hiện chưa khả dụng.","PayPal is unavailable."):
        paypal==="invoice"?t("Trả bằng USD qua hóa đơn PayPal. Shop xác nhận tiền về rồi mở link tải.",
          "Pay the invoice in USD on PayPal. The shop verifies payment before releasing your file."):
        paypal==="sandbox"?t("PayPal Sandbox chỉ dùng để thử nghiệm.","PayPal Sandbox is for testing only."):
          t("Xác nhận bằng USD trên PayPal rồi quay lại trang đơn hàng để tải file.",
            "Approve in USD on PayPal, then return to your order to download."),
      action:t("Tiếp tục với PayPal","Continue with PayPal")},
    {id:"card",label:t("Thẻ quốc tế qua PayPal","Credit or debit card via PayPal"),
      mark:<><CreditCard className="size-4 sm:size-5"/><b>{t("Thẻ quốc tế","Card")}</b></>,
      hint:!canPayPal||!showCard?t("Thanh toán thẻ hiện chưa khả dụng.","Card checkout is unavailable."):
        paypal==="sandbox"?t("Thẻ thử nghiệm trên PayPal Sandbox.","Test card on PayPal Sandbox."):
        t("Dùng Visa, Mastercard hoặc thẻ được hỗ trợ. Nhập thông tin trên PayPal nếu có tùy chọn thanh toán bằng thẻ.",
          "Use Visa, Mastercard or another supported card if PayPal offers card checkout. Enter card details only on PayPal."),
      action:t("Tiếp tục với thẻ","Continue with card")},
    {id:"wallet",label:t("Ví DHL Stores","DHL Stores wallet"),
      mark:<><WalletCards className="size-4 sm:size-5"/><b>{t("Ví DHL","Wallet")}</b></>,
      hint:!signedIn?t("Đăng nhập để thanh toán bằng số dư ví DHL Stores.","Sign in to use your DHL Stores balance."):
        balance===undefined?t("Chưa lấy được số dư ví.","Balance unavailable."):
        t("Số dư ví ","Balance ")+vnd(balance)+(low?t(". Cần nạp thêm ",". Top up ")+vnd(total-balance)+".":t(". Kiểm tra đơn trước khi trừ tiền.",". Review before paying.")),
      action:!signedIn?t("Đăng nhập","Sign in"):low?t("Nạp thêm vào ví","Top up wallet"):t("Tiếp tục với ví","Continue with wallet")},
  ] as const;
  const option=methods.find(item=>item.id===method)!;
  const available=international ? canPayPal && (method!=="card" || showCard)
    : method!=="wallet" || !signedIn || balance!==undefined;
  const visibleMethods=methods.filter(item=>item.id!=="card" || showCard || method==="card");
  const rate=digitalRate(quantity);
  return <section aria-label={t("Thanh toán file số","Digital checkout")} className="min-w-0 bg-white px-3 pb-4 text-left text-slate-950 sm:px-0">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div aria-live="polite" aria-atomic="true" className="flex flex-wrap items-baseline gap-2">
        <strong className="text-[1.75rem] leading-tight font-bold tracking-tight tabular-nums sm:text-[2rem]">
          {!priced?t("Đang cập nhật giá","Price pending"):international&&canPayPal?usd(cents):vnd(total)}
        </strong>
        {priced && rate>0 && <span className="text-xs font-semibold text-emerald-700">{t("Đã giảm ","Saved ")}{Math.round(rate*100)}%</span>}
      </div>
      <FileQuantity vi={vi} quantity={quantity} changeQuantity={changeQuantity} disabled={disabled}/>
    </div>
    <p className="mt-2 text-[13px] leading-5 text-slate-600">{digitalOffer(vi)}</p>
    <div className="mt-4 border-t border-slate-200 pt-4">
      <fieldset aria-describedby={group+"-hint"}>
        <legend className="mb-2.5 text-[15px] font-semibold">{t("Thanh toán bằng","Pay with")}</legend>
        <div className={"grid gap-2 sm:gap-3 "+(visibleMethods.length===4?"grid-cols-2 sm:grid-cols-4":"grid-cols-3")}>
          {visibleMethods.map(item=><label key={item.id} className="relative block">
            <input type="radio" name={group} value={item.id} checked={item.id===method}
              aria-label={item.label} onChange={()=>choose(item.id)} className="peer sr-only"/>
            <span aria-hidden="true" className="flex h-12 cursor-pointer items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white text-[13px] text-slate-800 transition-colors hover:border-slate-500 peer-checked:border-blue-700 peer-checked:bg-blue-50/50 peer-checked:ring-1 peer-checked:ring-blue-700 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-blue-700 sm:h-[54px] sm:gap-2 sm:text-sm">
              {item.mark}
            </span>
            {item.id===method && <span aria-hidden="true" className="pointer-events-none absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-blue-700 text-white ring-2 ring-white"><Check className="size-3" strokeWidth={3}/></span>}
          </label>)}
        </div>
      </fieldset>
      <p id={group+"-hint"} aria-live="polite" className="mt-2.5 min-h-10 text-[13px] leading-5 text-slate-600">{option.hint}</p>
      <div className="mt-3 grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-2 sm:gap-3">
        <button type="button" disabled={blocked||adding} onClick={add}
          className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-1 text-[13px] font-semibold transition-colors hover:bg-slate-50 disabled:opacity-50 sm:text-sm">
          <ShoppingBag className="hidden size-4 min-[380px]:block" aria-hidden="true"/>{adding?t("Đang thêm…","Adding…"):t("Thêm vào giỏ","Add to cart")}
        </button>
        <button type="button" disabled={blocked||!available} onClick={()=>select(method)}
          className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-lg bg-[#113dce] px-2 py-2 text-[13px] font-bold text-white transition-colors enabled:hover:bg-[#0b2d9d] disabled:cursor-not-allowed disabled:opacity-50 sm:text-[15px]">
          {option.action}<ArrowRight className="size-4 shrink-0" aria-hidden="true"/>
        </button>
      </div>
      {ready?<p className="mt-3 flex items-start justify-center gap-1.5 text-xs leading-5 text-slate-700">
        <Download aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-emerald-700"/>
        {t("Link tải hiện ngay khi thanh toán được xác nhận.","Your link appears when payment is confirmed.")}
      </p>:<p role="status" className="mt-3 text-sm text-amber-900">{t("Shop đang cập nhật file tải. Vui lòng liên hệ shop trước khi thanh toán.","Download not yet available. Please contact the shop.")}</p>}
    </div>
  </section>;
}

export function PaidFiles({files,vi,signedIn,loading,retry}:{
  files?:{driveUrl?:string|null;productId:number;productName:string;expiresAt:number}[];
  vi:boolean;signedIn:boolean;loading:boolean;retry:()=>void;
}) {
  const links=(files||[]).map(file=>({...file,url:fileDownloadUrl(file.driveUrl)})).filter(file=>file.url&&file.expiresAt>Date.now());
  return <div className="space-y-3">
    {links.map((file,i)=><a key={file.productId+"-"+i} href={file.url!} target="_blank" rel="noopener noreferrer"
      className="block rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white hover:bg-blue-800">
      {vi?"Tải file":"Download"} · {file.productName}
    </a>)}
    {loading && !links.length ? <p role="status">{vi?"Đang lấy link tải…":"Preparing downloads…"}</p>
      : (!links.length || links.length!==(files||[]).length) && <div className="space-y-2 text-sm">
        <p>{vi?"Chưa lấy được đủ link tải. Đừng thanh toán lại. Hãy thử lại hoặc gửi mã đơn cho shop.":"Some links are unavailable. Do not pay again. Retry or contact us with the order code."}</p>
        <button type="button" onClick={retry} className="font-bold text-blue-700 underline">{vi?"Lấy lại link tải":"Retry"}</button>
      </div>}
    {signedIn?<Link className="text-sm font-semibold text-blue-800 underline" href="/account#downloads">{vi?"File đã mua · Tải lại trong 7 ngày":"Downloads · Available for 7 days"}</Link>:
      <p className="text-sm">{vi?"Hãy tải và lưu file trước khi rời trang.":"Save your files before leaving this page."}</p>}
  </div>;
}

type ReviewProps = QuantityProps & {
  name:string; image:string; method:FileMethod; total:number; discount:number; cents:number;
  balance?:number; email:string; emailError:string; changeEmail:(email:string)=>void;
};

export function FileReview({vi,name,image,method,total,discount,cents,balance,email,emailError,
  changeEmail,...quantityProps}:ReviewProps) {
  const t=(a:string,b:string)=>vi?a:b;
  const errorId=React.useId();
  const paypal=method==="paypal" || method==="card";
  const rate=digitalRate(quantityProps.quantity);
  return <>
    <div className="flex items-center gap-3 border-y border-slate-200 py-4">
      {image && <img src={image} alt="" className="size-20 shrink-0 rounded-md bg-slate-50 object-contain"/>}
      <div className="min-w-0 flex-1 space-y-2 text-sm">
        <p className="font-semibold leading-5 text-slate-900">{name}</p>
        <FileQuantity vi={vi} {...quantityProps}/>
      </div>
    </div>
    <div aria-live="polite" className="space-y-1.5 text-sm">
      {rate>0 && <>
        {!paypal && <div className="flex justify-between"><span>{t("Tạm tính","Subtotal")}</span><span>{vnd(total+discount)}</span></div>}
        <div className="flex justify-between text-emerald-700"><span>{t("Đã giảm ","Saved ")}{Math.round(rate*100)}%</span>{!paypal && <span>−{vnd(discount)}</span>}</div>
      </>}
      <div className="flex flex-wrap items-baseline justify-between gap-1 font-semibold">
        <span>{t("Tổng thanh toán","Total")}</span><strong className="text-2xl tracking-tight tabular-nums">{paypal?usd(cents):vnd(total)}</strong>
      </div>
      <p className="text-xs leading-5 text-slate-600">{t("Đã bao gồm thuế và phí. Không tính phí vận chuyển.","Taxes and fees included. No shipping charge.")}</p>
      {method==="wallet" && balance!==undefined && <p>{t("Số dư ví ","Wallet balance ")}{vnd(balance)}</p>}
    </div>
    <label className="block text-sm font-medium text-slate-900">
      {t("Gmail nhận bản sao link tải","Gmail for a backup link")} <span className="font-normal text-slate-500">{t("(tùy chọn)","(optional)")}</span>
      <input type="email" inputMode="email" autoComplete="email" placeholder="tenban@gmail.com" value={email}
        disabled={quantityProps.disabled} onChange={event=>changeEmail(event.target.value)} aria-invalid={!!emailError}
        aria-describedby={emailError?errorId:undefined}
        className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 font-normal outline-none focus:border-blue-700 focus:ring-1 focus:ring-blue-700 aria-invalid:border-red-600"/>
      {emailError && <span id={errorId} role="alert" className="mt-1 block text-xs text-red-700">{emailError}</span>}
    </label>
    <p className="flex gap-2 text-[13px] leading-5 text-slate-600">
      <Download aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-emerald-700"/>
      {t("Link tải hiện sau khi xác nhận thanh toán. Đăng nhập trước khi mua để tải lại trong 7 ngày tại mục File đã mua.",
        "Your download opens after payment confirmation. Sign in before purchase to download again for 7 days under Downloads.")}
    </p>
  </>;
}

export function FileTransfer({vi,amount,url}:{vi:boolean;amount:number;url?:string|null}) {
  return <div className="space-y-3 text-center">
    <strong className="block text-2xl tabular-nums">{vnd(amount)}</strong>
    {url?<img src={url} alt={vi?"Mã QR thanh toán DHL Stores":"DHL Stores payment QR"}
      className="mx-auto max-h-[42dvh] w-full max-w-[300px] object-contain"/>:
      <p role="alert" className="text-sm">{vi?"Chưa có mã QR. Vui lòng liên hệ shop.":"QR unavailable. Please contact the shop."}</p>}
    <p className="text-sm leading-5 text-slate-700">{vi?"Quét mã trong 10 phút. Giữ nguyên số tiền và nội dung chuyển khoản.":"Scan within 10 minutes. Keep the amount and payment reference unchanged."}</p>
    <p role="status" className="border-t border-slate-200 pt-3 text-sm font-medium text-blue-800">
      {vi?"Giữ trang này mở. Link tải sẽ hiện khi hệ thống nhận đủ tiền.":"Keep this page open. Your link appears once the full payment is received."}
    </p>
  </div>;
}
