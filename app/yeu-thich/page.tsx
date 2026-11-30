import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getCardsByIds } from "@/lib/queries";

export const metadata: Metadata = { title: "Yêu thích", robots: { index: false } };

export default async function WishlistPage() {
  const user = await requireUser("/yeu-thich");
  const saved = await prisma.wishlistItem.findMany({ where: { userId: user.id }, select: { productId: true } });
  const items = await getCardsByIds(saved.map((s) => s.productId));

  return (
    <div className="container-page py-10">
      <h1 className="mb-8 text-3xl font-extrabold">Sản phẩm yêu thích</h1>
      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line py-20 text-center">
          <p className="text-sm text-subtext">Bạn chưa lưu sản phẩm nào.</p>
          <Link href="/san-pham" className="btn-primary mt-4">Khám phá sản phẩm</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} wishlisted returnTo="/yeu-thich" />
          ))}
        </div>
      )}
    </div>
  );
}
