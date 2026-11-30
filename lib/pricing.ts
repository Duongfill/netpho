import "server-only";
import { prisma } from "@/lib/db";
import { calcShippingFee, FREESHIP_THRESHOLD, type ShippingZone } from "@/lib/shipping";

export type CartInput = { variantId: string; quantity: number }[];

export type PricedLine = {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  size: string;
  colorName: string;
  colorHex: string;
  accentHex: string;
  categorySlug: string;
  imageUrl: string | null;
  unitPrice: number;
  quantity: number;
  stock: number;
  lineTotal: number;
};

export type PricedCart = {
  lines: PricedLine[];
  issues: string[];
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
  freeShipRemaining: number;
  coupon: { code: string; description: string } | null;
  couponError: string | null;
};

export const MAX_QTY_PER_LINE = 10;

function mergeInput(input: CartInput) {
  const map = new Map<string, number>();
  for (const item of input) {
    const qty = Math.floor(Number(item.quantity));
    if (!item.variantId || !Number.isFinite(qty) || qty < 1) continue;
    map.set(item.variantId, Math.min(MAX_QTY_PER_LINE, (map.get(item.variantId) ?? 0) + qty));
  }
  return map;
}

export async function priceCart(
  input: CartInput,
  opts: { zone?: ShippingZone; couponCode?: string | null } = {},
): Promise<PricedCart> {
  const wanted = mergeInput(input);
  const issues: string[] = [];

  const variants = wanted.size
    ? await prisma.productVariant.findMany({
        where: { id: { in: [...wanted.keys()] } },
        include: { product: { include: { category: { select: { slug: true } } } } },
      })
    : [];

  const lines: PricedLine[] = [];
  for (const [variantId, qty] of wanted) {
    const v = variants.find((x) => x.id === variantId);
    if (!v || !v.product.active) {
      issues.push("Một sản phẩm trong giỏ không còn được bán và đã bị loại bỏ.");
      continue;
    }
    if (v.stock <= 0) {
      issues.push(`${v.product.name} (${v.colorName}, ${v.size}) đã hết hàng.`);
      continue;
    }
    let quantity = qty;
    if (qty > v.stock) {
      quantity = v.stock;
      issues.push(`${v.product.name} (${v.colorName}, ${v.size}) chỉ còn ${v.stock} sản phẩm.`);
    }
    lines.push({
      variantId,
      productId: v.productId,
      slug: v.product.slug,
      name: v.product.name,
      size: v.size,
      colorName: v.colorName,
      colorHex: v.colorHex,
      accentHex: v.product.accentHex,
      categorySlug: v.product.category.slug,
      imageUrl: v.product.imageUrl,
      unitPrice: v.product.price,
      quantity,
      stock: v.stock,
      lineTotal: v.product.price * quantity,
    });
  }

  const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);

  let discount = 0;
  let coupon: PricedCart["coupon"] = null;
  let couponError: string | null = null;
  const code = opts.couponCode?.trim().toUpperCase();
  if (code && lines.length) {
    const result = await evaluateCoupon(code, subtotal);
    if (result.ok) {
      discount = result.discount;
      coupon = { code: result.code, description: result.description };
    } else {
      couponError = result.error;
    }
  }

  const zone = opts.zone ?? "NOI_THANH";
  const shippingFee = lines.length ? calcShippingFee(subtotal, zone) : 0;

  return {
    lines,
    issues,
    subtotal,
    shippingFee,
    discount,
    total: Math.max(0, subtotal - discount + shippingFee),
    freeShipRemaining: Math.max(0, FREESHIP_THRESHOLD - subtotal),
    coupon,
    couponError,
  };
}

export async function evaluateCoupon(code: string, subtotal: number) {
  const c = await prisma.coupon.findUnique({ where: { code } });
  if (!c || !c.active) return { ok: false as const, error: "Mã giảm giá không hợp lệ." };
  if (c.expiresAt && c.expiresAt.getTime() < Date.now())
    return { ok: false as const, error: "Mã giảm giá đã hết hạn." };
  if (c.usageLimit !== null && c.usedCount >= c.usageLimit)
    return { ok: false as const, error: "Mã giảm giá đã hết lượt sử dụng." };
  if (subtotal < c.minOrder)
    return {
      ok: false as const,
      error: `Mã này áp dụng cho đơn từ ${new Intl.NumberFormat("vi-VN").format(c.minOrder)}₫.`,
    };

  let discount =
    c.type === "PERCENT" ? Math.floor((subtotal * c.value) / 100) : Math.min(c.value, subtotal);
  if (c.maxDiscount !== null) discount = Math.min(discount, c.maxDiscount);

  return { ok: true as const, code: c.code, description: c.description, discount };
}
