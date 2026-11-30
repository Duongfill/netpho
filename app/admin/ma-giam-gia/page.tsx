import type { Metadata } from "next";
import { toggleCouponAction } from "@/app/actions/admin";
import { CouponForm } from "@/components/CouponForm";
import { prisma } from "@/lib/db";
import { formatVND } from "@/lib/format";

export const metadata: Metadata = { title: "Mã giảm giá" };

export default async function AdminCoupons() {
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-extrabold">Mã giảm giá</h1>
      <CouponForm />

      <div className="overflow-x-auto rounded-2xl border border-line">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-canvas text-xs text-subtext">
            <tr>
              <th className="p-3">Mã</th>
              <th>Ưu đãi</th>
              <th>Đơn tối thiểu</th>
              <th>Đã dùng</th>
              <th>Trạng thái</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c.id} className="border-t border-line">
                <td className="p-3 font-extrabold">{c.code}</td>
                <td>
                  {c.type === "PERCENT" ? `${c.value}%` : formatVND(c.value)}
                  {c.maxDiscount ? ` (tối đa ${formatVND(c.maxDiscount)})` : ""}
                  <span className="block text-xs text-subtext">{c.description}</span>
                </td>
                <td>{formatVND(c.minOrder)}</td>
                <td>{c.usedCount}{c.usageLimit ? ` / ${c.usageLimit}` : ""}</td>
                <td>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${c.active ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-subtext"}`}>
                    {c.active ? "Đang bật" : "Đã tắt"}
                  </span>
                </td>
                <td className="pr-3 text-right">
                  <form action={toggleCouponAction.bind(null, c.id, !c.active)}>
                    <button className="text-xs font-bold text-subtext hover:text-ink">{c.active ? "Tắt" : "Bật"}</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
