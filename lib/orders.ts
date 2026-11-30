import "server-only";
import { randomInt } from "node:crypto";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { readOrderAccess } from "@/lib/session";

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateOrderCode() {
  let s = "";
  for (let i = 0; i < 7; i++) s += CODE_CHARS[randomInt(CODE_CHARS.length)];
  return `NP${s}`;
}

export async function getOrderForViewer(code: string) {
  const order = await prisma.order.findUnique({ where: { code }, include: { items: true } });
  if (!order) return null;

  const user = await getCurrentUser();
  if (user && (user.role === "ADMIN" || order.userId === user.id)) return order;

  const granted = await readOrderAccess();
  if (granted.includes(code)) return order;
  return null;
}
