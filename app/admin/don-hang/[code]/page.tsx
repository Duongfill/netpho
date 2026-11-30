import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { setPaymentStatusAction, updateOrderStatusAction } from "@/app/actions/admin";
import { prisma } from "@/lib/db";
import {
  formatDate,
  formatVND,
  ORDER_STATUS_LABEL,
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS_LABEL,
} from "@/lib/format";

export const metadata: Metadata = { title: "Chi tiết đơn hàng" };

const NEXT_STEP = {
  PENDING: { to: "CONFIRMED", label: "Xác nhận đơn" },
  CONFIRMED: { to: "SHIPPING", label: "Bắt đầu giao hàng" },
  SHIPPING: { to: "COMPLETED", label: "Hoàn tất đơn" },
} as const;

export default async function AdminOrderDetail({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const order = await prisma.order.findUnique({
    where: { code },
    include: { items: true, user: { select: { email: true } } },
  });
  if (!order) notFound();

  const next = order.status in NEXT_STEP ? NEXT_STEP[order.status as keyof typeof NEXT_STEP] : null;
  const canCancel = order.status !== "CANCELLED" && order.status !== "COMPLETED";

  return (
    <div className="space-y-6">
      <Link href="/admin/don-hang" className="text-sm font-bold text-subtext hover:text-ink">← Danh sách đơn</Link>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Đơn {order.code}</h1>
          <p className="text-sm text-subtext">{formatDate(order.createdAt)}{order.user ? ` • tài khoản ${order.user.email}` : " • khách vãng lai"}</p>
        </div>
        <span className="rounded-full bg-blue-50 px-4 py-1.5 text-sm font-bold text-cobalt">{ORDER_STATUS_LABEL[order.status]}</span>
      </div>

      <div className="flex flex-wrap gap-3">
        {next && (
          <form action={updateOrderStatusAction.bind(null, order.id, next.to)}>
            <button className="btn-primary">{next.label}</button>
          </form>
        )}
        {canCancel && (
          <form action={updateOrderStatusAction.bind(null, order.id, "CANCELLED")}>
            <button className="btn-outline !text-coral">Hủy đơn (hoàn kho)</button>
          </form>
        )}
        {order.status !== "CANCELLED" && (
          <form action={setPaymentStatusAction.bind(null, order.id, order.paymentStatus !== "PAID")}>
            <button className="btn-outline">
              {order.paymentStatus === "PAID" ? "Đánh dấu chưa thanh toán" : "Đánh dấu đã thanh toán"}
            </button>
          </form>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-2xl border border-line p-5 text-sm">
          <h2 className="mb-2 font-extrabold">Người nhận</h2>
          <p className="font-bold">{order.customerName}</p>
          <p>{order.phone}</p>
          {order.email && <p className="text-subtext">{order.email}</p>}
          <p className="mt-2 text-subtext">{order.address}</p>
          <p className="text-xs text-subtext">{order.shippingZone}</p>
          {order.note && <p className="mt-2 text-xs italic">Ghi chú: {order.note}</p>}
        </section>
        <section className="rounded-2xl border border-line p-5 text-sm">
          <h2 className="mb-2 font-extrabold">Thanh toán</h2>
          <p>{PAYMENT_METHOD_LABEL[order.paymentMethod]}</p>
          <p className={`font-bold ${order.paymentStatus === "PAID" ? "text-emerald-600" : "text-amber-600"}`}>
            {PAYMENT_STATUS_LABEL[order.paymentStatus]}
          </p>
          {order.couponCode && <p className="mt-2 text-xs">Mã giảm giá: <b>{order.couponCode}</b></p>}
        </section>
      </div>

      <section className="rounded-2xl border border-line">
        <ul className="divide-y divide-line">
          {order.items.map((i) => (
            <li key={i.id} className="flex justify-between gap-4 p-4 text-sm">
              <span>
                <span className="font-bold">{i.name}</span>
                <span className="block text-xs text-subtext">{i.colorName} • Size {i.size} • x{i.quantity}</span>
              </span>
              <span className="font-bold">{formatVND(i.unitPrice * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-1.5 border-t border-line bg-canvas p-4 text-sm">
          <div className="flex justify-between"><dt>Tạm tính</dt><dd>{formatVND(order.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Giảm giá</dt><dd>-{formatVND(order.discount)}</dd></div>
          <div className="flex justify-between"><dt>Phí vận chuyển</dt><dd>{formatVND(order.shippingFee)}</dd></div>
          <div className="flex justify-between border-t border-line pt-2 text-base font-extrabold"><dt>Tổng cộng</dt><dd className="text-coral">{formatVND(order.total)}</dd></div>
        </dl>
      </section>
    </div>
  );
}
