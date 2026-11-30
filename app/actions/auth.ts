"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { createSession, destroySession } from "@/lib/session";
import { safeNext } from "@/lib/safe-redirect";
import { normalizePhone } from "@/lib/format";

export type AuthState = { error?: string } | undefined;

const registerSchema = z.object({
  name: z.string().trim().min(2, "Vui lòng nhập họ tên."),
  email: z.string().trim().toLowerCase().pipe(z.email("Email không hợp lệ.")),
  phone: z.string().trim().optional(),
  password: z.string().min(8, "Mật khẩu cần tối thiểu 8 ký tự."),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Email không hợp lệ.")),
  password: z.string().min(1, "Vui lòng nhập mật khẩu."),
});

export async function registerAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone") || undefined,
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { name, email, phone, password } = parsed.data;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return { error: "Email này đã được đăng ký. Hãy đăng nhập." };

  const user = await prisma.user.create({
    data: {
      name,
      email,
      phone: phone ? normalizePhone(phone) : null,
      passwordHash: await bcrypt.hash(password, 10),
    },
  });
  await createSession(user.id);
  redirect(safeNext(formData.get("next")));
}

export async function loginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  // Luôn chạy bcrypt để thời gian phản hồi không lộ việc email có tồn tại hay không.
  const hash = user?.passwordHash ?? (await bcrypt.hash("khong-ton-tai", 10));
  const ok = await bcrypt.compare(parsed.data.password, hash);
  if (!user || !ok) return { error: "Email hoặc mật khẩu không đúng." };

  await createSession(user.id);
  redirect(safeNext(formData.get("next"), user.role === "ADMIN" ? "/admin" : "/"));
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}
