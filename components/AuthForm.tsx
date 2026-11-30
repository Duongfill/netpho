"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction, registerAction, type AuthState } from "@/app/actions/auth";

export function AuthForm({ mode, next }: { mode: "login" | "register"; next: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(
    mode === "login" ? loginAction : registerAction,
    undefined,
  );
  const isLogin = mode === "login";

  return (
    <div className="container-page max-w-md py-16">
      <h1 className="text-3xl font-extrabold">{isLogin ? "Đăng nhập" : "Tạo tài khoản"}</h1>
      <p className="mt-2 text-sm text-subtext">
        {isLogin ? "Xem đơn hàng, lưu yêu thích và đánh giá sản phẩm." : "Chỉ mất một phút để bắt đầu."}
      </p>

      <form action={action} className="mt-8 space-y-4">
        <input type="hidden" name="next" value={next} />
        {!isLogin && (
          <>
            <div>
              <label htmlFor="name" className="label">Họ và tên</label>
              <input id="name" name="name" required autoComplete="name" className="input" />
            </div>
            <div>
              <label htmlFor="phone" className="label">Số điện thoại (không bắt buộc)</label>
              <input id="phone" name="phone" inputMode="tel" autoComplete="tel" className="input" />
            </div>
          </>
        )}
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" name="email" type="email" required autoComplete="email" className="input" />
        </div>
        <div>
          <label htmlFor="password" className="label">Mật khẩu{!isLogin && " (tối thiểu 8 ký tự)"}</label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={isLogin ? undefined : 8}
            autoComplete={isLogin ? "current-password" : "new-password"}
            className="input"
          />
        </div>

        {state?.error && (
          <p role="alert" className="text-sm font-semibold text-coral">
            {state.error}
          </p>
        )}

        <button className="btn-primary w-full" disabled={pending}>
          {pending ? "Đang xử lý…" : isLogin ? "Đăng nhập" : "Đăng ký"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-subtext">
        {isLogin ? "Chưa có tài khoản? " : "Đã có tài khoản? "}
        <Link
          href={`${isLogin ? "/dang-ky" : "/dang-nhap"}${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`}
          className="font-bold text-cobalt underline"
        >
          {isLogin ? "Đăng ký" : "Đăng nhập"}
        </Link>
      </p>
    </div>
  );
}
