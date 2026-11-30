"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { ProductArt } from "@/components/ProductArt";

type Ctx = { hex: string | null; setHex: (hex: string | null) => void };
const ColorCtx = createContext<Ctx>({ hex: null, setHex: () => {} });

/** Chia sẻ màu đang chọn giữa bảng mua hàng và ảnh sản phẩm. */
export function ColorSelectionProvider({ children }: { children: React.ReactNode }) {
  const [hex, setHex] = useState<string | null>(null);
  const value = useMemo(() => ({ hex, setHex }), [hex]);
  return <ColorCtx.Provider value={value}>{children}</ColorCtx.Provider>;
}

export function useColorSelection() {
  return useContext(ColorCtx);
}

export function SelectedColorArt(props: React.ComponentProps<typeof ProductArt>) {
  const { hex } = useColorSelection();
  return <ProductArt {...props} hex={hex ?? props.hex} />;
}
