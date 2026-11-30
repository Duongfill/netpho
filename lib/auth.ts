import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { readSessionUserId } from "@/lib/session";

export const getCurrentUser = cache(async () => {
  const uid = await readSessionUserId();
  if (!uid) return null;
  return prisma.user.findUnique({
    where: { id: uid },
    select: { id: true, email: true, name: true, phone: true, role: true },
  });
});

export async function requireUser(next = "/") {
  const user = await getCurrentUser();
  if (!user) redirect(`/dang-nhap?next=${encodeURIComponent(next)}`);
  return user;
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect("/dang-nhap?next=/admin");
  if (user.role !== "ADMIN") redirect("/");
  return user;
}
