import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ClearCartOnMount } from "@/components/ClearCartOnMount";
import { getCurrentUser } from "@/lib/auth";
import {
  formatDate,
  formatVND,
  ORDER_STATUS_LABEL,
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS_LABEL,
} from "@/lib/format";
import { getOrderForViewer } from "@/lib/orders";

export const metadata: Metadata = { title: "Chi tiết đơn hàng", robots: { index: false } };

type Props = { params: Promise<{ code: string }>; searchParams: Promise<{ moi?: string }> };

const STEPS = ["PENDING", "CONFIRMED", "SHIPPING", "COMPLETED"] as const;

export default async function OrderPage({ params, searchParams }: Props) {
  const { code } = await params;
  const { moi } = await searchParams;
  const order = await getOrderForViewer(code.toUpperCase());

  if (!order) {
    const user = await getCurrentUser();
    if (!user) redirect("/tra-cuu");
    notFound();
  }

  const bankId = process.env.NEXT_PUBLIC_BANK_ID;
  const bankAccount = process.env.NEXT_PUBLIC_BANK_ACCOUNT;
  const bankName = process.env.NEXT_PUBLIC_BANK_ACCOUNT_NAME;
  const needsPayment =
    order.paymentMethod === "BANK_TRANSFER" && order.paymentStatus === "UNPAID" && order.status !== "CANCELLED";
  const qrUrl =
    bankId && bankAccount
      ? `https://img.vietqr.io/image/${encodeURIComponent(bankId)}-${encodeURIComponent(bankAccount)}-compact2.png?amount=${order.total}&addInfo=${encodeURIComponent(order.code)}${bankName ? `&accountName=${encodeURIComponent(bankName)}` : ""}`
      : null;

  const stepIndex = STEPS.indexOf(order.status as (typeof STEPS)[number]);

  return (
    <div className="container-page max-w-4xl py-10">
      {moi && <ClearCartOnMount />}

      {moi && (
        <div className="mb-8 rounded-3xl bg-acid/40 p-6">
          <h1 className="text-2xl font-extrabold">Đặt hàng thành công 🎉</h1>
          <p className="mt-1 text-sm">
            Cảm ơn {order.customerName}! Mã đơn của bạn là <b>{order.code}</b>. Hãy lưu lại mã này để tra cứu đơn hàng.
          </p>
        </div>
      )}

      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          {!moi && <h1 className="text-2xl font-extrabold">Đơn hàng {order.code}</h1>}
          <p className="text-sm text-subtext">Đặt lúc {formatDate(order.createdAt)}</p>
        </div>
        <span
          className={`rounded-full px-4 py-1.5 text-sm font-bold ${
            order.status === "CANCELLED" ? "bg-red-50 text-coral" : "bg-blue-50 text-cobalt"
          }`}
        >
          {ORDER_STATUS_LABEL[order.status]}
        </span>
      </div>

      {order.status !== "CANCELLED" && (
        <ol className="mb-8 grid grid-cols-4 gap-2 text-center text-[11px] font-bold sm:text-xs" aria-label="Tiến trình đơn hàng">
          {STEPS.map((s, i) => (
            <li key={s}>
              <div className={`mb-1.5 h-1.5 rounded-full ${i <= stepIndex ? "bg-cobalt" : "bg-line"}`} />
              <span className={i <= stepIndex ? "text-ink" : "text-subtext"}>{ORDER_STATUS_LABEL[s]}</span>
            </li>
          ))}
        </ol>
      )}

      {needsPayment && (
        <section className="mb-8 rounded-3xl border-2 border-cobalt p-6" aria-labelledby="pay-title">
          <h2 id="pay-title" className="text-lg font-extrabold">Thanh toán chuyển khoản</h2>
          <div className="mt-4 grid gap-6 sm:grid-cols-[220px_1fr]">
            {qrUrl ? (
              <Image src={qrUrl} alt="Mã QR chuyển khoản" width={220} height={220} unoptimized className="rounded-2xl border border-line" />
            ) : (
              <div className="flex h-[220px] w-[220px] items-center justify-center rounded-2xl border border-dashed border-line p-4 text-center text-xs text-subtext">
                Shop chưa cấu hình tài khoản ngân hàng.
              </div>
            )}
            <dl className="space-y-2 text-sm">
              {bankId && (
                <div className="flex justify-between gap-4"><dt className="text-subtext">Ngân hàng</dt><dd className="font-bold">{bankId}</dd></div>
              )}
              {bankAccount && (
                <div className="flex justify-between gap-4"><dt className="text-subtext">Số tài khoản</dt><dd className="font-bold">{bankAccount}</dd></div>
              )}
              {bankName && (
                <div className="flex justify-between gap-4"><dt className="text-subtext">Chủ tài khoản</dt><dd className="font-bold">{bankName}</dd></div>
              )}
              <div className="flex justify-between gap-4"><dt className="text-subtext">Số tiền</dt><dd className="font-extrabold text-coral">{formatVND(order.total)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-subtext">Nội dung CK</dt><dd className="font-extrabold">{order.code}</dd></div>
              <p className="pt-2 text-xs text-subtext">
                Vui lòng ghi đúng nội dung chuyển khoản. Shop sẽ xác nhận thanh toán thủ công trong giờ làm việc.
              </p>
            </dl>
          </div>
        </section>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-line p-5">
          <h2 className="mb-3 text-sm font-extrabold">Thông tin nhận hàng</h2>
          <p className="text-sm font-bold">{order.customerName}</p>
          <p className="text-sm text-subtext">{order.phone}</p>
          <p className="mt-2 text-sm text-subtext">{order.address}</p>
          <p className="text-xs text-subtext">{order.shippingZone}</p>
          {order.note && <p className="mt-2 text-xs italic text-subtext">Ghi chú: {order.note}</p>}
        </section>
        <section className="rounded-2xl border border-line p-5">
          <h2 className="mb-3 text-sm font-extrabold">Thanh toán</h2>
          <p className="text-sm">{PAYMENT_METHOD_LABEL[order.paymentMethod]}</p>
          <p className={`mt-1 text-sm font-bold ${order.paymentStatus === "PAID" ? "text-emerald-600" : "text-amber-600"}`}>
            {PAYMENT_STATUS_LABEL[order.paymentStatus]}
          </p>
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-line">
        <ul className="divide-y divide-line">
          {order.items.map((i) => (
            <li key={i.id} className="flex justify-between gap-4 p-4 text-sm">
              <span>
                <span className="font-bold">{i.name}</span>
                <span className="block text-xs text-subtext">
                  {i.colorName} • Size {i.size} • x{i.quantity}
                </span>
              </span>
              <span className="font-bold">{formatVND(i.unitPrice * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-1.5 border-t border-line bg-canvas p-4 text-sm">
          <div className="flex justify-between"><dt className="text-subtext">Tạm tính</dt><dd>{formatVND(order.subtotal)}</dd></div>
          {order.discount > 0 && (
            <div className="flex justify-between text-emerald-600"><dt>Giảm giá ({order.couponCode})</dt><dd>-{formatVND(order.discount)}</dd></div>
          )}
          <div className="flex justify-between"><dt className="text-subtext">Phí vận chuyển</dt><dd>{order.shippingFee === 0 ? "Miễn phí" : formatVND(order.shippingFee)}</dd></div>
          <div className="flex justify-between border-t border-line pt-2 text-base font-extrabold"><dt>Tổng cộng</dt><dd className="text-coral">{formatVND(order.total)}</dd></div>
        </dl>
      </section>

      <div className="mt-8 flex gap-3">
        <Link href="/san-pham" className="btn-primary">Tiếp tục mua sắm</Link>
        <Link href="/tra-cuu" className="btn-outline">Tra cứu đơn khác</Link>
      </div>
    </div>
  );
}
