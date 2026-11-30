import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const SESSION_COOKIE = "np_session";
const ORDER_COOKIE = "np_orders";
const SESSION_DAYS = 30;

function secretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("SESSION_SECRET phải được đặt (>= 32 ký tự) khi chạy production.");
    }
    return new TextEncoder().encode("dev-only-change-me-dev-only-change-me");
  }
  return new TextEncoder().encode(secret);
}

/** Gọi trước các thao tác không thể hoàn tác (vd. đặt hàng) để lỗi cấu hình không xảy ra giữa chừng. */
export function assertSessionConfigured() {
  secretKey();
}

async function sign(payload: Record<string, unknown>, days: number) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${days}d`)
    .sign(secretKey());
}

async function verify<T>(token: string | undefined): Promise<T | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return payload as T;
  } catch {
    return null;
  }
}

const cookieBase = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export async function createSession(userId: string) {
  const token = await sign({ uid: userId }, SESSION_DAYS);
  (await cookies()).set(SESSION_COOKIE, token, { ...cookieBase, maxAge: SESSION_DAYS * 86400 });
}

export async function readSessionUserId() {
  const payload = await verify<{ uid?: string }>((await cookies()).get(SESSION_COOKIE)?.value);
  return payload?.uid ?? null;
}

export async function destroySession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** Cho khách vãng lai xem lại đơn vừa đặt trên trình duyệt này. */
export async function grantOrderAccess(code: string) {
  const store = await cookies();
  const current = await readOrderAccess();
  const codes = [code, ...current.filter((c) => c !== code)].slice(0, 10);
  const token = await sign({ codes }, 30);
  store.set(ORDER_COOKIE, token, { ...cookieBase, maxAge: 30 * 86400 });
}

export async function readOrderAccess() {
  const payload = await verify<{ codes?: string[] }>((await cookies()).get(ORDER_COOKIE)?.value);
  return payload?.codes ?? [];
}
