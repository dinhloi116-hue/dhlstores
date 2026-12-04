import { ENV } from "./_core/env";

const PAYPAL_SANDBOX_API = "https://api-m.sandbox.paypal.com";

type PayPalLink = { href: string; rel: string; method?: string };
type PayPalOrder = { id: string; status: string; links?: PayPalLink[] };
type PayPalCaptureOrder = {
  id: string;
  status: string;
  purchase_units?: Array<{ payments?: { captures?: Array<{ id: string; status: string; amount?: { value?: string; currency_code?: string } }> } }>;
};

function requireCredentials() {
  if (!ENV.paypalClientId || !ENV.paypalClientSecret) throw new Error("PAYPAL_NOT_CONFIGURED");
}

async function getAccessToken() {
  requireCredentials();
  const basic = Buffer.from(`${ENV.paypalClientId}:${ENV.paypalClientSecret}`).toString("base64");
  const response = await fetch(`${PAYPAL_SANDBOX_API}/v1/oauth2/token`, {
    method: "POST",
    headers: { Authorization: `Basic ${basic}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials",
  });
  if (!response.ok) throw new Error("PAYPAL_AUTH_FAILED");
  const data = await response.json() as { access_token?: string };
  if (!data.access_token) throw new Error("PAYPAL_AUTH_FAILED");
  return data.access_token;
}

async function paypalRequest<T>(path: string, init: RequestInit = {}) {
  const token = await getAccessToken();
  const response = await fetch(`${PAYPAL_SANDBOX_API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init.headers || {}) },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    console.error(`[PayPal] ${path} failed`, response.status, body);
    throw new Error("PAYPAL_REQUEST_FAILED");
  }
  return body as T;
}

export function isPayPalConfigured() {
  return Boolean(ENV.paypalClientId && ENV.paypalClientSecret);
}

export async function createPayPalOrder(input: { amountUsd: number; referenceId: string; returnUrl: string; cancelUrl: string; description: string }) {
  if (!Number.isFinite(input.amountUsd) || input.amountUsd <= 0 || input.amountUsd > 10_000) throw new Error("PAYPAL_INVALID_AMOUNT");
  const order = await paypalRequest<PayPalOrder>("/v2/checkout/orders", {
    method: "POST",
    headers: { "PayPal-Request-Id": `dhl-${input.referenceId}` },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [{ reference_id: input.referenceId, description: input.description.slice(0, 127), amount: { currency_code: "USD", value: input.amountUsd.toFixed(2) } }],
      application_context: { brand_name: "DHL Stores", user_action: "PAY_NOW", return_url: input.returnUrl, cancel_url: input.cancelUrl },
    }),
  });
  const approvalUrl = order.links?.find(link => link.rel === "approve")?.href;
  if (!order.id || !approvalUrl) throw new Error("PAYPAL_INVALID_RESPONSE");
  return { paypalOrderId: order.id, approvalUrl, status: order.status };
}

export async function capturePayPalOrder(paypalOrderId: string) {
  if (!/^[A-Z0-9-]{8,80}$/i.test(paypalOrderId)) throw new Error("PAYPAL_INVALID_ORDER");
  const capture = await paypalRequest<PayPalCaptureOrder>(`/v2/checkout/orders/${encodeURIComponent(paypalOrderId)}/capture`, {
    method: "POST",
    headers: { "PayPal-Request-Id": `dhl-capture-${paypalOrderId}` },
    body: "{}",
  });
  const captured = capture.purchase_units?.flatMap(unit => unit.payments?.captures || []).find(item => item.status === "COMPLETED");
  if (capture.status !== "COMPLETED" || !captured?.id) throw new Error(capture.status === "PENDING" ? "PAYPAL_PAYMENT_PENDING" : "PAYPAL_CAPTURE_NOT_COMPLETED");
  return { paypalOrderId: capture.id, captureId: captured.id, amountUsd: Number(captured.amount?.value || 0), currency: captured.amount?.currency_code || "USD" };
}
