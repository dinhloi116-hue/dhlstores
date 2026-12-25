import { fileDownloadUrl, paypalPrice } from "../shared/digital-payment";
import { ENV } from "./_core/env";

export type OrderConfirmationSnapshot = {
  orderCode: string;
  createdAt: Date;
  totalAmount: string | number;
  paymentMethod: string;
  customerEmail: string;
  shippingName?: string | null;
  shippingPhone?: string | null;
  shippingAddress?: string | null;
  shippingNote?: string | null;
  shippingFee?: string | number | null;
  hasPhysicalItems?: boolean;
  downloads?: Array<{ name: string; url: string }>;
  items: Array<{
    name: string;
    sku?: string | null;
    variantLabel?: string | null;
    quantity: number;
    price: string | number;
  }>;
};

function escapeHtml(value: unknown) {
  return String(value ?? "").replace(/[&<>'"]/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[character] || character));
}
function money(value: string | number | null | undefined) {
  return `${Number(value || 0).toLocaleString("vi-VN")} đ`;
}
function paymentLabel(value: string) {
  if (value.startsWith("paypal_")) return "PayPal · USD";
  if (value === "wallet_balance") return "Số dư ví";
  if (value === "techcombank_manual") return "Chuyển khoản ngân hàng (xác nhận thủ công)";
  return "QR chuyển khoản SePay";
}

export async function sendOrderConfirmationEmail(snapshot: OrderConfirmationSnapshot) {
  const apiKey = ENV.resendApiKey;
  const from = ENV.resendFromEmail;
  const to = snapshot.customerEmail.trim();
  if (!apiKey || !from || !to) {
    console.warn(`[Order email] Bỏ qua ${snapshot.orderCode}: thiếu RESEND_API_KEY/RESEND_FROM_EMAIL/email khách.`);
    return false;
  }
  if (process.env.NODE_ENV === "test" && !("mock" in globalThis.fetch)) {
    console.warn(`[Order email] Bỏ qua ${snapshot.orderCode}: test chưa mock fetch.`);
    return false;
  }
  const currency = (value:string|number) => snapshot.paymentMethod.startsWith("paypal_usd_") ? paypalPrice(snapshot.paymentMethod,value) : money(value);
  const paidAmount = snapshot.paymentMethod.startsWith("paypal_") ? paypalPrice(snapshot.paymentMethod,snapshot.totalAmount) : money(snapshot.totalAmount);
  const itemRows = snapshot.items.map(item => `<tr><td style="padding:10px 0;border-bottom:1px solid #e5e7eb"><strong>${escapeHtml(item.name)}</strong>${item.variantLabel ? `<br><span style="color:#64748b;font-size:12px">${escapeHtml(item.variantLabel)}</span>` : ""}${item.sku ? `<br><span style="color:#64748b;font-size:12px">SKU: ${escapeHtml(item.sku)}</span>` : ""}</td><td style="padding:10px 0;border-bottom:1px solid #e5e7eb;text-align:center">${item.quantity}</td><td style="padding:10px 0;border-bottom:1px solid #e5e7eb;text-align:right">${currency(Number(item.price) * item.quantity)}</td></tr>`).join("");
  const textItems = snapshot.items.map(item => `- ${item.name}${item.variantLabel ? ` (${item.variantLabel})` : ""}${item.sku ? ` · SKU ${item.sku}` : ""} × ${item.quantity}: ${currency(Number(item.price) * item.quantity)}`).join("\n");
  const validDownloads = (snapshot.downloads || []).flatMap(download=>{
    const url=fileDownloadUrl(download.url);
    if (url) return [{...download,url}];
    return !snapshot.paymentMethod.startsWith("paypal_") && /^http:\/\//i.test(download.url) ? [download] : [];
  });
  const storeLogoUrl = "https://cuahangtoit-9a4r8wsz.manus.space/manus-storage/logodhlstores_c8e433ed.png";
  const downloadHtml = validDownloads.length ? `<div style="margin-top:20px;padding:16px;background:#eff6ff;border-radius:10px"><strong>Link tải tài nguyên digital</strong>${validDownloads.map(download => `<p style="margin:10px 0 0"><a href="${escapeHtml(download.url)}" style="color:#0875e1;font-weight:bold">Tải ${escapeHtml(download.name)}</a></p>`).join("")}<p style="margin:10px 0 0;color:#64748b;font-size:12px">Link tải có hiệu lực trong 7 ngày kể từ lúc thanh toán.</p></div>` : "";
  const expiryHtml = validDownloads.length ? `<div style="margin-top:14px;padding:14px 16px;background:#fff7ed;border:1px solid #fed7aa;border-radius:10px;color:#9a3412"><strong>Quan trọng: link tải hết hạn sau 7 ngày</strong><p style="margin:6px 0 0;font-size:13px">Vui lòng tải và lưu tài nguyên trước thời hạn trên. Sau 7 ngày, hệ thống có thể không mở lại link cũ.</p></div>` : "";
  const downloadText = validDownloads.length ? `\n\nLINK TẢI DIGITAL\n${validDownloads.map(download => `- ${download.name}: ${download.url}`).join("\n")}\n\nQUAN TRỌNG: Link tải hết hạn sau 7 ngày kể từ lúc thanh toán. Vui lòng tải và lưu tài nguyên trước thời hạn.` : "";
  const shippingText = snapshot.hasPhysicalItems ? `\nThông tin giao hàng:\n- Người nhận: ${snapshot.shippingName || ""}\n- Điện thoại: ${snapshot.shippingPhone || ""}\n- Địa chỉ: ${snapshot.shippingAddress || ""}${snapshot.shippingNote ? `\n- Ghi chú: ${snapshot.shippingNote}` : ""}` : "";
  const html = `<div style="font-family:Arial,sans-serif;color:#0f172a;max-width:640px;margin:auto"><div style="background:#0875e1;color:#fff;padding:20px 24px;border-radius:14px 14px 0 0"><img src="${storeLogoUrl}" alt="DHL Stores" style="display:block;max-width:190px;max-height:58px;background:#fff;border-radius:10px;padding:6px;object-fit:contain"><p style="margin:14px 0 0;font-size:12px;letter-spacing:2px;font-weight:bold">DHL STORES · DIGITAL RESOURCE HUB</p><h1 style="margin:8px 0 0;font-size:24px">Thanh toán thành công</h1></div><div style="border:1px solid #e2e8f0;border-top:0;padding:24px;border-radius:0 0 14px 14px"><p>Cảm ơn bạn đã mua hàng. Hệ thống đã ghi nhận thanh toán cho đơn <strong>${escapeHtml(snapshot.orderCode)}</strong>.</p><table style="width:100%;border-collapse:collapse;margin:18px 0"><tr><td style="padding:6px 0;color:#64748b">Thời gian</td><td style="padding:6px 0;text-align:right">${escapeHtml(snapshot.createdAt.toLocaleString("vi-VN"))}</td></tr><tr><td style="padding:6px 0;color:#64748b">Phương thức</td><td style="padding:6px 0;text-align:right">${escapeHtml(paymentLabel(snapshot.paymentMethod))}</td></tr></table><h2 style="font-size:16px">Chi tiết đơn hàng</h2><table style="width:100%;border-collapse:collapse"><thead><tr style="color:#64748b;font-size:12px"><th style="text-align:left">Sản phẩm</th><th>Số lượng</th><th style="text-align:right">Thành tiền</th></tr></thead><tbody>${itemRows}</tbody></table><div style="margin-top:16px;text-align:right"><p style="margin:4px 0;color:#64748b">Phí giao hàng: ${currency(snapshot.shippingFee || 0)}</p><p style="margin:4px 0;font-size:18px;font-weight:bold">Tổng thanh toán: ${paidAmount}</p></div>${snapshot.hasPhysicalItems ? `<div style="margin-top:20px;padding:14px;background:#f0fdf4;border-radius:10px"><strong>Thông tin giao hàng</strong><p style="margin:8px 0 0;white-space:pre-line">${escapeHtml([snapshot.shippingName, snapshot.shippingPhone, snapshot.shippingAddress, snapshot.shippingNote].filter(Boolean).join("\n"))}</p></div>` : ""}${downloadHtml}${expiryHtml}<p style="margin-top:22px;color:#64748b;font-size:13px">${validDownloads.length ? "Bạn cũng có thể xem lại link tải trong website trong 7 ngày." : "Link tải sẽ xuất hiện sau khi thanh toán được xác nhận."}</p></div></div>`;
  const text = `DHL STORES - THANH TOÁN THÀNH CÔNG\n\nMã đơn: ${snapshot.orderCode}\nThời gian: ${snapshot.createdAt.toLocaleString("vi-VN")}\nPhương thức: ${paymentLabel(snapshot.paymentMethod)}\n\nCHI TIẾT ĐƠN HÀNG\n${textItems}\n\nPhí giao hàng: ${currency(snapshot.shippingFee || 0)}\nTỔNG THANH TOÁN: ${paidAmount}${shippingText}${downloadText}`;
  try {
    const response = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" }, body: JSON.stringify({ from, to: [to], subject: `DHL Stores · Thanh toán thành công ${snapshot.orderCode}`, html, text }), signal: AbortSignal.timeout(8_000) });
    if (!response.ok) throw new Error(`Resend HTTP ${response.status}`);
    return true;
  } catch (error) {
    console.error(`[Order email] Gửi thất bại cho ${snapshot.orderCode}:`, error);
    return false;
  }
}
