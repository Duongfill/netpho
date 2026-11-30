"use client";

import { useEffect } from "react";
import { useCart } from "@/components/CartProvider";

/** Xóa giỏ hàng + mã giảm giá đã lưu sau khi đặt hàng thành công. */
export function ClearCartOnMount() {
  const { clear, ready } = useCart();
  useEffect(() => {
    if (!ready) return;
    clear();
    try {
      localStorage.removeItem("np_coupon_v1");
    } catch {
      /* bỏ qua */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);
  return null;
}
