"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartItem = { variantId: string; quantity: number };

type CartContextValue = {
  items: CartItem[];
  ready: boolean;
  count: number;
  add: (variantId: string, quantity?: number) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "np_cart_v1";
const MAX_QTY = 10;

function load(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((i) => i && typeof i.variantId === "string" && Number.isInteger(i.quantity) && i.quantity > 0)
      .map((i) => ({ variantId: i.variantId, quantity: Math.min(MAX_QTY, i.quantity) }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Đọc giỏ hàng từ localStorage sau khi hydrate để tránh lệch HTML giữa server và client.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(load());
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setItems(load());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const persist = useCallback((next: CartItem[]) => {
    setItems(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* trình duyệt chặn localStorage: giỏ hàng chỉ sống trong phiên này */
    }
  }, []);

  const add = useCallback(
    (variantId: string, quantity = 1) => {
      const existing = items.find((i) => i.variantId === variantId);
      persist(
        existing
          ? items.map((i) =>
              i.variantId === variantId ? { ...i, quantity: Math.min(MAX_QTY, i.quantity + quantity) } : i,
            )
          : [...items, { variantId, quantity: Math.min(MAX_QTY, quantity) }],
      );
    },
    [items, persist],
  );

  const setQuantity = useCallback(
    (variantId: string, quantity: number) => {
      if (quantity <= 0) return persist(items.filter((i) => i.variantId !== variantId));
      persist(items.map((i) => (i.variantId === variantId ? { ...i, quantity: Math.min(MAX_QTY, quantity) } : i)));
    },
    [items, persist],
  );

  const remove = useCallback((variantId: string) => persist(items.filter((i) => i.variantId !== variantId)), [items, persist]);
  const clear = useCallback(() => persist([]), [persist]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      ready,
      count: items.reduce((s, i) => s + i.quantity, 0),
      add,
      setQuantity,
      remove,
      clear,
    }),
    [items, ready, add, setQuantity, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart phải nằm trong CartProvider");
  return ctx;
}
