import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDate, formatVND, ORDER_STATUS_LABEL } from "@/lib/format";

export const metadata: Metadata = { title: "Đơn hàng của tôi", robots: { index: false } };

export default async function AccountPage() {
  const user = await requireUser("/tai-khoan");
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { items: { select: { quantity: true } } },
  });

  return (
    <div className="container-page max-w-4xl py-10">
      <h1 className="text-3xl font-extrabold">Xin chào, {user.name}</h1>
      <p className="mt-1 text-sm text-subtext">{user.email}</p>

      <h2 className="mb-4 mt-10 text-lg font-extrabold">Đơn hàng của tôi</h2>
      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line py-14 text-center">
          <p className="text-sm text-subtext">Bạn chưa có đơn hàng nào.</p>
          <Link href="/san-pham" className="btn-primary mt-4">Mua sắm ngay</Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {orders.map((o) => (
            <li key={o.id}>
              <Link
                href={`/don-hang/${o.code}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line p-4 transition-colors hover:border-ink"
              >
                <span>
                  <span className="block text-sm font-extrabold">{o.code}</span>
                  <span className="text-xs text-subtext">
                    {formatDate(o.createdAt)} • {o.items.reduce((s, i) => s + i.quantity, 0)} sản phẩm
                  </span>
                </span>
                <span className="text-right">
                  <span className="block text-sm font-extrabold">{formatVND(o.total)}</span>
                  <span className="text-xs font-bold text-cobalt">{ORDER_STATUS_LABEL[o.status]}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
