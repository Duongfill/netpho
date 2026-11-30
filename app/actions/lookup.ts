"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { normalizePhone } from "@/lib/format";
import { grantOrderAccess } from "@/lib/session";

export type LookupState = { error?: string } | undefined;

export async function lookupOrderAction(_prev: LookupState, formData: FormData): Promise<LookupState> {
  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  const phone = normalizePhone(String(formData.get("phone") ?? ""));
  if (!code || !phone) return { error: "Vui lòng nhập mã đơn hàng và số điện thoại đặt hàng." };

  const order = await prisma.order.findUnique({ where: { code }, select: { code: true, phone: true } });
  // Thông báo chung để không lộ mã đơn nào tồn tại.
  if (!order || order.phone !== phone) {
    return { error: "Không tìm thấy đơn hàng khớp với thông tin đã nhập." };
  }

  await grantOrderAccess(order.code);
  redirect(`/don-hang/${order.code}`);
}
