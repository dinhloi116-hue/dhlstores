import React from "react";
import { ArrowRight, Download, QrCode, ShoppingBag, WalletCards } from "lucide-react";
import { Link } from "wouter";
import { maxPayPalCents, fileDownloadUrl, type PaymentChannel } from "@shared/digital-payment";

export type FileMethod = "qr" | "paypal" | "wallet";
export const vnd = (amount:number)=>amount.toLocaleString("vi-VN")+" ₫";
export const usd = (cents:number)=>"$"+(cents/100).toFixed(2)+" USD";

type Props = {
  vi:boolean; total:number; cents:number; paypal?:PaymentChannel; ready:boolean; disabled:boolean;
  signedIn:boolean; balance?:number; adding:boolean; add:()=>void; select:(method:FileMethod)=>void;
};

export function FilePaymentMethods({vi,total,cents,paypal,ready,disabled,signedIn,balance,adding,add,select}:Props) {
  const t=(a:string,b:string)=>vi?a:b;
  const canPayPal=!!paypal && cents>=1 && cents<=maxPayPalCents && Number.isInteger(cents);
  const invoice=paypal==="invoice";
  const low=signedIn && balance!==undefined && balance<total;
  const rows=[
    {key:"qr", title:t("Chuyển khoản VietQR","VietQR bank transfer"), amount:vnd(total),
      icon:<QrCode className="size-6 text-blue-700"/>,color:"bg-blue-50",
      hint:t("Quét mã bằng ứng dụng ngân hàng. Giữ nguyên số tiền và nội dung chuyển khoản.","Scan with your banking app. Keep the amount and payment reference unchanged.")},
    {key:"paypal",title:invoice?t("Hóa đơn PayPal","PayPal invoice"):paypal==="sandbox"?"PayPal Sandbox":"PayPal",
      amount:canPayPal?usd(cents):"",icon:<span className="text-2xl font-black italic text-[#003087]">P</span>,color:"bg-[#ffdf80]",
      hint:!canPayPal?t("Chưa thể thanh toán bằng PayPal.","PayPal unavailable.") : invoice?
        t("Yêu cầu hóa đơn, rồi trả bằng USD. Shop xác nhận đã nhận tiền để mở file.","Request an invoice and pay in USD. The shop verifies receipt before releasing the file."):
        t("Xác nhận bằng USD trên PayPal, rồi quay lại trang đơn hàng để tải file.","Approve in USD on PayPal, then return to the order page to download.")},
    {key:"wallet",title:t("Ví DHL Stores","DHL Stores wallet"),amount:vnd(total),
      icon:<WalletCards className="size-6 text-emerald-800"/>,color:"bg-emerald-50",
      hint:!signedIn?t("Đăng nhập để dùng số dư ví.","Sign in to use your balance."):balance===undefined?
        t("Chưa lấy được số dư ví.","Balance unavailable."):
        t("Số dư ","Balance ")+vnd(balance)+(low?t(" · Nạp thêm để thanh toán."," · Top up to pay."):t(" · Xác nhận để trừ tiền ví."," · Confirm to pay from your wallet."))},
  ] as const;
  return <section aria-label={t("Thanh toán bằng","Pay with")} className="my-4 min-w-0 text-left">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-base font-extrabold text-slate-950">{t("Thanh toán bằng","Pay with")}</h3>
      <button type="button" disabled={adding||disabled||!ready} onClick={add} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-blue-200 px-3 text-sm font-bold text-blue-800 hover:bg-blue-50 disabled:opacity-50">
        <ShoppingBag className="size-4"/>{adding?t("Đang thêm…","Adding…"):t("Thêm vào giỏ","Add to cart")}
      </button>
    </div>
    <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
      {rows.map(row=><button key={row.key} type="button" onClick={()=>select(row.key)}
        disabled={disabled||!ready||(row.key==="paypal"&&!canPayPal)||(row.key==="wallet"&&signedIn&&balance===undefined)}
        className="group flex w-full items-center gap-2 p-3 text-left transition-colors enabled:hover:bg-blue-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:gap-3 sm:p-4">
        <span aria-hidden="true" className={"grid size-9 shrink-0 place-items-center rounded-lg sm:size-11 "+row.color}>{row.icon}</span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center justify-between gap-x-2 text-sm font-bold leading-5 text-slate-950">
            <span>{row.title}</span><span className="tabular-nums text-blue-800">{row.amount}</span>
          </span>
          <span className="mt-1 block text-xs font-normal leading-[1.45] text-slate-600">{row.hint}</span>
        </span>
        <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5"/>
      </button>)}
    </div>
    {ready?<div className="mt-3 flex gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-950">
      <Download className="mt-0.5 size-4 shrink-0"/>
      <div><p className="font-bold">{t("Link tải hiện ngay khi thanh toán được xác nhận.","Your download link appears as soon as payment is confirmed.")}</p>
        <p className="mt-1 text-xs leading-5">{t("Giữ trang đơn hàng mở để nhận file. Nếu đăng nhập trước khi mua, bạn có thể tải lại trong 7 ngày tại mục File đã mua.","Keep your order page open. Sign in before purchase to download again for 7 days under Downloads.")}</p></div>
    </div>:<p role="status" className="mt-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-950">{t("Shop đang cập nhật file tải. Vui lòng liên hệ shop trước khi thanh toán.","Download not yet available. Please contact the shop.")}</p>}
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
