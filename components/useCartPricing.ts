"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { priceCartAction } from "@/app/actions/cart";
import { useCart } from "@/components/CartProvider";
import type { PricedCart } from "@/lib/pricing";

const COUPON_KEY = "np_coupon_v1";

/** Lấy giá thật từ server cho giỏ hàng hiện tại (giá, tồn kho, mã giảm giá, phí ship). */
export function useCartPricing(zone?: string) {
  const { items, ready, setQuantity, remove } = useCart();
  const [coupon, setCouponState] = useState("");
  const [couponLoaded, setCouponLoaded] = useState(false);
  const [priced, setPriced] = useState<PricedCart | null>(null);
  const [loading, setLoading] = useState(true);
  const requestId = useRef(0);

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCouponState(localStorage.getItem(COUPON_KEY) ?? "");
    } catch {
      /* bỏ qua */
    }
    setCouponLoaded(true);
  }, []);

  const setCoupon = useCallback((code: string) => {
    const next = code.trim().toUpperCase();
    setCouponState(next);
    try {
      if (next) localStorage.setItem(COUPON_KEY, next);
      else localStorage.removeItem(COUPON_KEY);
    } catch {
      /* bỏ qua */
    }
  }, []);

  useEffect(() => {
    if (!ready || !couponLoaded) return;
    if (items.length === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPriced(null);
      setLoading(false);
      return;
    }
    const id = ++requestId.current;
    setLoading(true);
    priceCartAction(items, zone, coupon || null)
      .then((result) => {
        if (id !== requestId.current) return;
        setPriced(result);
        // Đồng bộ giỏ với dữ liệu server: bỏ hàng không còn bán, hạ số lượng nếu vượt tồn kho.
        const byId = new Map(result.lines.map((l) => [l.variantId, l]));
        for (const item of items) {
          const line = byId.get(item.variantId);
          if (!line) remove(item.variantId);
          else if (line.quantity < item.quantity) setQuantity(item.variantId, line.quantity);
        }
      })
      .catch(() => {
        if (id === requestId.current) setPriced(null);
      })
      .finally(() => {
        if (id === requestId.current) setLoading(false);
      });
  }, [items, ready, couponLoaded, zone, coupon, remove, setQuantity]);

  return { priced, loading, coupon, setCoupon };
}
