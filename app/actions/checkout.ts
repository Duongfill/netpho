"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { priceCart } from "@/lib/pricing";
import { generateOrderCode } from "@/lib/orders";
import { assertSessionConfigured, grantOrderAccess } from "@/lib/session";
import { isShippingZone, SHIPPING_ZONES } from "@/lib/shipping";
import { normalizePhone } from "@/lib/format";

export type CheckoutState = { error?: string } | undefined;

class CheckoutError extends Error {}

const schema = z.object({
  customerName: z.string().trim().min(2, "Vui lòng nhập họ tên người nhận."),
  phone: z
    .string()
    .trim()
    .transform(normalizePhone)
    .refine((v) => /^0\d{9}$/.test(v), "Số điện thoại cần có 10 số (bắt đầu bằng 0)."),
  email: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || z.email().safeParse(v).success, "Email không hợp lệ."),
  zone: z.string().refine(isShippingZone, "Vui lòng chọn khu vực giao hàng."),
  address: z
    .string()
    .trim()
    .min(8, "Vui lòng nhập địa chỉ chi tiết (số nhà, đường, phường/xã, quận/huyện, tỉnh/thành)."),
  note: z.string().trim().max(500).optional(),
  paymentMethod: z.enum(["COD", "BANK_TRANSFER"], { error: "Vui lòng chọn phương thức thanh toán." }),
  couponCode: z.string().trim().optional(),
});

const cartSchema = z
  .array(z.object({ variantId: z.string().min(1), quantity: z.number().int().min(1).max(10) }))
  .min(1, "Giỏ hàng đang trống.")
  .max(50);

export async function placeOrderAction(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  try {
    assertSessionConfigured();
  } catch (e) {
    console.error("placeOrder: cấu hình phiên chưa đúng", e);
    return { error: "Hệ thống chưa được cấu hình xong nên chưa thể nhận đơn. Vui lòng liên hệ shop." };
  }

  const parsed = schema.safeParse({
    customerName: formData.get("customerName"),
    phone: formData.get("phone"),
    email: formData.get("email") || undefined,
    zone: formData.get("zone"),
    address: formData.get("address"),
    note: formData.get("note") || undefined,
    paymentMethod: formData.get("paymentMethod"),
    couponCode: formData.get("couponCode") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  let cartJson: unknown;
  try {
    cartJson = JSON.parse(String(formData.get("cart") ?? "[]"));
  } catch {
    return { error: "Giỏ hàng không hợp lệ." };
  }
  const cart = cartSchema.safeParse(cartJson);
  if (!cart.success) return { error: cart.error.issues[0].message };

  const data = parsed.data;
  const zone = data.zone as keyof typeof SHIPPING_ZONES;
  const user = await getCurrentUser();

  // Tính lại giá ngay lúc đặt để không tin giá/tồn kho cũ từ trình duyệt.
  const priced = await priceCart(cart.data, { zone, couponCode: data.couponCode });
  if (!priced.lines.length) return { error: "Giỏ hàng không còn sản phẩm hợp lệ." };
  if (priced.issues.length)
    return { error: priced.issues[0] + " Vui lòng kiểm tra lại giỏ hàng." };
  if (data.couponCode && priced.couponError) return { error: priced.couponError };

  let code = "";
  try {
    code = await prisma.$transaction(async (tx) => {
      // Trừ kho có điều kiện: nếu có người mua trước thì count = 0 và đơn bị từ chối.
      for (const line of priced.lines) {
        const res = await tx.productVariant.updateMany({
          where: { id: line.variantId, stock: { gte: line.quantity } },
          data: { stock: { decrement: line.quantity } },
        });
        if (res.count === 0)
          throw new CheckoutError(`${line.name} (${line.colorName}, ${line.size}) vừa hết hàng.`);
        await tx.product.update({
          where: { id: line.productId },
          data: { soldCount: { increment: line.quantity } },
        });
      }

      if (priced.coupon) {
        const coupon = await tx.coupon.findUnique({ where: { code: priced.coupon.code } });
        const res = await tx.coupon.updateMany({
          where:
            coupon?.usageLimit == null
              ? { code: priced.coupon.code }
              : { code: priced.coupon.code, usedCount: { lt: coupon.usageLimit } },
          data: { usedCount: { increment: 1 } },
        });
        if (res.count === 0) throw new CheckoutError("Mã giảm giá đã hết lượt sử dụng.");
      }

      let orderCode = generateOrderCode();
      while (await tx.order.findUnique({ where: { code: orderCode }, select: { id: true } })) {
        orderCode = generateOrderCode();
      }

      await tx.order.create({
        data: {
          code: orderCode,
          userId: user?.id ?? null,
          customerName: data.customerName,
          phone: data.phone,
          email: data.email ?? null,
          shippingZone: SHIPPING_ZONES[zone].label,
          address: data.address,
          note: data.note ?? null,
          subtotal: priced.subtotal,
          shippingFee: priced.shippingFee,
          discount: priced.discount,
          total: priced.total,
          couponCode: priced.coupon?.code ?? null,
          paymentMethod: data.paymentMethod,
          items: {
            create: priced.lines.map((l) => ({
              productId: l.productId,
              variantId: l.variantId,
              name: l.name,
              size: l.size,
              colorName: l.colorName,
              unitPrice: l.unitPrice,
              quantity: l.quantity,
            })),
          },
        },
      });
      return orderCode;
    });
  } catch (e) {
    if (e instanceof CheckoutError) return { error: e.message };
    console.error("placeOrder failed", e);
    return { error: "Không thể tạo đơn hàng lúc này. Vui lòng thử lại." };
  }

  try {
    await grantOrderAccess(code);
  } catch (e) {
    // Đơn đã được tạo; không báo lỗi sai cho khách. Đưa khách tới trang tra cứu kèm mã đơn.
    console.error("grantOrderAccess failed", e);
    redirect(`/tra-cuu?ma=${code}`);
  }
  redirect(`/don-hang/${code}?moi=1`);
}
