"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export type ReviewState = { error?: string; ok?: boolean } | undefined;

const schema = z.object({
  rating: z.coerce.number().int().min(1, "Vui lòng chọn số sao.").max(5),
  comment: z.string().trim().min(5, "Nhận xét cần ít nhất 5 ký tự.").max(1000, "Nhận xét tối đa 1000 ký tự."),
});

export async function submitReviewAction(
  productId: string,
  slug: string,
  _prev: ReviewState,
  formData: FormData,
): Promise<ReviewState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Vui lòng đăng nhập để đánh giá." };

  const parsed = schema.safeParse({ rating: formData.get("rating"), comment: formData.get("comment") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true } });
  if (!product) return { error: "Sản phẩm không tồn tại." };

  await prisma.review.upsert({
    where: { productId_userId: { productId, userId: user.id } },
    create: { productId, userId: user.id, ...parsed.data },
    update: parsed.data,
  });
  revalidatePath(`/san-pham/${slug}`);
  return { ok: true };
}
