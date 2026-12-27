import React from "react";
import { ArrowUpRight, QrCode } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { gumroadCheckout, type GumroadOffer, type GumroadProduct } from "@shared/gumroad";

export function useGumroadOffer(product: GumroadProduct | undefined | null, quantity: number, enabled: boolean) {
  // Reuse the settings already fetched by StoreLayout. A failed lookup must never
  // resurrect an old link after an administrator has disabled or replaced it.
  const settings = trpc.store.siteSettings.useQuery(undefined, {
    enabled: enabled && product?.type === "digital" && quantity === 1,
  });
  return enabled && !settings.isError ? gumroadCheckout(product, quantity, settings.data) : null;
}

export function GumroadCheckout({ offer, disabled, choose, children, hidePayPal }: {
  hidePayPal?:boolean;
  offer: GumroadOffer; disabled: boolean; choose: (method: "paypal" | "qr") => void; children?: React.ReactNode;
}) {
  return <div className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="file-price">
        <span className="block text-xs font-semibold text-slate-600">Gumroad price</span>
        <strong className="text-[1.75rem] font-bold leading-tight tracking-tight tabular-nums text-slate-950">
          ${(offer.cents / 100).toFixed(2)} USD
        </strong>
      </div>
      {children}
    </div>
    <a href={disabled ? undefined : offer.url} rel="noreferrer" aria-disabled={disabled}
      className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#113dce] px-4 py-3 text-base font-bold text-white hover:bg-[#0b2d9d] focus-visible:outline-2 focus-visible:outline-offset-4 aria-disabled:opacity-50">
      Pay with Gumroad <ArrowUpRight aria-hidden="true" className="size-5"/>
    </a>
    <p className="text-sm leading-5 text-slate-600">Gumroad handles payment and delivers your download. Taxes may apply at checkout.</p>
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2 text-sm">
      <span className="text-slate-600">Other ways to pay</span>
      <div className="flex gap-2">
        <button type="button" disabled={disabled} onClick={()=>choose("qr")}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 px-3 font-semibold hover:bg-slate-50">
          <QrCode aria-hidden="true" className="size-4"/> VietQR
        </button>
        {!hidePayPal && <button type="button" disabled={disabled} onClick={()=>choose("paypal")}
          className="min-h-10 rounded-lg border border-slate-300 px-3 font-semibold text-blue-900 hover:bg-slate-50">PayPal</button>}
      </div>
    </div>
  </div>;
}

export function GumroadSwitch({ onClick, disabled }: { onClick: () => void; disabled: boolean }) {
  return <button type="button" disabled={disabled} onClick={onClick}
    className="mb-2 min-h-10 text-sm font-semibold text-blue-800 underline underline-offset-4">
    Back to Gumroad checkout
  </button>;
}
