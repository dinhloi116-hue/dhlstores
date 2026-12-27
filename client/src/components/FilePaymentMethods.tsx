import { CatalogImage } from "@/components/CatalogImage";
import { GumroadCheckout, GumroadSwitch } from "./GumroadCheckout";
import type { GumroadOffer } from "@shared/gumroad";
import React from "react";
import { ArrowRight, Download, Minus, Plus, ShoppingBag } from "lucide-react";
import { Link } from "wouter";
import { maxPayPalCents, fileDownloadUrl, type PaymentChannel } from "@shared/digital-payment";
import { digitalOffer, digitalRate } from "@shared/store-promotions";

import { PaymentLogos, cardName, isInternational, paymentGuide, type FileMethod } from "./PaymentLogos";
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
  adding:boolean; add:()=>void;
  hidePayPal?:boolean; studioEligible?:boolean;
  gumroad?: GumroadOffer | null; useShop?: boolean; resetMethod?: () => void;
  method:FileMethod; choose:(method:FileMethod)=>void; select:(method:FileMethod)=>void;
};

export function FilePaymentMethods({vi,total,cents,paypal,ready,priced,disabled,adding,
  add,method,choose,select,quantity,changeQuantity,gumroad,useShop,resetMethod,hidePayPal,studioEligible}:Props) {
  const t=(a:string,b:string)=>vi?a:b;
  const canPayPal=paypalReady(paypal,cents);
  const international=isInternational(method);
  const blocked=disabled || !ready || !priced;
  const available=!international || canPayPal;
  const hint=paymentGuide(method,canPayPal?paypal:undefined,vi);
  const action=t("Tiếp tục với ","Continue with ")+(method==="qr"?"VietQR":cardName(method)??"PayPal");
  const rate=digitalRate(quantity);
  if (gumroad && !useShop && !vi && priced && quantity===1) {
    return <section aria-label="Digital checkout" className="file-buy min-w-0 text-left text-slate-950">
      <GumroadCheckout hidePayPal={hidePayPal} offer={gumroad} disabled={disabled || adding} choose={choose}>
        <FileQuantity vi={vi} quantity={quantity} changeQuantity={changeQuantity} disabled={disabled}/>
      </GumroadCheckout>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" disabled={blocked||adding} onClick={add}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-slate-300 px-4 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50">
          <ShoppingBag className="size-4" aria-hidden="true"/>{adding?"Adding…":"Add to cart"}
        </button>
        <span className="min-w-40 flex-1 text-xs leading-5 text-slate-600">Add more files to get volume discounts at DHL Stores.</span>
      </div>
    </section>;
  }
  return <section aria-label={t("Thanh toán file số","Digital checkout")} className="file-buy min-w-0 text-left text-slate-950">
    {gumroad && !vi && resetMethod && <GumroadSwitch onClick={resetMethod} disabled={disabled || adding}/>}
    <div className="file-price flex flex-wrap items-center justify-between gap-2">
      <div aria-live="polite" aria-atomic="true" className="flex flex-wrap items-baseline gap-2">
        <strong className="text-[1.75rem] leading-tight font-bold tracking-tight tabular-nums sm:text-[2rem]">
          {!priced?t("Đang cập nhật giá","Price pending"):international&&cents>0?usd(cents):vnd(total)}
        </strong>
        {priced && rate>0 && <span className="text-xs font-semibold text-emerald-700">{t("Đã giảm ","Saved ")}{Math.round(rate*100)}%</span>}
      </div>
      <FileQuantity vi={vi} quantity={quantity} changeQuantity={changeQuantity} disabled={disabled}/>
    </div>
    <p className="file-offer">{digitalOffer(vi)}</p>
    {!vi && studioEligible && <p className="mt-2 text-sm">Add to cart for Dodo Payments (test only).</p>}
    <div className="mt-4 border-t border-slate-200 pt-4">
      <PaymentLogos hidePayPal={hidePayPal} vi={vi} mode={paypal} method={method} choose={choose} hint={hint} disabled={adding}/>
      <div className="file-actions mt-3 grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-2 sm:gap-3">
        <button type="button" disabled={blocked||adding} onClick={add}
          className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-1 text-[13px] font-semibold transition-colors hover:bg-slate-50 disabled:opacity-50 sm:text-sm">
          <ShoppingBag className="hidden size-4 min-[380px]:block" aria-hidden="true"/>{adding?t("Đang thêm…","Adding…"):t("Thêm vào giỏ","Add to cart")}
        </button>
        <button type="button" disabled={blocked||!available} onClick={()=>select(method)}
          className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-lg bg-[#113dce] px-2 py-2 text-[13px] font-bold text-white transition-colors enabled:hover:bg-[#0b2d9d] disabled:cursor-not-allowed disabled:opacity-50 sm:text-[15px]">
          {action}<ArrowRight className="size-4 shrink-0" aria-hidden="true"/>
        </button>
      </div>
      {ready?<p className="file-release mt-3 flex items-start justify-center gap-1.5 text-xs leading-5 text-slate-700">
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
  email:string; emailError:string; changeEmail:(email:string)=>void;
};

export function FileReview({vi,name,image,method,total,discount,cents,email,emailError,
  changeEmail,...quantityProps}:ReviewProps) {
  const t=(a:string,b:string)=>vi?a:b;
  const errorId=React.useId();
  const paypal=isInternational(method);
  const rate=digitalRate(quantityProps.quantity);
  return <>
    <div className="flex items-center gap-3 border-y border-slate-200 py-4">
      {image && <CatalogImage size={160} src={image} alt="" className="size-20 shrink-0 rounded-md bg-slate-50 object-contain"/>}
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
