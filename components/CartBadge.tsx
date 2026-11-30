"use client";

import Link from "next/link";
import { useCart } from "@/components/CartProvider";

export function CartBadge() {
  const { count, ready } = useCart();
  return (
    <Link
      href="/gio-hang"
      className="relative inline-flex h-10 items-center gap-2 rounded-xl border border-line px-3 text-sm font-bold hover:border-ink"
      aria-label={`Giỏ hàng${ready ? `, ${count} sản phẩm` : ""}`}
    >
      <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 7h12l-1 12H7L6 7Zm3 0a3 3 0 1 1 6 0" />
      </svg>
      <span className="hidden sm:inline">Giỏ hàng</span>
      {ready && count > 0 && (
        <span className="rounded-full bg-coral px-2 py-0.5 text-[11px] font-extrabold text-white">{count}</span>
      )}
    </Link>
  );
}
