import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatDate, formatVND, ORDER_STATUS_LABEL } from "@/lib/format";

export default async function AdminDashboard() {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [byStatus, revenue, today, lowStock, recent, productCount] = await Promise.all([
    prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.order.aggregate({ where: { status: { not: "CANCELLED" } }, _sum: { total: true } }),
    prisma.order.aggregate({
      where: { createdAt: { gte: startOfDay }, status: { not: "CANCELLED" } },
      _sum: { total: true },
      _count: { _all: true },
    }),
    prisma.productVariant.findMany({
      where: { stock: { lte: 3 }, product: { active: true } },
      include: { product: { select: { id: true, name: true } } },
      orderBy: { stock: "asc" },
      take: 10,
    }),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
    prisma.product.count({ where: { active: true } }),
  ]);

  const count = (s: string) => byStatus.find((b) => b.status === s)?._count._all ?? 0;

  const cards = [
    { label: "Doanh thu hôm nay", value: formatVND(today._sum.total ?? 0), sub: `${today._count._all} đơn` },
    { label: "Tổng doanh thu (trừ đơn hủy)", value: formatVND(revenue._sum.total ?? 0), sub: "" },
    { label: "Đơn chờ xác nhận", value: String(count("PENDING")), sub: "cần xử lý" },
    { label: "Sản phẩm đang bán", value: String(productCount), sub: "" },
  ];

  return (
    <div className="space-y-10">
      <h1 className="text-2xl font-extrabold">Tổng quan</h1>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-line p-5">
            <p className="text-xs font-bold text-subtext">{c.label}</p>
            <p className="mt-2 text-2xl font-extrabold">{c.value}</p>
            {c.sub && <p className="text-xs text-subtext">{c.sub}</p>}
          </div>
        ))}
      </div>

      <div className="grid gap-8 xl:grid-cols-2">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-extrabold">Đơn mới nhất</h2>
            <Link href="/admin/don-hang" className="text-sm font-bold text-cobalt hover:underline">Tất cả</Link>
          </div>
          <ul className="divide-y divide-line rounded-2xl border border-line">
            {recent.length === 0 && <li className="p-4 text-sm text-subtext">Chưa có đơn hàng.</li>}
            {recent.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/don-hang/${o.code}`} className="flex items-center justify-between gap-3 p-4 hover:bg-canvas">
                  <span>
                    <span className="block text-sm font-extrabold">{o.code}</span>
                    <span className="text-xs text-subtext">{o.customerName} • {formatDate(o.createdAt)}</span>
                  </span>
                  <span className="text-right">
                    <span className="block text-sm font-bold">{formatVND(o.total)}</span>
                    <span className="text-xs font-bold text-cobalt">{ORDER_STATUS_LABEL[o.status]}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-extrabold">Sắp hết hàng (≤ 3)</h2>
          <ul className="divide-y divide-line rounded-2xl border border-line">
            {lowStock.length === 0 && <li className="p-4 text-sm text-subtext">Không có biến thể nào sắp hết.</li>}
            {lowStock.map((v) => (
              <li key={v.id}>
                <Link href={`/admin/san-pham/${v.product.id}`} className="flex items-center justify-between gap-3 p-4 text-sm hover:bg-canvas">
                  <span className="min-w-0">
                    <span className="line-clamp-1 font-bold">{v.product.name}</span>
                    <span className="text-xs text-subtext">{v.colorName} • {v.size}</span>
                  </span>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-extrabold ${v.stock === 0 ? "bg-red-50 text-coral" : "bg-amber-50 text-amber-700"}`}>
                    {v.stock === 0 ? "Hết hàng" : `Còn ${v.stock}`}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
