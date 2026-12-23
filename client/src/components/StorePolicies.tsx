import { useEffect, useId, useState } from "react";
import {
  policies,
  publicStore,
  priceNotice,
  downloadNotice,
  deliveryNotice,
} from "@shared/policies";
import { trpc } from "@/lib/trpc";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { beginOAuth } from "@/const";
import { getClientLanguage } from "@/lib/i18n";

export function StorePolicies() {
  const { data } = trpc.store.publicMerchant.useQuery(undefined, {
    staleTime: 30_000,
  });
  const email = data?.supportEmail || publicStore.supportEmail;
  return (
    <div
      lang="vi"
      className="mx-auto grid max-w-7xl gap-5 border-t border-stone-200 px-4 pt-6 pb-28 text-sm sm:px-8 md:grid-cols-[1fr_2fr] md:pb-8"
    >
      <div className="space-y-1 leading-relaxed [overflow-wrap:anywhere]">
        <h2 className="font-bold text-slate-950">{publicStore.name}</h2>
        <p>Chủ hộ · {data?.representative || publicStore.representative}</p>
        <p>Trụ sở · {data?.address || publicStore.address}</p>
        {data?.taxId && <p>Mã số thuế · {data.taxId}</p>}
        {data?.registrationNumber && <p>Mã số đăng ký hộ kinh doanh · {data.registrationNumber}</p>}
        {data?.issuedOn && <p>Ngày đăng ký lần đầu · {data.issuedOn}</p>}
        {data?.issuedBy && <p>Nơi cấp · {data.issuedBy}</p>}
        <p>
          Điện thoại ·{" "}
          <a className="text-blue-800 underline" href="tel:+84963898871">
            0963 898 871
          </a>
        </p>
        <p>
          Email hỗ trợ ·{" "}
          <a className="text-blue-800 underline" href={`mailto:${email}`}>{email}</a>
        </p>
      </div>
      <nav aria-label="Chính sách cửa hàng">
        <h2 className="mb-2 font-bold text-slate-950">Chính sách cửa hàng</h2>
        <div className="grid gap-x-5 sm:grid-cols-2">
          {policies.map(([path, title]) => (
            <a
              key={path}
              href={path}
              className="flex min-h-10 items-center py-1 text-blue-800 underline-offset-4 hover:underline"
            >
              {title}
            </a>
          ))}
        </div>
      </nav>
    </div>
  );
}

type ConsentProps = {
  vi: boolean;
  checked: boolean;
  onChange: (checked: boolean) => void;
  account?: boolean;
  disabled?: boolean;
};
export function Consent({
  vi,
  checked,
  onChange,
  account,
  disabled,
}: ConsentProps) {
  const id = useId();
  return (
    <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3 text-sm leading-relaxed text-slate-800">
      <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-blue-800">
        {policies
          .map(([path, title], i) => ({ path, title, i }))
          .filter(({ i }) =>
            account
              ? [0, 1, 2, 7].includes(i)
              : [0, 1, 2, 3, 4, 5, 6].includes(i),
          )
          .map(({ path, title }) => (
            <a
              key={path}
              href={path}
              target="_blank"
              rel="noopener"
              lang="vi"
              className="py-1 underline underline-offset-2"
            >
              {title}
            </a>
          ))}
      </div>
      <label
        htmlFor={id}
        className="flex cursor-pointer items-start gap-3 font-semibold"
      >
        <input
          type="checkbox"
          id={id}
          required
          disabled={disabled}
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-0.5 size-5 shrink-0 accent-blue-700"
        />
        {account
          ? vi
            ? "Tôi đã đọc và đồng ý với điều kiện hoạt động, quyền, nghĩa vụ và chính sách bảo mật."
            : "I accept the terms of use, rights, obligations and privacy policy."
          : vi
            ? "Tôi đã kiểm tra các thông tin trên và đồng ý với điều khoản giao dịch cùng các chính sách áp dụng."
            : "I have reviewed the details above and agree to the terms and applicable policies."}
      </label>
    </div>
  );
}

export function DeliveryTerms({
  vi,
  physical,
  digital,
}: {
  vi: boolean;
  physical: boolean;
  digital: boolean;
}) {
  return (
    <div className="space-y-1 text-xs leading-relaxed text-slate-700">
      {digital && (
        <p>
          {vi
            ? downloadNotice
            : "Download after payment confirmation. Account downloads are available for seven days."}
        </p>
      )}
      {physical && (
        <p>
          {vi
            ? deliveryNotice
            : "Domestic SPX delivery in 2–5 working days after confirmation for in-stock orders. Preorders take an estimated 7–10 days."}
        </p>
      )}
      <p>
        {vi
          ? priceNotice
          : "Product prices include applicable taxes and fees. Delivery is shown separately."}
      </p>
    </div>
  );
}

// Every OAuth entry can result in the creation of a local account on first login.
export function OAuthReview() {
  const [open, setOpen] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const vi = getClientLanguage() === "vi";
  useEffect(() => {
    const review = () => {
      setAccepted(false);
      setOpen(true);
    };
    window.addEventListener("dhl-review-account", review);
    return () => window.removeEventListener("dhl-review-account", review);
  }, []);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogTitle>
          {vi ? "Tiếp tục với tài khoản của bạn" : "Continue with your account"}
        </DialogTitle>
        <DialogDescription>
          {vi
            ? "Lần đầu đăng nhập, DHL Stores sẽ tạo tài khoản để lưu đơn và quyền tải của bạn."
            : "On your first sign-in we will create a store account to keep your orders and downloads."}
        </DialogDescription>
        <Consent account vi={vi} checked={accepted} onChange={setAccepted} />
        <button
          type="button"
          disabled={!accepted}
          onClick={() => {
            if (accepted) beginOAuth();
          }}
          className="min-h-11 rounded-xl bg-slate-900 px-4 font-bold text-white disabled:opacity-40"
        >
          {vi ? "Tiếp tục đăng nhập" : "Continue to sign in"}
        </button>
      </DialogContent>
    </Dialog>
  );
}

type StoredOrder = {
  totalAmount: string | number;
  paymentMethod?: string | null;
  shippingFee?: string | null;
  discountAmount?: string | null;
  discountCode?: string | null;
  hasPhysicalItems?: boolean | null;
  items?: Array<{
    id: number;
    productId: number;
    quantity: number;
    price: string;
    product?: { name: string; type: string } | null;
    variantLabel?: string | null;
    attributes?: string | null;
  }>;
};

export function storedTotal(order: StoredOrder) {
  // Existing PayPal settlement format, identical to paypalCaptureOrder on the server.
  return order.paymentMethod?.startsWith("paypal_")
    ? "$" + (Number(order.totalAmount) / 2).toFixed(2) + " USD"
    : Number(order.totalAmount).toLocaleString("vi-VN") + " ₫";
}

export function OrderReceipt({ order }: { order: StoredOrder }) {
  const usd = order.paymentMethod?.startsWith("paypal_");
  const money = (n: number) => n.toLocaleString("vi-VN") + " ₫";
  const subtotal =
    order.items?.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0) ?? 0;
  return (
    <details className="my-3 rounded-lg bg-slate-50 p-3 text-sm leading-relaxed text-slate-800">
      <summary className="cursor-pointer font-bold">Chi tiết giao dịch</summary>
      <ul className="my-2 list-disc pl-5">
        {order.items?.map((item) => (
          <li key={item.id} className="break-words">
            {[
              item.product?.name || "#" + item.productId,
              item.variantLabel,
              item.attributes,
            ]
              .filter(Boolean)
              .join(" · ")}{" "}
            × {item.quantity}
          </li>
        ))}
      </ul>
      {!usd && (
        <p>
          Tiền hàng {money(subtotal)} · Giảm{" "}
          {money(Number(order.discountAmount || 0))} {order.discountCode || ""}{" "}
          · Vận chuyển {money(Number(order.shippingFee || 0))}
        </p>
      )}
      {usd && (
        <p>Thanh toán USD theo tổng tiền PayPal đã xác nhận khi đặt hàng.</p>
      )}
      <p>
        {usd
          ? "PayPal"
          : order.paymentMethod === "wallet_balance"
            ? "Số dư tài khoản"
            : "Chuyển khoản ngân hàng"}{" "}
        · <strong>{storedTotal(order)}</strong>
      </p>
      <DeliveryTerms
        vi
        physical={!!order.hasPhysicalItems}
        digital={
          !order.hasPhysicalItems ||
          !!order.items?.some((i) => i.product?.type === "digital")
        }
      />
      <a href="/dieu-khoan" className="text-blue-800 underline">
        Điều khoản giao dịch
      </a>
    </details>
  );
}
