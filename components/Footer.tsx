import Link from "next/link";
import { Logo } from "@/components/Logo";

export function Footer() {
  return (
    <footer className="mt-24 bg-ink text-gray-300">
      <div className="container-page grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            Nét Phố là local brand thời trang trẻ: đồ mặc hằng ngày dễ phối, giá hợp lý, giao tận nhà và đổi size trong 7
            ngày.
          </p>
          <p className="mt-4 text-sm">
            Instagram / TikTok: <span className="font-bold text-acid">@netpho.vn</span>
          </p>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-extrabold text-white">Mua sắm</h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="/san-pham?gioi-tinh=NAM" className="hover:text-white">Thời trang nam</Link></li>
            <li><Link href="/san-pham?gioi-tinh=NU" className="hover:text-white">Thời trang nữ</Link></li>
            <li><Link href="/san-pham?danh-muc=phu-kien" className="hover:text-white">Phụ kiện</Link></li>
            <li><Link href="/san-pham?sap-xep=giam-gia" className="hover:text-white">Đang giảm giá</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-extrabold text-white">Hỗ trợ</h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="/tra-cuu" className="hover:text-white">Tra cứu đơn hàng</Link></li>
            <li><Link href="/chinh-sach" className="hover:text-white">Vận chuyển &amp; đổi trả</Link></li>
            <li><Link href="/tai-khoan" className="hover:text-white">Tài khoản</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-gray-400">
        © {new Date().getFullYear()} Nét Phố. Mọi quyền được bảo lưu.
      </div>
    </footer>
  );
}
