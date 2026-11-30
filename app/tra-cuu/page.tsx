import type { Metadata } from "next";
import { LookupForm } from "@/components/LookupForm";

export const metadata: Metadata = { title: "Tra cứu đơn hàng", robots: { index: false } };

export default async function LookupPage({ searchParams }: { searchParams: Promise<{ ma?: string }> }) {
  const { ma } = await searchParams;
  const code = (ma ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);

  return (
    <div className="container-page max-w-md py-16">
      <h1 className="text-3xl font-extrabold">Tra cứu đơn hàng</h1>
      {code && (
        <p className="mt-3 rounded-xl bg-acid/40 p-3 text-sm font-semibold">
          Đơn <b>{code}</b> đã được tạo. Nhập số điện thoại đã đặt hàng để xem chi tiết.
        </p>
      )}
      <p className="mt-2 text-sm text-subtext">Nhập mã đơn hàng (dạng NPXXXXXXX) và số điện thoại bạn đã dùng khi đặt.</p>
      <LookupForm defaultCode={code} />
    </div>
  );
}
