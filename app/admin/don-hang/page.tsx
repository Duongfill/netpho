import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatDate, formatVND, ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL } from "@/lib/format";

export const metadata: Metadata = { title: "Đơn hàng" };

const STATUSES = Object.keys(ORDER_STATUS_LABEL) as (keyof typeof ORDER_STATUS_LABEL)[];

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ trang_thai?: string; q?: string }> }) {
  const { trang_thai, q } = await searchParams;
  const status = STATUSES.find((s) => s === trang_thai);
  const term = q?.trim();

  const orders = await prisma.order.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(term ? { OR: [{ code: { contains: term.toUpperCase() } }, { phone: { contains: term } }, { customerName: { contains: term } }] } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const chip = (active: boolean) =>
    `rounded-full border px-3.5 py-1.5 text-xs font-bold ${active ? "border-ink bg-ink text-white" : "border-line hover:border-ink"}`;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold">Đơn hàng</h1>

      <form className="flex gap-2" role="search">
        <input name="q" defaultValue={term} placeholder="Tìm theo mã đơn, SĐT, tên khách…" className="input max-w-sm" />
        {status && <input type="hidden" name="trang_thai" value={status} />}
        <button className="btn-outline">Tìm</button>
      </form>

      <div className="flex flex-wrap gap-2">
        <Link href="/admin/don-hang" className={chip(!status)}>Tất cả</Link>
        {STATUSES.map((s) => (
          <Link key={s} href={`/admin/don-hang?trang_thai=${s}`} className={chip(status === s)}>
            {ORDER_STATUS_LABEL[s]}
          </Link>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-line">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-canvas text-xs text-subtext">
            <tr>
              <th className="p-3">Mã đơn</th>
              <th>Khách hàng</th>
              <th>Thời gian</th>
              <th>Tổng tiền</th>
              <th>Thanh toán</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 && (
              <tr><td colSpan={6} className="p-6 text-center text-subtext">Không có đơn hàng.</td></tr>
            )}
            {orders.map((o) => (
              <tr key={o.id} className="border-t border-line hover:bg-canvas">
                <td className="p-3 font-extrabold">
                  <Link href={`/admin/don-hang/${o.code}`} className="text-cobalt hover:underline">{o.code}</Link>
                </td>
                <td>{o.customerName}<span className="block text-xs text-subtext">{o.phone}</span></td>
                <td className="text-xs">{formatDate(o.createdAt)}</td>
                <td className="font-bold">{formatVND(o.total)}</td>
                <td className={`text-xs font-bold ${o.paymentStatus === "PAID" ? "text-emerald-600" : "text-amber-600"}`}>
                  {PAYMENT_STATUS_LABEL[o.paymentStatus]}
                </td>
                <td className="text-xs font-bold">{ORDER_STATUS_LABEL[o.status]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
