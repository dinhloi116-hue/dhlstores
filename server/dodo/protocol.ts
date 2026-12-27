import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { centVnd, digitalBase } from "../../shared/digital-payment";
import { digitalRate } from "../../shared/store-promotions";
import { eligibleStudioCart, type CartIdentity, type StudioRow } from "../../shared/dodo";

const token = z.string().regex(/^[a-zA-Z0-9_-]{1,120}$/);
const amount = z.number().int().positive().safe();
const providerId = token.refine(id => id.startsWith("pdt_"));
export const catalogSchema = z.array(z.object({
  sku: token, slug: z.string().min(1).max(512), productId: providerId,
  zipSha256: z.string().regex(/^[a-f0-9]{64}$/),
}).strict()).min(1).refine(rows =>
  (["sku","slug","productId"] as const).every(key => new Set(rows.map(r=>r[key])).size===rows.length));
export type Catalog = z.infer<typeof catalogSchema>;
export const checkoutInput = z.object({
  acceptedTerms: z.literal(true), cents: amount,
  lines: z.array(z.object({id: amount, productId: amount, quantity: amount.max(99)}).strict()).min(1).max(20),
}).strict();
export type Quote = ReturnType<typeof quoteStudio>;
export const hash = (input: string | Buffer) => createHash("sha256").update(input).digest("hex");

export function quoteStudio(rows: StudioRow[], reviewed: CartIdentity[], cents: number, catalog: Catalog) {
  const snapshot = new Map(reviewed.map(row=>[row.id,row]));
  if (!eligibleStudioCart(rows, catalog) || rows.length !== reviewed.length ||
      snapshot.size !== reviewed.length || rows.some(r => snapshot.get(r.id)?.productId !== r.productId ||
      snapshot.get(r.id)?.quantity !== r.quantity)) throw Error("STALE_CART");
  const lines = rows.map(r=>{
    const p = r.product!;
    const c = catalog.find(x=>x.sku===p.sku)!;
    const unit = Math.round(digitalBase([{product:p, quantity:1}])/centVnd);
    if (unit !== Math.round(Number(p.priceUsd)*100) || unit < 1) throw Error("CHECK_UNIT_PRICE");
    return { cartId:r.id, product:r.productId, sku:c.sku, slug:c.slug, zipSha256:c.zipSha256,
      product_id:c.productId, quantity:r.quantity, unit };
  }).sort((a,b)=>a.cartId-b.cartId);
  const total = Math.round(digitalBase(rows)/centVnd);
  if (!Number.isSafeInteger(total) || total<1 || total!==cents) throw Error("STALE_PRICE");
  const tier = Math.round(digitalRate(lines.reduce((sum,l)=>sum+l.quantity,0))*100);
  return {lines, cents:total, tier};
}

const cartItem = z.object({ product_id:providerId, quantity:amount, addons:z.array(z.unknown()).nullish() });
const cart = z.array(cartItem).min(1).max(20);
const preview = z.object({
  currency:z.literal("USD"), current_breakup:z.object({total_amount:amount}),
  product_cart: z.array(cartItem.extend({
    currency:z.literal("USD"), og_currency:z.literal("USD"),
    tax_inclusive:z.literal(true), is_subscription:z.literal(false), is_usage_based:z.literal(false)
  })).min(1).max(20)
});
const metadata = z.object({ studio_order:z.string().uuid(), studio_snapshot:z.string().regex(/^[a-f0-9]{64}$/) });
const basePayment = z.object({
  business_id:token, payment_id:token.refine(v=>v.startsWith("pay_")),
  checkout_session_id:token.refine(v=>v.startsWith("cks_")), metadata,
  status:z.enum(["succeeded","processing","failed","cancelled"])
});
const payment = basePayment.extend({
  status:z.literal("succeeded"), currency:z.literal("USD"), total_amount:amount,
  product_cart:cart, refund_status:z.null().optional(), subscription_id:z.null().optional(),
  disputes:z.array(z.unknown()).max(0).nullish(), refunds:z.array(z.unknown()).max(0).nullish(),
});
export const eventSchema = z.object({type:z.string(),timestamp:z.string().datetime({offset:true}),business_id:token,data:basePayment});
export type Notice = z.infer<typeof eventSchema>;
export const sessionResponse = z.object({session_id:token.refine(v=>v.startsWith("cks_")),checkout_url:z.string().url()});
export const sessionUrl = (id:string) => "https://test.checkout.dodopayments.com/session/"+id;
export function sameCart(q:Quote, lines:z.infer<typeof cart>) {
  const products=new Map(lines.map(l=>[l.product_id,l]));
  return products.size===lines.length && lines.length===q.lines.length && !lines.some(l=>l.addons?.length) &&
    q.lines.every(l=>products.get(l.product_id)?.quantity===l.quantity);
}
export function approvePreview(q:Quote, data:unknown) {
  const result=preview.safeParse(data);
  if (!result.success || result.data.current_breakup.total_amount!==q.cents || !sameCart(q,result.data.product_cart))
    throw Error("PREVIEW_MISMATCH");
}
export function paymentMatches(q:Quote, data:unknown, expected:z.infer<typeof basePayment>) {
  const checked=payment.safeParse(data);
  if (!checked.success) return false;
  const p=checked.data;
  return p.business_id===expected.business_id && p.payment_id===expected.payment_id &&
    p.checkout_session_id===expected.checkout_session_id &&
    p.metadata.studio_order===expected.metadata.studio_order &&
    p.metadata.studio_snapshot===expected.metadata.studio_snapshot &&
    p.total_amount===q.cents && sameCart(q,p.product_cart);
}

export type Headers = Record<string, string | string[] | undefined>;
export function signedWebhook(raw: Buffer, headers: Headers, key: Buffer, now: number) {
  const id=headers["webhook-id"], ts=headers["webhook-timestamp"], sig=headers["webhook-signature"];
  if (!Buffer.isBuffer(raw) || !key.length || typeof id!=="string" || !/^[a-zA-Z0-9_-]{1,150}$/.test(id) ||
      typeof ts!=="string" || !/^\d{10}$/.test(ts) || Math.abs(Math.floor(now/1000)-Number(ts))>300 ||
      typeof sig!=="string" || sig.length>4096) return null;
  const expected=createHmac("sha256",key).update(id+"."+ts+".").update(raw).digest("base64");
  const ok=sig.split(/\s+/).some(s=>/^v1,[A-Za-z0-9+/]{43}=$/.test(s) &&
    timingSafeEqual(Buffer.from(s.slice(3)),Buffer.from(expected)));
  return ok ? id : null;
}

export function signingKey(value:string) {
  const b64=value.replace(/^whsec_/,"");
  const key=Buffer.from(b64,"base64");
  if (key.length<16 || key.toString("base64").replace(/=+$/,"")!==b64.replace(/=+$/,"")) throw Error("BAD_SIGNING_CONFIG");
  return key;
}
