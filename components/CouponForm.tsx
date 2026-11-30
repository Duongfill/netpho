"use client";

import { useActionState, useRef } from "react";
import { createCouponAction, type AdminFormState } from "@/app/actions/admin";

export function CouponForm() {
  const ref = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState<AdminFormState, FormData>(async (prev, formData) => {
    const result = await createCouponAction(prev, formData);
    if (result?.ok) ref.current?.reset();
    return result;
  }, undefined);

  return (
    <form ref={ref} action={action} className="grid gap-4 rounded-2xl border border-line p-5 sm:grid-cols-2">
      <h2 className="text-lg font-extrabold sm:col-span-2">Tạo mã giảm giá</h2>
      <div>
        <label htmlFor="code" className="label">Mã *</label>
        <input id="code" name="code" required maxLength={20} className="input uppercase" placeholder="VD: TET2027" />
      </div>
      <div>
        <label htmlFor="type" className="label">Loại giảm *</label>
        <select id="type" name="type" className="input" defaultValue="PERCENT">
          <option value="PERCENT">Theo % đơn hàng</option>
          <option value="FIXED">Số tiền cố định (₫)</option>
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="description" className="label">Mô tả hiển thị *</label>
        <input id="description" name="description" required className="input" placeholder="VD: Giảm 10% cho đơn từ 300.000₫" />
      </div>
      <div>
        <label htmlFor="value" className="label">Giá trị giảm *</label>
        <input id="value" name="value" type="number" min={1} required className="input" />
      </div>
      <div>
        <label htmlFor="minOrder" className="label">Đơn tối thiểu (₫)</label>
        <input id="minOrder" name="minOrder" type="number" min={0} defaultValue={0} className="input" />
      </div>
      <div>
        <label htmlFor="maxDiscount" className="label">Giảm tối đa (₫, cho loại %)</label>
        <input id="maxDiscount" name="maxDiscount" type="number" min={1} className="input" />
      </div>
      <div>
        <label htmlFor="usageLimit" className="label">Giới hạn lượt dùng</label>
        <input id="usageLimit" name="usageLimit" type="number" min={1} className="input" placeholder="Để trống = không giới hạn" />
      </div>

      {state?.error && (
        <p role="alert" className="text-sm font-semibold text-coral sm:col-span-2">{state.error}</p>
      )}
      {state?.ok && <p role="status" className="text-sm font-semibold text-emerald-600 sm:col-span-2">Đã tạo mã giảm giá.</p>}

      <div className="sm:col-span-2">
        <button className="btn-primary" disabled={pending}>{pending ? "Đang tạo…" : "Tạo mã"}</button>
      </div>
    </form>
  );
}
