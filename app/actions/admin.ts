"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

export type AdminFormState = { error?: string; ok?: boolean } | undefined;

/* ------------------------------ Đơn hàng ------------------------------ */

const ORDER_FLOW = ["PENDING", "CONFIRMED", "SHIPPING", "COMPLETED"] as const;

export async function updateOrderStatusAction(orderId: string, status: string) {
  await requireAdmin();
  if (![...ORDER_FLOW, "CANCELLED"].includes(status)) return;

  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId }, include: { items: true } });
    if (!order || order.status === status) return;
    // Đơn đã hủy hoặc đã hoàn tất là trạng thái cuối, không đổi lại (tránh lệch kho).
    if (order.status === "CANCELLED" || order.status === "COMPLETED") return;

    if (status === "CANCELLED") {
      // Hoàn lại tồn kho và lượt dùng mã giảm giá.
      for (const item of order.items) {
        if (item.variantId) {
          await tx.productVariant.updateMany({
            where: { id: item.variantId },
            data: { stock: { increment: item.quantity } },
          });
        }
        await tx.product.update({ where: { id: item.productId }, data: { soldCount: { decrement: item.quantity } } });
      }
      if (order.couponCode) {
        await tx.coupon.updateMany({
          where: { code: order.couponCode, usedCount: { gt: 0 } },
          data: { usedCount: { decrement: 1 } },
        });
      }
    }

    await tx.order.update({
      where: { id: orderId },
      data: {
        status: status as (typeof ORDER_FLOW)[number] | "CANCELLED",
        // Giao thành công với đơn COD thì coi như đã thu tiền.
        ...(status === "COMPLETED" && order.paymentMethod === "COD" ? { paymentStatus: "PAID" } : {}),
      },
    });
  });

  revalidatePath("/admin", "layout");
}

export async function setPaymentStatusAction(orderId: string, paid: boolean) {
  await requireAdmin();
  await prisma.order.updateMany({
    where: { id: orderId, status: { not: "CANCELLED" } },
    data: { paymentStatus: paid ? "PAID" : "UNPAID" },
  });
  revalidatePath("/admin", "layout");
}

/* ------------------------------ Sản phẩm ------------------------------ */

const variantSchema = z.object({
  colorName: z.string().trim().min(1, "Mỗi biến thể cần tên màu."),
  colorHex: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Mã màu không hợp lệ."),
  size: z.string().trim().min(1, "Mỗi biến thể cần kích cỡ."),
  stock: z.coerce.number().int().min(0, "Tồn kho không được âm."),
});

const productSchema = z.object({
  name: z.string().trim().min(3, "Tên sản phẩm quá ngắn."),
  slug: z.string().trim().optional(),
  sku: z.string().trim().min(2, "Vui lòng nhập mã SKU."),
  categoryId: z.string().min(1, "Vui lòng chọn danh mục."),
  gender: z.enum(["NAM", "NU", "UNISEX"]),
  price: z.coerce.number().int().min(1000, "Giá bán tối thiểu 1.000₫."),
  comparePrice: z.preprocess((v) => (v === "" || v == null ? null : v), z.coerce.number().int().min(0).nullable()),
  badge: z.string().trim().max(30).optional(),
  imageUrl: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || /^(https:\/\/|\/)/.test(v), "Ảnh phải là đường dẫn https:// hoặc bắt đầu bằng /."),
  accentHex: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Mã màu chủ đạo không hợp lệ."),
  description: z.string().trim().min(10, "Mô tả quá ngắn."),
  material: z.string().trim().optional(),
  variants: z.array(variantSchema).min(1, "Cần ít nhất một biến thể (màu + size)."),
});

function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function saveProductAction(
  productId: string | null,
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();

  let variants: unknown;
  try {
    variants = JSON.parse(String(formData.get("variants") ?? "[]"));
  } catch {
    return { error: "Dữ liệu biến thể không hợp lệ." };
  }

  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug") || undefined,
    sku: formData.get("sku"),
    categoryId: formData.get("categoryId"),
    gender: formData.get("gender"),
    price: formData.get("price"),
    comparePrice: formData.get("comparePrice"),
    badge: formData.get("badge") || undefined,
    imageUrl: formData.get("imageUrl") || undefined,
    accentHex: formData.get("accentHex"),
    description: formData.get("description"),
    material: formData.get("material") || undefined,
    variants,
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const d = parsed.data;
  const keys = new Set(d.variants.map((v) => `${v.colorName.toLowerCase()}|${v.size.toLowerCase()}`));
  if (keys.size !== d.variants.length) return { error: "Có biến thể bị trùng (cùng màu và cùng size)." };
  if (d.comparePrice !== null && d.comparePrice > 0 && d.comparePrice < d.price)
    return { error: "Giá gốc phải lớn hơn hoặc bằng giá bán (hoặc để trống)." };

  const slug = slugify(d.slug || d.name);
  if (!slug) return { error: "Không tạo được đường dẫn (slug) từ tên sản phẩm." };

  const data = {
    name: d.name,
    slug,
    sku: d.sku,
    categoryId: d.categoryId,
    gender: d.gender,
    price: d.price,
    comparePrice: d.comparePrice && d.comparePrice > 0 ? d.comparePrice : null,
    badge: d.badge ?? null,
    imageUrl: d.imageUrl ?? null,
    accentHex: d.accentHex,
    description: d.description,
    material: d.material ?? null,
    active: formData.get("active") === "on",
  };

  let savedId = productId;
  try {
    await prisma.$transaction(async (tx) => {
      const product = productId
        ? await tx.product.update({ where: { id: productId }, data })
        : await tx.product.create({ data });
      savedId = product.id;

      if (productId) {
        const keep = d.variants.map((v) => ({ colorName: v.colorName, size: v.size }));
        await tx.productVariant.deleteMany({
          where: {
            productId,
            NOT: { OR: keep.map((k) => ({ colorName: k.colorName, size: k.size })) },
          },
        });
      }
      for (const v of d.variants) {
        await tx.productVariant.upsert({
          where: { productId_size_colorName: { productId: product.id, size: v.size, colorName: v.colorName } },
          create: { productId: product.id, ...v },
          update: { colorHex: v.colorHex, stock: v.stock },
        });
      }
    });
  } catch (e) {
    if (typeof e === "object" && e && "code" in e && (e as { code: string }).code === "P2002") {
      return { error: "Slug hoặc SKU đã tồn tại ở sản phẩm khác." };
    }
    console.error("saveProduct failed", e);
    return { error: "Không thể lưu sản phẩm. Vui lòng thử lại." };
  }

  revalidatePath("/", "layout");
  redirect(`/admin/san-pham?daluu=${savedId}`);
}

export async function toggleProductActiveAction(productId: string, active: boolean) {
  await requireAdmin();
  await prisma.product.update({ where: { id: productId }, data: { active } });
  revalidatePath("/", "layout");
}

/* ----------------------------- Mã giảm giá ----------------------------- */

const couponSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9_-]{3,20}$/, "Mã gồm 3-20 ký tự chữ/số (không dấu)."),
  description: z.string().trim().min(3, "Vui lòng nhập mô tả."),
  type: z.enum(["PERCENT", "FIXED"]),
  value: z.coerce.number().int().min(1, "Giá trị giảm phải lớn hơn 0."),
  minOrder: z.coerce.number().int().min(0).default(0),
  maxDiscount: z.preprocess((v) => (v === "" || v == null ? null : v), z.coerce.number().int().min(1).nullable()),
  usageLimit: z.preprocess((v) => (v === "" || v == null ? null : v), z.coerce.number().int().min(1).nullable()),
});

export async function createCouponAction(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const parsed = couponSchema.safeParse({
    code: formData.get("code"),
    description: formData.get("description"),
    type: formData.get("type"),
    value: formData.get("value"),
    minOrder: formData.get("minOrder") || 0,
    maxDiscount: formData.get("maxDiscount"),
    usageLimit: formData.get("usageLimit"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (parsed.data.type === "PERCENT" && parsed.data.value > 100) return { error: "Giảm theo % không được vượt quá 100." };

  try {
    await prisma.coupon.create({ data: parsed.data });
  } catch {
    return { error: "Mã giảm giá này đã tồn tại." };
  }
  revalidatePath("/admin/ma-giam-gia");
  return { ok: true };
}

export async function toggleCouponAction(couponId: string, active: boolean) {
  await requireAdmin();
  await prisma.coupon.update({ where: { id: couponId }, data: { active } });
  revalidatePath("/admin/ma-giam-gia");
}
