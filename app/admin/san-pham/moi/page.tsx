import type { Metadata } from "next";
import Link from "next/link";
import { ProductForm } from "@/components/ProductForm";
import { getCategories } from "@/lib/queries";

export const metadata: Metadata = { title: "Thêm sản phẩm" };

export default async function NewProductPage() {
  const categories = await getCategories();
  return (
    <div className="space-y-6">
      <Link href="/admin/san-pham" className="text-sm font-bold text-subtext hover:text-ink">← Danh sách sản phẩm</Link>
      <h1 className="text-2xl font-extrabold">Thêm sản phẩm</h1>
      <ProductForm
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        values={{
          id: null,
          name: "",
          slug: "",
          sku: "",
          categoryId: "",
          gender: "UNISEX",
          price: "",
          comparePrice: "",
          badge: "",
          imageUrl: "",
          accentHex: "#111827",
          description: "",
          material: "",
          active: true,
          variants: [{ colorName: "Đen", colorHex: "#111827", size: "M", stock: 10 }],
        }}
      />
    </div>
  );
}
