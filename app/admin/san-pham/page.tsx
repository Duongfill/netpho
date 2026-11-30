import type { Metadata } from "next";
import Link from "next/link";
import { toggleProductActiveAction } from "@/app/actions/admin";
import { prisma } from "@/lib/db";
import { formatVND } from "@/lib/format";

export const metadata: Metadata = { title: "Sản phẩm" };

export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ q?: string; daluu?: string }> }) {
  const { q, daluu } = await searchParams;
  const term = q?.trim();
  const products = await prisma.product.findMany({
    where: term ? { OR: [{ name: { contains: term } }, { sku: { contains: term.toUpperCase() } }] } : {},
    include: { category: { select: { name: true } }, variants: { select: { stock: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Sản phẩm ({products.length})</h1>
        <Link href="/admin/san-pham/moi" className="btn-primary">+ Thêm sản phẩm</Link>
      </div>

      {daluu && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">Đã lưu sản phẩm.</p>}

      <form className="flex gap-2" role="search">
        <input name="q" defaultValue={term} placeholder="Tìm theo tên hoặc SKU…" className="input max-w-sm" />
        <button className="btn-outline">Tìm</button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-line">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-canvas text-xs text-subtext">
            <tr>
              <th className="p-3">Sản phẩm</th>
              <th>Danh mục</th>
              <th>Giá</th>
              <th>Tồn kho</th>
              <th>Trạng thái</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const stock = p.variants.reduce((s, v) => s + v.stock, 0);
              return (
                <tr key={p.id} className="border-t border-line hover:bg-canvas">
                  <td className="p-3">
                    <Link href={`/admin/san-pham/${p.id}`} className="font-bold text-cobalt hover:underline">{p.name}</Link>
                    <span className="block text-xs text-subtext">{p.sku}</span>
                  </td>
                  <td>{p.category.name}</td>
                  <td className="font-bold">{formatVND(p.price)}</td>
                  <td className={stock === 0 ? "font-bold text-coral" : ""}>{stock}</td>
                  <td>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${p.active ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-subtext"}`}>
                      {p.active ? "Đang bán" : "Đã ẩn"}
                    </span>
                  </td>
                  <td className="pr-3 text-right">
                    <form action={toggleProductActiveAction.bind(null, p.id, !p.active)}>
                      <button className="text-xs font-bold text-subtext hover:text-ink">{p.active ? "Ẩn" : "Hiện"}</button>
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
