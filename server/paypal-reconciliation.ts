import { and, asc, eq, gt, gte, inArray, isNotNull } from "drizzle-orm";
import { orders as ordersTable, productDownloadLinks, products } from "../drizzle/schema";
import * as db from "./db";
import { capturePayPalOrder, isPayPalConfigured, paypalMode } from "./paypal";
import { fileDownloadUrl, methodFor, paypalUsd } from "../shared/digital-payment";

type LocalOrder = NonNullable<Awaited<ReturnType<typeof db.getOrderPaymentForUser>>>;
const inFlight = new Map<string, ReturnType<typeof db.confirmPayPalPayment>>();

// Return visits and the recovery task may see the same payment concurrently.
// The provider request ID and locked transaction also cover separate processes.
export async function settlePayPal(order: LocalOrder, providerId: string, allowLegacy = false) {
  const legacy = allowLegacy && order.paymentMethod === "paypal_"+paypalMode;
  const bound = [methodFor(paypalMode,true),methodFor(paypalMode,false)].includes(order.paymentMethod)
    && !!order.paymentReference && order.paymentReference===providerId;
  if (!isPayPalConfigured() || order.isDeleted || order.hasPhysicalItems || order.status!=="pending" ||
      order.paymentStatus!=="pending" || (!legacy && !bound)) throw new Error("PAYPAL_ORDER_MISMATCH");
  const key=order.id+":"+providerId;
  const current=inFlight.get(key);
  if (current) return current;
  const amount=paypalUsd(order.paymentMethod,order.totalAmount);
  if (!(amount>0 && amount<=10000)) throw new Error("PAYPAL_AMOUNT_MISMATCH");
  const pending=capturePayPalOrder(providerId,order.orderCode,amount)
    .then(receipt=>db.confirmPayPalPayment({...receipt,orderId:order.id,mode:paypalMode}))
    .finally(()=>inFlight.delete(key));
  inFlight.set(key,pending);
  return pending;
}

// Use the same file override as the paid download page. Do not return the URL before payment.
export async function havePayPalDownloads(productIds:number[]) {
  const ids=[...new Set(productIds)];
  if (!ids.length) return false;
  const connection=await db.getDb();
  if (connection) {
    const rows=await connection.select({id:products.id,file:products.fileUrl,override:productDownloadLinks.driveUrl})
      .from(products).leftJoin(productDownloadLinks,eq(products.id,productDownloadLinks.productId))
      .where(and(inArray(products.id,ids),eq(products.type,"digital")));
    return rows.length===ids.length && rows.every(row=>!!fileDownloadUrl(row.override ?? row.file));
  }
  if (process.env.NODE_ENV==="production") throw new Error("PAYPAL_STORAGE_UNAVAILABLE");
  const catalog=await db.getAdminProducts();
  return ids.every(id=>catalog.some(p=>p.id===id && p.type==="digital" && !!fileDownloadUrl(p.fileUrl)));
}

async function pendingPayPalOrders(mode:"sandbox"|"live", cursor:number, limit:number, since:Date) {
  const methods=[methodFor(mode,true),methodFor(mode,false)];
  const connection=await db.getDb();
  const o=ordersTable;
  if (connection) return connection.select({id:o.id,userId:o.userId,createdAt:o.createdAt})
    .from(o).where(and(gt(o.id,cursor),gte(o.createdAt,since),eq(o.status,"pending"),
      eq(o.paymentStatus,"pending"),eq(o.hasPhysicalItems,false),eq(o.isDeleted,false),
      inArray(o.paymentMethod,methods),isNotNull(o.paymentReference)))
    .orderBy(asc(o.id)).limit(limit);
  if (process.env.NODE_ENV==="production") throw new Error("PAYPAL_STORAGE_UNAVAILABLE");
  return (await db.getOrders(undefined,true)).filter(row=>row.id>cursor && row.createdAt>=since && row.status==="pending" &&
    row.paymentStatus==="pending" && !row.hasPhysicalItems && !row.isDeleted &&
    methods.includes(row.paymentMethod) && row.paymentReference)
    .sort((a,b)=>a.id-b.id).slice(0,limit).map(({id,userId,createdAt})=>({id,userId,createdAt}));
}

const minute=60_000;
const batchSize=50;
const nextCheck=new Map<number,number>();
let cursor=0;

// Scan bound digital checkouts only. Do not rely on the buyer keeping the tab open.
// Older pending captures are revisited less often. Restarts recover from the DB.
export async function reconcilePayPal(now=Date.now()) {
  if (!isPayPalConfigured()) return 0;
  const rows=await pendingPayPalOrders(paypalMode, cursor, batchSize, new Date(now-10*24*60*minute));
  let completed=0;
  for (const [id,at] of nextCheck) if (at<=now) nextCheck.delete(id);
  const due=rows.filter(row=>!nextCheck.has(row.id));
  for (let start=0;start<due.length;start+=3) {
    await Promise.all(due.slice(start,start+3).map(async row=>{
      const age=now-row.createdAt.getTime();
      const delay=age<15*minute ? 30_000 : age<180*minute ? 3*minute : age<24*60*minute ? 20*minute : 120*minute;
      nextCheck.set(row.id,now+delay);
      try {
        const order=await db.getOrderPaymentForUser(row.userId,row.id);
        if (!order?.paymentReference || order.status!=="pending" || order.paymentStatus!=="pending") return;
        await settlePayPal(order,order.paymentReference);
        nextCheck.delete(row.id);
        completed++;
      } catch (err) {
        if (err instanceof Error && ["PAYPAL_PAYMENT_PENDING","PAYPAL_CAPTURE_NOT_COMPLETED"].includes(err.message)) return;
        console.warn("[PayPal] Recovery will retry order",row.id);
      }
    }));
  }
  cursor=rows.length===batchSize ? rows[rows.length-1].id : 0;
  return completed;
}

export function startPayPalRecovery() {
  if (paypalMode!=="live" || !isPayPalConfigured()) return;
  async function tick() {
    try { await reconcilePayPal(); }
    catch { console.warn("[PayPal] Unable to load pending payments, will retry"); }
    finally { setTimeout(tick,30_000).unref(); }
  }
  setTimeout(tick,15_000).unref();
}
