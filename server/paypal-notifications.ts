import express, { type Express } from "express";
import { centVnd, isPayPalMe, maxPayPalCents } from "../shared/digital-payment";
import { confirmPayPalPayment, payPalMeOrderByCode } from "./db";

// The primary PayPal email is checked on the server only. The checkout URL has
// no order or return parameter. Never infer a match from the price or a redirect.

const validationUrl = "https://ipnpb.paypal.com/cgi-bin/webscr";

function readPayment(raw:Buffer) {
  const fields = new URLSearchParams(raw.toString("utf8"));
  const seen = new Set<string>();
  for (const key of fields.keys()) {
    if (seen.has(key) || key==="cmd" || key==="test_ipn") return;
    seen.add(key);
  }
  const get=(key:string)=>fields.get(key) || "";
  const receiver=process.env.PAYPAL_RECEIVER_EMAIL?.trim().toLowerCase();
  if (!receiver || get("receiver_email").toLowerCase()!==receiver ||
      !["web_accept","send_money"].includes(get("txn_type")) ||
      get("payment_status")!=="Completed" || get("mc_currency")!=="USD" ||
      get("parent_txn_id") || (get("pending_reason") && get("pending_reason")!=="none")) return;
  const id=get("txn_id");
  const gross=get("mc_gross");
  if (!/^[A-Z0-9]{8,32}$/.test(id) || !/^\d{1,5}\.\d{2}$/.test(gross)) return;
  const cents=Number(gross.replace(".",""));
  if (cents<1 || cents>maxPayPalCents) return;
  const notes=[get("memo"),get("transaction_subject")].map(n=>n.trim().toUpperCase().replace(/^#/,""));
  const code=notes[0] || notes[1];
  if (!/^DHL[A-Z0-9]{10,20}$/.test(code) || notes.some(n=>n!==code && /DHL[A-Z0-9]{10,20}/.test(n))) return;
  return {code,id,cents};
}

export async function processPayPalNotification(raw:Buffer) {
  const payment=readPayment(raw);
  if (!payment) return false;
  // PayPal requires the original bytes and field order. Never post to a URL in the message.
  const response=await fetch(validationUrl,{
    method:"POST",redirect:"error",signal:AbortSignal.timeout(8000),
    headers:{"Content-Type":"application/x-www-form-urlencoded","User-Agent":"DHLStores-PayPal-IPN/1.0"},
    body:Buffer.concat([Buffer.from("cmd=_notify-validate&"),raw]),
  });
  if (!response.ok) throw new Error("PAYPAL_VALIDATION_UNAVAILABLE");
  const verdict=(await response.text()).trim();
  if (verdict==="INVALID") return false;
  if (verdict!=="VERIFIED") throw new Error("PAYPAL_VALIDATION_UNAVAILABLE");

  const order=await payPalMeOrderByCode(payment.code);
  if (!order || order.hasPhysicalItems || !isPayPalMe(order.paymentMethod) ||
      order.status!=="pending" || order.paymentStatus!=="pending" ||
      order.orderCode!==payment.code || order.paymentReference!==payment.code ||
      Number(order.totalAmount)!==payment.cents*centVnd) return false;
  // confirmPayPalPayment locks the order, verifies it again and records the
  // provider's unique transaction before granting download access.
  try {
    await confirmPayPalPayment({mode:"me",orderId:order.id,paypalOrderId:payment.code,
      captureId:payment.id,amountUsd:payment.cents/100});
  } catch (err) {
    if (err instanceof Error && ["PAYPAL_ORDER_NOT_PENDING","PAYPAL_ORDER_MISMATCH","PAYPAL_AMOUNT_MISMATCH"].includes(err.message)) return false;
    throw err;
  }
  return true;
}

export function registerPayPalNotifications(app:Express) {
  app.post("/api/paypal/ipn",express.raw({type:"application/x-www-form-urlencoded",limit:"32kb",inflate:false}),async(req,res)=>{
    if (!Buffer.isBuffer(req.body)) { res.sendStatus(415); return; }
    try {
      await processPayPalNotification(req.body);
      res.status(200).end();
    } catch {
      // A transient PayPal or database failure must remain eligible for redelivery.
      console.warn("[PayPal] Could not verify notification yet");
      res.status(503).end();
    }
  });
}
