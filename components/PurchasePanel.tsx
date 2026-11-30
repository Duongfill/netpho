"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/CartProvider";
import { useColorSelection } from "@/components/ColorSelection";

export type VariantOption = { id: string; size: string; colorName: string; colorHex: string; stock: number };

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "Free"];

function sizeRank(size: string) {
  const i = SIZE_ORDER.indexOf(size);
  return i >= 0 ? i : 100 + (Number(size) || 0);
}

export function PurchasePanel({ variants }: { variants: VariantOption[] }) {
  const router = useRouter();
  const { add } = useCart();

  const colors = useMemo(() => {
    const map = new Map<string, { name: string; hex: string; total: number }>();
    for (const v of variants) {
      const c = map.get(v.colorName) ?? { name: v.colorName, hex: v.colorHex, total: 0 };
      c.total += v.stock;
      map.set(v.colorName, c);
    }
    return [...map.values()];
  }, [variants]);

  const [colorName, setColorName] = useState(() => (colors.find((c) => c.total > 0) ?? colors[0])?.name ?? "");
  const sizes = useMemo(
    () => variants.filter((v) => v.colorName === colorName).sort((a, b) => sizeRank(a.size) - sizeRank(b.size)),
    [variants, colorName],
  );
  const [size, setSize] = useState<string>("");
  const [qty, setQty] = useState(1);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const { setHex } = useColorSelection();
  const selectedHex = colors.find((c) => c.name === colorName)?.hex ?? null;
  useEffect(() => {
    setHex(selectedHex);
  }, [selectedHex, setHex]);

  const variant = sizes.find((v) => v.size === size) ?? null;
  const maxQty = variant ? Math.min(10, variant.stock) : 1;

  function pickColor(name: string) {
    setColorName(name);
    setSize("");
    setQty(1);
    setMessage(null);
  }

  function submit(goToCart: boolean) {
    if (!variant) {
      setMessage({ kind: "error", text: "Vui lòng chọn kích cỡ." });
      return;
    }
    add(variant.id, qty);
    if (goToCart) {
      router.push("/gio-hang");
    } else {
      setMessage({ kind: "ok", text: "Đã thêm vào giỏ hàng." });
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-2 text-sm text-subtext">
          Màu sắc: <strong className="text-ink">{colorName}</strong>
        </p>
        <div className="flex flex-wrap gap-2.5">
          {colors.map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => pickColor(c.name)}
              title={c.name}
              aria-label={`Màu ${c.name}${c.total === 0 ? " (hết hàng)" : ""}`}
              aria-pressed={c.name === colorName}
              className={`relative h-9 w-9 rounded-full border-2 transition ${
                c.name === colorName ? "border-cobalt ring-2 ring-cobalt/30" : "border-line"
              } ${c.total === 0 ? "opacity-40" : ""}`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-subtext">
            Kích cỡ: <strong className="text-ink">{size || "chưa chọn"}</strong>
          </span>
          {variant && variant.stock <= 5 && (
            <span className="font-bold text-coral">Chỉ còn {variant.stock} sản phẩm</span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {sizes.map((v) => (
            <button
              key={v.id}
              type="button"
              disabled={v.stock === 0}
              onClick={() => {
                setSize(v.size);
                setQty(1);
                setMessage(null);
              }}
              aria-pressed={v.size === size}
              className={`min-w-14 rounded-xl border px-4 py-2.5 text-sm font-bold transition-colors ${
                v.size === size ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink"
              } disabled:cursor-not-allowed disabled:text-gray-300 disabled:line-through disabled:hover:border-line`}
            >
              {v.size}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-sm text-subtext">Số lượng</span>
        <div className="inline-flex items-center rounded-xl border border-line">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="h-10 w-10 text-lg font-bold hover:bg-canvas"
            aria-label="Giảm số lượng"
          >
            −
          </button>
          <span className="w-10 text-center text-sm font-bold" aria-live="polite">
            {qty}
          </span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
            className="h-10 w-10 text-lg font-bold hover:bg-canvas"
            aria-label="Tăng số lượng"
          >
            +
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={() => submit(false)} className="btn-outline flex-1">
          Thêm vào giỏ
        </button>
        <button type="button" onClick={() => submit(true)} className="btn-primary flex-1">
          Mua ngay
        </button>
      </div>

      {message && (
        <p
          role={message.kind === "error" ? "alert" : "status"}
          className={`text-sm font-semibold ${message.kind === "error" ? "text-coral" : "text-emerald-600"}`}
        >
          {message.text}{" "}
          {message.kind === "ok" && (
            <Link href="/gio-hang" className="underline">
              Xem giỏ hàng
            </Link>
          )}
        </p>
      )}
    </div>
  );
}
