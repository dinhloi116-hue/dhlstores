import { orderUnitVnd, VND_PER_USD } from "./fontPrice";
import { orderSavings } from "./store-promotions";

export type PaymentChannel = "live" | "sandbox" | "me" | "invoice";
export const centVnd = VND_PER_USD / 100;
export const maxPayPalCents = 1_000_000;
export const methodFor = (channel: PaymentChannel, cart: boolean) =>
  "paypal_usd_" + (cart ? "cart_" : "") + channel;
export const isInvoice = (method: string) =>
  method === methodFor("invoice", true) || method === methodFor("invoice", false);
export const isPayPalMe = (method: string) =>
  method === methodFor("me", true) || method === methodFor("me", false);
export const payPalMeHandle = "QuynhNguyen260399";
export function payPalMeUrl(cents:number) {
  if (!Number.isSafeInteger(cents) || cents<1 || cents>maxPayPalCents) throw new Error("PAYPAL_AMOUNT_INVALID");
  const amount=(cents / 100).toFixed(2).replace(/\.00$/, "");
  return "https://paypal.me/"+payPalMeHandle+"/"+amount+"USD";
}
export function paypalUsd(method: string, amount: string | number) {
  // Older single-file orders used a different settlement scale. Never rewrite them.
  return Number(amount) / (method.startsWith("paypal_usd_") ? VND_PER_USD : 2);
}
export function paypalPrice(method: string, amount: string | number) {
  return "$" + paypalUsd(method, amount).toFixed(2) + " USD";
}

type FileProduct = NonNullable<Parameters<typeof orderUnitVnd>[0]> & {
  id?:number; sku?:string|null; artCount?:number; price: string | number; isActive?: boolean; categorySlug?: string | null;
};
type Line = {product?: FileProduct | null; quantity:number; variantId?:number|null};
export function digitalBase(lines: Line[]) {
  if (!lines.length) return 0;
  const amounts: Parameters<typeof orderSavings>[0] = [];
  for (const {product,quantity,variantId} of lines) {
    if (!product || product.type !== "digital" || product.categorySlug === "si" ||
        product.isActive === false || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) return 0;
    const unit = orderUnitVnd(product, Number(product.price), true);
    if (!Number.isFinite(unit) || unit <= 0 || !(Number(product.price)>0)) return 0;
    amounts.push({sku:product.artCount?product.sku:undefined,productId:product.id, variantId, artCount:product.artCount, amount:unit * quantity, quantity, digital:true});
  }
  return amounts.reduce((sum,line)=>sum+line.amount,0) - orderSavings(amounts).amount;
}

export function invoiceUrl(value?: string | null) {
  if (!value) return null;
  try {
    const link = new URL(value);
    if (link.protocol !== "https:" || !["paypal.com","www.paypal.com"].includes(link.hostname) ||
        link.port || link.username || link.password ||
        !/^\/invoice\/(?:p|s|payerView\/details|details)\/[A-Z0-9_-]{6,90}\/?$/i.test(link.pathname)) return null;
    const url = "https://www.paypal.com" + link.pathname;
    return url.length <= 128 ? url : null;
  } catch { return null; }
}

// Files uploaded in the dashboard use the store proxy, while Drive links use HTTPS.
export function fileDownloadUrl(raw?: string|null) {
  const value=raw?.trim();
  if (!value || /[\\\u0000-\u001f]/.test(value)) return null;
  try {
    if (/^\/(?:storage|manus-storage)\/.+/i.test(value)) {
      const url=new URL(value,"https://dhlstores.com");
      return /^\/(?:storage|manus-storage)\/.+/i.test(url.pathname) ? url.href : null;
    }
    if (!/^https:\/\//i.test(value)) return null;
    const url=new URL(value);
    return url.protocol==="https:" && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}
