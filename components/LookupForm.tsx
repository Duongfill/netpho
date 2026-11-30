"use client";

import { useActionState } from "react";
import { lookupOrderAction, type LookupState } from "@/app/actions/lookup";

export function LookupForm({ defaultCode }: { defaultCode: string }) {
  const [state, action, pending] = useActionState<LookupState, FormData>(lookupOrderAction, undefined);

  return (
    <form action={action} className="mt-8 space-y-4">
      <div>
        <label htmlFor="code" className="label">Mã đơn hàng</label>
        <input id="code" name="code" required autoCapitalize="characters" defaultValue={defaultCode} className="input uppercase" />
      </div>
      <div>
        <label htmlFor="phone" className="label">Số điện thoại</label>
        <input id="phone" name="phone" required inputMode="tel" className="input" />
      </div>
      {state?.error && (
        <p role="alert" className="text-sm font-semibold text-coral">
          {state.error}
        </p>
      )}
      <button className="btn-primary w-full" disabled={pending}>
        {pending ? "Đang tìm…" : "Tra cứu"}
      </button>
    </form>
  );
}
