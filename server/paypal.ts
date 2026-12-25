import { ENV } from "./_core/env";

export const paypalMode = ENV.isProduction ? "live" : "sandbox";
const PAYPAL_API = ENV.isProduction ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
const clientId = (ENV.isProduction ? ENV.paypalLiveClientId : ENV.paypalClientId).trim();
const clientSecret = (ENV.isProduction ? ENV.paypalLiveClientSecret : ENV.paypalClientSecret).trim();

type PayPalLink = { href: string; rel: string; method?: string };
type PayPalOrder = { id: string; status: string; links?: PayPalLink[]; purchase_units?: Array<{ reference_id?: string; amount?: { value?: string; currency_code?: string } }> };
type PayPalCaptureOrder = {
  id: string;
  status: string;
  purchase_units?: Array<{ payments?: { captures?: Array<{ id: string; status: string; amount?: { value?: string; currency_code?: string } }> } }>;
};

function requireCredentials() {
  if (!isPayPalConfigured()) throw new Error("PAYPAL_NOT_CONFIGURED");
}

let authorization:{token:string;until:number}|undefined;
let refreshing:Promise<string>|undefined;
let retryAuthorizationAfter=0;

// Return only readiness to the checkout. Concurrent visits share an OAuth request.
// A bad key must not create orders or silently downgrade a card to a manual invoice.
export async function payPalCheckoutReady() {
  if (!isPayPalConfigured() || Date.now()<retryAuthorizationAfter) return false;
  try {
    await getAccessToken();
    return true;
  } catch {
    retryAuthorizationAfter=Date.now()+30_000;
    return false;
  }
}

async function getAccessToken() {
  if (authorization && authorization.until>Date.now()) return authorization.token;
  if (!refreshing) refreshing=requestAccessToken().finally(()=>{refreshing=undefined;});
  return refreshing;
}

export async function verifyPayPalConnection() {
  // Owner-only check. No checkout, payment or credentials are returned.
  try {
    await requestAccessToken();
    retryAuthorizationAfter=0;
    return {connected:true,mode:paypalMode};
  } catch {
    authorization=undefined;
    retryAuthorizationAfter=Date.now()+30_000;
    return {connected:false,mode:paypalMode};
  }
}

async function requestAccessToken() {
  requireCredentials();
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const response = await fetch(`${PAYPAL_API}/v1/oauth2/token`, {
    method: "POST",
    signal: AbortSignal.timeout(15000),
    headers: { Authorization: `Basic ${basic}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials",
  });
  if (!response.ok) throw new Error("PAYPAL_AUTH_FAILED");
  const data = await response.json() as { access_token?: string; expires_in?:number };
  if (!data.access_token) throw new Error("PAYPAL_AUTH_FAILED");
  const lifetime=Math.min(Number(data.expires_in)-60,1800);
  if (lifetime>0) authorization={token:data.access_token,until:Date.now()+lifetime*1000};
  return data.access_token;
}

async function paypalRequest<T>(path: string, init: RequestInit = {}) {
  const token = await getAccessToken();
  const response = await fetch(`${PAYPAL_API}${path}`, {
    signal: AbortSignal.timeout(20000),
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init.headers || {}) },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status===401) authorization=undefined;
    console.error("[PayPal] Request failed",response.status);
    throw new Error("PAYPAL_REQUEST_FAILED");
  }
  return body as T;
}

export function isPayPalConfigured() {
  return Boolean(clientId && clientSecret);
}

export async function createPayPalOrder(input: { amountUsd: number; referenceId: string; returnUrl: string; cancelUrl: string; description: string; preferCard?: boolean }) {
  if (!Number.isFinite(input.amountUsd) || input.amountUsd <= 0 || input.amountUsd > 10_000) throw new Error("PAYPAL_INVALID_AMOUNT");
  const order = await paypalRequest<PayPalOrder>("/v2/checkout/orders", {
    method: "POST",
    headers: { "PayPal-Request-Id": `dhl-${input.referenceId}` },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [{ reference_id: input.referenceId, description: input.description.slice(0, 127), amount: { currency_code: "USD", value: input.amountUsd.toFixed(2) } }],
      // Both flows are hosted by PayPal. Guest checkout is subject to PayPal eligibility.
      payment_source: { paypal: { experience_context: {
        brand_name: "DHL Stores", shipping_preference: "NO_SHIPPING", user_action: "PAY_NOW",
        landing_page: input.preferCard ? "GUEST_CHECKOUT" : "NO_PREFERENCE",
        return_url: input.returnUrl, cancel_url: input.cancelUrl,
      } } },
    }),
  });
  const approvalUrl = order.links?.find(link => link.rel === "payer-action" || link.rel === "approve")?.href;
  if (!order.id || !approvalUrl) throw new Error("PAYPAL_INVALID_RESPONSE");
  const target = new URL(approvalUrl);
  if (target.protocol !== "https:" || target.username || target.password || target.port ||
      !["www.paypal.com","paypal.com","www.sandbox.paypal.com","sandbox.paypal.com"].includes(target.hostname) ||
      (target.hostname.includes("sandbox") !== (paypalMode === "sandbox")))
    throw new Error("PAYPAL_INVALID_RESPONSE");
  return { paypalOrderId: order.id, approvalUrl, status: order.status };
}

export async function capturePayPalOrder(paypalOrderId: string, referenceId: string, expectedUsd: number) {
  if (!/^[A-Z0-9-]{8,80}$/i.test(paypalOrderId)) throw new Error("PAYPAL_INVALID_ORDER");
  const orderPath = `/v2/checkout/orders/${encodeURIComponent(paypalOrderId)}`;
  const order = await paypalRequest<PayPalOrder & PayPalCaptureOrder>(orderPath);
  const unit = order.purchase_units?.[0];
  if (order.id !== paypalOrderId || order.purchase_units?.length !== 1 || unit?.reference_id !== referenceId) throw new Error("PAYPAL_ORDER_MISMATCH");
  if (unit.amount?.currency_code !== "USD" || Number(unit.amount.value) !== expectedUsd) throw new Error("PAYPAL_AMOUNT_MISMATCH");

  if (order.status !== "APPROVED" && order.status !== "COMPLETED") throw new Error("PAYPAL_PAYMENT_PENDING");
  // A pending/declined capture is not an invitation to submit a second charge.
  const existing = unit.payments?.captures?.length;
  if (existing && order.status !== "COMPLETED") throw new Error("PAYPAL_CAPTURE_NOT_COMPLETED");
  let capture = order.status === "COMPLETED" ? order : await paypalRequest<PayPalCaptureOrder>(`${orderPath}/capture`, {
    method: "POST",
    headers: { "PayPal-Request-Id": `dhl-capture-${paypalOrderId}`, Prefer: "return=representation" },
    body: "{}",
  });
  // A minimal capture response has no receipt. Read the order once, never charge again.
  if (capture.id===paypalOrderId && capture.status==="COMPLETED" &&
      order.status!=="COMPLETED" && !capture.purchase_units?.some(unit=>unit.payments?.captures?.length)) {
    const receipt=await paypalRequest<PayPalOrder & PayPalCaptureOrder>(orderPath);
    const item=receipt.purchase_units?.[0];
    if (receipt.id!==paypalOrderId || receipt.purchase_units?.length!==1 || item?.reference_id!==referenceId ||
        item.amount?.currency_code!=="USD" || Number(item.amount.value)!==expectedUsd)
      throw new Error("PAYPAL_ORDER_MISMATCH");
    capture=receipt;
  }
  if (capture.purchase_units?.length!==1) throw new Error("PAYPAL_CAPTURE_NOT_COMPLETED");
  const payments = capture.purchase_units?.flatMap(unit => unit.payments?.captures || []) || [];
  const captured = payments.length === 1 && payments[0].status === "COMPLETED" ? payments[0] : undefined;
  if (capture.status !== "COMPLETED" || !captured?.id) throw new Error(capture.status === "PENDING" ? "PAYPAL_PAYMENT_PENDING" : "PAYPAL_CAPTURE_NOT_COMPLETED");
  if (capture.id !== paypalOrderId || captured.amount?.currency_code !== "USD" || Number(captured.amount.value) !== expectedUsd) throw new Error("PAYPAL_AMOUNT_MISMATCH");
  return { paypalOrderId: capture.id, captureId: captured.id, amountUsd: expectedUsd };
}
