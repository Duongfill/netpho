import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/ProductForm";
import { prisma } from "@/lib/db";
import { getCategories } from "@/lib/queries";

export const metadata: Metadata = { title: "Sửa sản phẩm" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id }, include: { variants: { orderBy: [{ colorName: "asc" }, { size: "asc" }] } } }),
    getCategories(),
  ]);
  if (!product) notFound();

  return (
    <div className="space-y-6">
      <Link href="/admin/san-pham" className="text-sm font-bold text-subtext hover:text-ink">← Danh sách sản phẩm</Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Sửa sản phẩm</h1>
        <Link href={`/san-pham/${product.slug}`} className="text-sm font-bold text-cobalt hover:underline" target="_blank">
          Xem trên website ↗
        </Link>
      </div>
      <ProductForm
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        values={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          sku: product.sku,
          categoryId: product.categoryId,
          gender: product.gender,
          price: product.price,
          comparePrice: product.comparePrice ?? "",
          badge: product.badge ?? "",
          imageUrl: product.imageUrl ?? "",
          accentHex: product.accentHex,
          description: product.description,
          material: product.material ?? "",
          active: product.active,
          variants: product.variants.map((v) => ({
            colorName: v.colorName,
            colorHex: v.colorHex,
            size: v.size,
            stock: v.stock,
          })),
        }}
      />
    </div>
  );
}
