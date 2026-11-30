import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";
import { Logo } from "@/components/Logo";
import { CartBadge } from "@/components/CartBadge";
import { FREESHIP_THRESHOLD } from "@/lib/shipping";
import { formatVND } from "@/lib/format";

const NAV = [
  { href: "/san-pham?gioi-tinh=NAM", label: "Nam" },
  { href: "/san-pham?gioi-tinh=NU", label: "Nữ" },
  { href: "/san-pham?danh-muc=phu-kien", label: "Phụ kiện" },
  { href: "/san-pham?sap-xep=giam-gia", label: "Giảm giá" },
  { href: "/san-pham", label: "Tất cả" },
];

export async function Header() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur-md">
      <div className="bg-ink px-4 py-2 text-center text-xs font-medium text-white">
        <span className="mr-1.5 inline-block rounded-md bg-acid px-2 py-0.5 text-[11px] font-extrabold text-ink">
          MỚI
        </span>
        Freeship đơn từ {formatVND(FREESHIP_THRESHOLD)} • Đổi size trong 7 ngày • Mã <b className="text-acid">NETPHO10</b>{" "}
        giảm 10%
      </div>

      <div className="container-page flex h-16 items-center gap-4">
        <Logo />

        <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Danh mục chính">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-subtext transition-colors hover:bg-canvas hover:text-ink"
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <form action="/san-pham" className="ml-auto hidden max-w-xs flex-1 md:block" role="search">
          <label htmlFor="header-search" className="sr-only">
            Tìm sản phẩm
          </label>
          <input
            id="header-search"
            name="q"
            placeholder="Tìm áo khoác, quần jean…"
            className="input !rounded-full !py-2"
          />
        </form>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <Link
            href="/yeu-thich"
            className="hidden h-10 w-10 items-center justify-center rounded-xl border border-line hover:border-ink sm:inline-flex"
            aria-label="Sản phẩm yêu thích"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24" aria-hidden>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 20s-7-4.35-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.65-7 10-7 10Z"
              />
            </svg>
          </Link>

          {user ? (
            <details className="relative">
              <summary className="flex h-10 cursor-pointer list-none items-center gap-2 rounded-xl border border-line px-3 text-sm font-bold hover:border-ink">
                <span className="max-w-[7rem] truncate">{user.name.split(" ").slice(-1)[0]}</span>
              </summary>
              <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-line bg-white p-2 shadow-lg">
                {user.role === "ADMIN" && (
                  <Link href="/admin" className="block rounded-lg px-3 py-2 text-sm font-semibold hover:bg-canvas">
                    Trang quản trị
                  </Link>
                )}
                <Link href="/tai-khoan" className="block rounded-lg px-3 py-2 text-sm font-semibold hover:bg-canvas">
                  Đơn hàng của tôi
                </Link>
                <Link href="/yeu-thich" className="block rounded-lg px-3 py-2 text-sm font-semibold hover:bg-canvas">
                  Yêu thích
                </Link>
                <form action={logoutAction}>
                  <button className="block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-coral hover:bg-canvas">
                    Đăng xuất
                  </button>
                </form>
              </div>
            </details>
          ) : (
            <Link href="/dang-nhap" className="inline-flex h-10 items-center rounded-xl border border-line px-3 text-sm font-bold hover:border-ink">
              Đăng nhập
            </Link>
          )}

          <CartBadge />
        </div>
      </div>

      <nav className="container-page flex gap-1 overflow-x-auto pb-2 lg:hidden" aria-label="Danh mục (điện thoại)">
        {NAV.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            className="shrink-0 rounded-full bg-canvas px-3.5 py-1.5 text-xs font-bold text-ink"
          >
            {n.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
