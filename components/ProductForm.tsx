"use client";

import { useActionState, useState } from "react";
import { saveProductAction, type AdminFormState } from "@/app/actions/admin";

export type ProductFormValues = {
  id: string | null;
  name: string;
  slug: string;
  sku: string;
  categoryId: string;
  gender: "NAM" | "NU" | "UNISEX";
  price: number | "";
  comparePrice: number | "";
  badge: string;
  imageUrl: string;
  accentHex: string;
  description: string;
  material: string;
  active: boolean;
  variants: { colorName: string; colorHex: string; size: string; stock: number }[];
};

export function ProductForm({
  values,
  categories,
}: {
  values: ProductFormValues;
  categories: { id: string; name: string }[];
}) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(
    saveProductAction.bind(null, values.id),
    undefined,
  );
  const [variants, setVariants] = useState(values.variants);

  const update = (i: number, patch: Partial<ProductFormValues["variants"][number]>) =>
    setVariants((rows) => rows.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));

  return (
    <form action={action} className="space-y-8">
      <input type="hidden" name="variants" value={JSON.stringify(variants)} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="name" className="label">Tên sản phẩm *</label>
          <input id="name" name="name" required defaultValue={values.name} className="input" />
        </div>
        <div>
          <label htmlFor="sku" className="label">Mã SKU *</label>
          <input id="sku" name="sku" required defaultValue={values.sku} className="input" />
        </div>
        <div>
          <label htmlFor="slug" className="label">Đường dẫn (slug)</label>
          <input id="slug" name="slug" defaultValue={values.slug} placeholder="Để trống để tự tạo từ tên" className="input" />
        </div>
        <div>
          <label htmlFor="categoryId" className="label">Danh mục *</label>
          <select id="categoryId" name="categoryId" required defaultValue={values.categoryId} className="input">
            <option value="" disabled>Chọn danh mục</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="gender" className="label">Dành cho *</label>
          <select id="gender" name="gender" defaultValue={values.gender} className="input">
            <option value="NAM">Nam</option>
            <option value="NU">Nữ</option>
            <option value="UNISEX">Unisex</option>
          </select>
        </div>
        <div>
          <label htmlFor="price" className="label">Giá bán (₫) *</label>
          <input id="price" name="price" type="number" min={1000} required defaultValue={values.price} className="input" />
        </div>
        <div>
          <label htmlFor="comparePrice" className="label">Giá gốc (₫, để hiện giảm giá)</label>
          <input id="comparePrice" name="comparePrice" type="number" min={0} defaultValue={values.comparePrice} className="input" />
        </div>
        <div>
          <label htmlFor="badge" className="label">Nhãn nổi bật</label>
          <input id="badge" name="badge" maxLength={30} defaultValue={values.badge} placeholder="VD: BÁN CHẠY" className="input" />
        </div>
        <div>
          <label htmlFor="accentHex" className="label">Màu chủ đạo (vẽ ảnh minh họa)</label>
          <input id="accentHex" name="accentHex" type="color" defaultValue={values.accentHex} className="h-12 w-full cursor-pointer rounded-xl border border-line bg-white p-1" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="imageUrl" className="label">Link ảnh sản phẩm (https://…)</label>
          <input id="imageUrl" name="imageUrl" defaultValue={values.imageUrl} placeholder="Để trống sẽ dùng ảnh minh họa theo màu" className="input" />
          <p className="mt-1 text-xs text-subtext">Chưa hỗ trợ tải ảnh lên trực tiếp. Hãy dán link ảnh (hoặc đặt file trong thư mục public/ rồi nhập /ten-file.jpg).</p>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="description" className="label">Mô tả *</label>
          <textarea id="description" name="description" required rows={4} defaultValue={values.description} className="input" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="material" className="label">Chất liệu</label>
          <textarea id="material" name="material" rows={2} defaultValue={values.material} className="input" />
        </div>
        <label className="flex items-center gap-2 text-sm font-bold sm:col-span-2">
          <input type="checkbox" name="active" defaultChecked={values.active} className="h-4 w-4 accent-cobalt" />
          Đang bán (hiển thị trên website)
        </label>
      </div>

      <section aria-labelledby="variants-title" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 id="variants-title" className="text-lg font-extrabold">Biến thể &amp; tồn kho</h2>
          <button
            type="button"
            className="btn-outline !py-2"
            onClick={() => setVariants((r) => [...r, { colorName: "", colorHex: "#111827", size: "", stock: 0 }])}
          >
            + Thêm biến thể
          </button>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="bg-canvas text-left text-xs text-subtext">
              <tr>
                <th className="p-3">Tên màu</th>
                <th>Màu</th>
                <th>Size</th>
                <th>Tồn kho</th>
                <th className="w-12"></th>
              </tr>
            </thead>
            <tbody>
              {variants.map((v, i) => (
                <tr key={i} className="border-t border-line">
                  <td className="p-2">
                    <input aria-label="Tên màu" value={v.colorName} onChange={(e) => update(i, { colorName: e.target.value })} className="input !py-2" />
                  </td>
                  <td className="p-2">
                    <input aria-label="Mã màu" type="color" value={v.colorHex} onChange={(e) => update(i, { colorHex: e.target.value })} className="h-10 w-14 cursor-pointer rounded-lg border border-line bg-white p-1" />
                  </td>
                  <td className="p-2">
                    <input aria-label="Kích cỡ" value={v.size} onChange={(e) => update(i, { size: e.target.value })} className="input !w-24 !py-2" />
                  </td>
                  <td className="p-2">
                    <input aria-label="Tồn kho" type="number" min={0} value={v.stock} onChange={(e) => update(i, { stock: Number(e.target.value) })} className="input !w-24 !py-2" />
                  </td>
                  <td className="p-2 text-center">
                    <button type="button" onClick={() => setVariants((r) => r.filter((_, idx) => idx !== i))} className="text-lg font-bold text-coral" aria-label="Xóa biến thể">
                      ×
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {state?.error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-coral">
          {state.error}
        </p>
      )}

      <button className="btn-primary" disabled={pending}>
        {pending ? "Đang lưu…" : values.id ? "Lưu thay đổi" : "Tạo sản phẩm"}
      </button>
    </form>
  );
}
