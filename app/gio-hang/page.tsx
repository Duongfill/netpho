"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { useCartPricing } from "@/components/useCartPricing";
import { ProductArt } from "@/components/ProductArt";
import { formatVND } from "@/lib/format";
import { FREESHIP_THRESHOLD } from "@/lib/shipping";

export default function CartPage() {
  const { items, ready, setQuantity, remove } = useCart();
  const { priced, loading, coupon, setCoupon } = useCartPricing();
  const [input, setInput] = useState("");

  if (!ready || (loading && !priced && items.length > 0)) {
    return (
      <div className="container-page py-20 text-center text-sm text-subtext" role="status">
        Đang tải giỏ hàng…
      </div>
    );
  }

  if (items.length === 0 || !priced || priced.lines.length === 0) {
    return (
      <div className="container-page py-24 text-center">
        <h1 className="text-2xl font-extrabold">Giỏ hàng trống</h1>
        <p className="mt-2 text-sm text-subtext">Chưa có sản phẩm nào trong giỏ hàng của bạn.</p>
        <Link href="/san-pham" className="btn-primary mt-6">
          Tiếp tục mua sắm
        </Link>
      </div>
    );
  }

  const progress = Math.min(100, Math.round((priced.subtotal / FREESHIP_THRESHOLD) * 100));

  return (
    <div className="container-page py-10">
      <h1 className="mb-8 text-3xl font-extrabold">Giỏ hàng</h1>

      {priced.issues.length > 0 && (
        <div role="alert" className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          {priced.issues.map((m) => (
            <p key={m}>{m}</p>
          ))}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <ul className="divide-y divide-line rounded-2xl border border-line">
          {priced.lines.map((l) => (
            <li key={l.variantId} className="flex gap-4 p-4">
              <Link href={`/san-pham/${l.slug}`} className="h-28 w-24 shrink-0 overflow-hidden rounded-xl border border-line">
                <ProductArt
                  imageUrl={l.imageUrl}
                  alt={l.name}
                  hex={l.colorHex || l.accentHex}
                  categorySlug={l.categorySlug}
                  name={l.name}
                />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <Link href={`/san-pham/${l.slug}`} className="line-clamp-2 text-sm font-bold hover:text-cobalt">
                  {l.name}
                </Link>
                <p className="mt-1 text-xs text-subtext">
                  {l.colorName} • Size {l.size}
                </p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                  <div className="inline-flex items-center rounded-xl border border-line">
                    <button
                      onClick={() => setQuantity(l.variantId, l.quantity - 1)}
                      className="h-9 w-9 font-bold hover:bg-canvas"
                      aria-label="Giảm số lượng"
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-sm font-bold">{l.quantity}</span>
                    <button
                      onClick={() => setQuantity(l.variantId, Math.min(l.stock, l.quantity + 1))}
                      disabled={l.quantity >= Math.min(10, l.stock)}
                      className="h-9 w-9 font-bold hover:bg-canvas disabled:opacity-30"
                      aria-label="Tăng số lượng"
                    >
                      +
                    </button>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-extrabold">{formatVND(l.lineTotal)}</p>
                    <button onClick={() => remove(l.variantId)} className="text-xs font-semibold text-coral hover:underline">
                      Xóa
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="h-fit space-y-5 rounded-2xl border border-line p-5">
          <div>
            <div className="mb-1.5 flex justify-between text-xs font-bold">
              <span>
                {priced.freeShipRemaining > 0
                  ? `Mua thêm ${formatVND(priced.freeShipRemaining)} để được freeship`
                  : "🎉 Bạn được miễn phí vận chuyển!"}
              </span>
              <span className="text-cobalt">{progress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-canvas">
              <div className="h-full rounded-full bg-cobalt transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setCoupon(input);
              setInput("");
            }}
            className="space-y-2"
          >
            <label htmlFor="coupon" className="label">
              Mã giảm giá
            </label>
            <div className="flex gap-2">
              <input
                id="coupon"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={coupon || "Nhập mã"}
                className="input !py-2.5 uppercase"
              />
              <button className="btn-outline !px-4">Áp dụng</button>
            </div>
            {priced.coupon && (
              <p className="text-xs font-semibold text-emerald-600">
                Đã áp dụng <b>{priced.coupon.code}</b>: {priced.coupon.description}{" "}
                <button type="button" onClick={() => setCoupon("")} className="underline">
                  Gỡ
                </button>
              </p>
            )}
            {priced.couponError && (
              <p role="alert" className="text-xs font-semibold text-coral">
                {priced.couponError}
              </p>
            )}
          </form>

          <dl className="space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-subtext">Tạm tính</dt>
              <dd className="font-semibold">{formatVND(priced.subtotal)}</dd>
            </div>
            {priced.discount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <dt>Giảm giá</dt>
                <dd className="font-semibold">-{formatVND(priced.discount)}</dd>
              </div>
            )}
            <div className="flex justify-between text-subtext">
              <dt>Phí vận chuyển</dt>
              <dd>Tính ở bước thanh toán</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-base font-extrabold">
              <dt>Tạm tính sau giảm</dt>
              <dd className="text-coral">{formatVND(priced.subtotal - priced.discount)}</dd>
            </div>
          </dl>

          <Link href="/thanh-toan" className="btn-primary w-full">
            Tiến hành thanh toán
          </Link>
          <Link href="/san-pham" className="block text-center text-xs font-bold text-subtext hover:text-ink">
            ← Tiếp tục mua sắm
          </Link>
        </aside>
      </div>
    </div>
  );
}
