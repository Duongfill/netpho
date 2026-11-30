"use server";

import { priceCart, type CartInput, type PricedCart } from "@/lib/pricing";
import { isShippingZone } from "@/lib/shipping";

/** Tính lại giá giỏ hàng trên server (nguồn giá duy nhất). */
export async function priceCartAction(
  input: CartInput,
  zone?: string,
  couponCode?: string | null,
): Promise<PricedCart> {
  const safeInput = Array.isArray(input) ? input.slice(0, 50) : [];
  return priceCart(safeInput, {
    zone: zone && isShippingZone(zone) ? zone : undefined,
    couponCode,
  });
}
