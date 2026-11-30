"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { placeOrderAction, type CheckoutState } from "@/app/actions/checkout";
import { useCart } from "@/components/CartProvider";
import { useCartPricing } from "@/components/useCartPricing";
import { formatVND } from "@/lib/format";
import { FREESHIP_THRESHOLD, SHIPPING_ZONES, type ShippingZone } from "@/lib/shipping";

type Defaults = { name: string; phone: string; email: string };

export function CheckoutForm({ defaults, loggedIn }: { defaults: Defaults; loggedIn: boolean }) {
  const { items, ready } = useCart();
  const [zone, setZone] = useState<ShippingZone>("NOI_THANH");
  const [payment, setPayment] = useState<"COD" | "BANK_TRANSFER">("COD");
  const { priced, loading, coupon } = useCartPricing(zone);
  const [state, action, pending] = useActionState<CheckoutState, FormData>(placeOrderAction, undefined);

  if (!ready || (loading && !priced && items.length > 0)) {
    return (
      <p className="py-16 text-center text-sm text-subtext" role="status">
        Đang tải…
      </p>
    );
  }

  if (!priced || priced.lines.length === 0) {
    return (
      <div className="py-20 text-center">
        <p className="font-bold">Giỏ hàng của bạn đang trống.</p>
        <Link href="/san-pham" className="btn-primary mt-5">
          Tiếp tục mua sắm
        </Link>
      </div>
    );
  }

  const cartPayload = JSON.stringify(items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })));

  return (
    <form action={action} className="grid gap-8 lg:grid-cols-[1fr_400px]">
      <input type="hidden" name="cart" value={cartPayload} />
      <input type="hidden" name="couponCode" value={priced.coupon?.code ?? ""} />

      <div className="space-y-8">
        {!loggedIn && (
          <p className="rounded-2xl bg-canvas p-4 text-sm text-subtext">
            Bạn có thể đặt hàng mà không cần tài khoản.{" "}
            <Link href="/dang-nhap?next=/thanh-toan" className="font-bold text-cobalt underline">
              Đăng nhập
            </Link>{" "}
            để lưu lịch sử đơn hàng.
          </p>
        )}

        <section aria-labelledby="ship-title" className="space-y-4">
          <h2 id="ship-title" className="text-lg font-extrabold">
            Thông tin giao hàng
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="customerName" className="label">Họ và tên *</label>
              <input id="customerName" name="customerName" required autoComplete="name" defaultValue={defaults.name} className="input" />
            </div>
            <div>
              <label htmlFor="phone" className="label">Số điện thoại *</label>
              <input id="phone" name="phone" required inputMode="tel" autoComplete="tel" defaultValue={defaults.phone} className="input" />
            </div>
          </div>
          <div>
            <label htmlFor="email" className="label">Email (không bắt buộc)</label>
            <input id="email" name="email" type="email" autoComplete="email" defaultValue={defaults.email} className="input" />
          </div>
          <div>
            <label htmlFor="zone" className="label">Khu vực giao hàng *</label>
            <select
              id="zone"
              name="zone"
              value={zone}
              onChange={(e) => setZone(e.target.value as ShippingZone)}
              className="input"
            >
              {(Object.keys(SHIPPING_ZONES) as ShippingZone[]).map((z) => (
                <option key={z} value={z}>
                  {SHIPPING_ZONES[z].label} ({formatVND(SHIPPING_ZONES[z].fee)})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="address" className="label">Địa chỉ chi tiết *</label>
            <textarea
              id="address"
              name="address"
              required
              rows={2}
              autoComplete="street-address"
              placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành"
              className="input"
            />
          </div>
          <div>
            <label htmlFor="note" className="label">Ghi chú</label>
            <textarea id="note" name="note" rows={2} maxLength={500} placeholder="Giờ nhận hàng, lưu ý cho shipper…" className="input" />
          </div>
        </section>

        <section aria-labelledby="pay-title" className="space-y-3">
          <h2 id="pay-title" className="text-lg font-extrabold">
            Phương thức thanh toán
          </h2>
          {(
            [
              ["COD", "Thanh toán khi nhận hàng (COD)", "Trả tiền mặt cho shipper khi nhận đơn."],
              ["BANK_TRANSFER", "Chuyển khoản ngân hàng (QR)", "Quét mã QR sau khi đặt hàng. Đơn được xác nhận sau khi shop nhận tiền."],
            ] as const
          ).map(([value, title, desc]) => (
            <label
              key={value}
              className={`flex cursor-pointer gap-3 rounded-2xl border p-4 transition-colors ${
                payment === value ? "border-cobalt bg-blue-50/50" : "border-line hover:border-ink"
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value={value}
                checked={payment === value}
                onChange={() => setPayment(value)}
                className="mt-1 accent-cobalt"
              />
              <span>
                <span className="block text-sm font-bold">{title}</span>
                <span className="block text-xs text-subtext">{desc}</span>
              </span>
            </label>
          ))}
        </section>
      </div>

      <aside className="h-fit space-y-5 rounded-2xl border border-line p-5">
        <h2 className="text-lg font-extrabold">Đơn hàng ({priced.lines.reduce((s, l) => s + l.quantity, 0)} sản phẩm)</h2>

        {priced.issues.length > 0 && (
          <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            {priced.issues.map((m) => (
              <p key={m}>{m}</p>
            ))}
          </div>
        )}

        <ul className="max-h-72 space-y-3 overflow-y-auto pr-1">
          {priced.lines.map((l) => (
            <li key={l.variantId} className="flex justify-between gap-3 text-sm">
              <span className="min-w-0">
                <span className="line-clamp-2 font-semibold">{l.name}</span>
                <span className="text-xs text-subtext">
                  {l.colorName} • {l.size} • x{l.quantity}
                </span>
              </span>
              <span className="shrink-0 font-bold">{formatVND(l.lineTotal)}</span>
            </li>
          ))}
        </ul>

        <dl className="space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-subtext">Tạm tính</dt>
            <dd className="font-semibold">{formatVND(priced.subtotal)}</dd>
          </div>
          {priced.discount > 0 && (
            <div className="flex justify-between text-emerald-600">
              <dt>Giảm giá ({priced.coupon?.code})</dt>
              <dd className="font-semibold">-{formatVND(priced.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-subtext">Phí vận chuyển</dt>
            <dd className="font-semibold">{priced.shippingFee === 0 ? "Miễn phí" : formatVND(priced.shippingFee)}</dd>
          </div>
          {priced.freeShipRemaining > 0 && (
            <p className="text-xs text-subtext">Mua thêm {formatVND(priced.freeShipRemaining)} (từ {formatVND(FREESHIP_THRESHOLD)}) để miễn phí vận chuyển.</p>
          )}
          <div className="flex justify-between border-t border-line pt-3 text-base font-extrabold">
            <dt>Tổng cộng</dt>
            <dd className="text-coral">{formatVND(priced.total)}</dd>
          </div>
        </dl>

        {coupon && priced.couponError && (
          <p role="status" className="rounded-xl bg-amber-50 p-3 text-xs font-semibold text-amber-900">
            Mã {coupon} chưa áp dụng được: {priced.couponError} Đơn sẽ được đặt không kèm giảm giá.
          </p>
        )}
        {state?.error && (
          <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-coral">
            {state.error}
          </p>
        )}

        <button className="btn-primary w-full" disabled={pending || loading || priced.issues.length > 0}>
          {pending ? "Đang đặt hàng…" : "Đặt hàng"}
        </button>
        <Link href="/gio-hang" className="block text-center text-xs font-bold text-subtext hover:text-ink">
          ← Quay lại giỏ hàng
        </Link>
      </aside>
    </form>
  );
}
