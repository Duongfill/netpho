import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { getCurrentUser } from "@/lib/auth";
import { getFeatured, getWishlistIds } from "@/lib/queries";
import { FREESHIP_THRESHOLD } from "@/lib/shipping";
import { formatVND } from "@/lib/format";

const TILES = [
  { href: "/san-pham?gioi-tinh=NAM", title: "Nam", desc: "Áo thun, sơ mi, quần jean", bg: "bg-ink text-white" },
  { href: "/san-pham?gioi-tinh=NU", title: "Nữ", desc: "Áo khoác dạ, đầm, set đồ", bg: "bg-cobalt text-white" },
  { href: "/san-pham?danh-muc=phu-kien", title: "Phụ kiện", desc: "Nón, túi, mũ nồi", bg: "bg-acid text-ink" },
  { href: "/san-pham?sap-xep=giam-gia", title: "Giảm giá", desc: "Săn deal đến -50%", bg: "bg-coral text-white" },
];

const PERKS = [
  { title: "Freeship", desc: `Đơn từ ${formatVND(FREESHIP_THRESHOLD)}` },
  { title: "Đổi size 7 ngày", desc: "Đổi tận nhà, không mất phí lần đầu" },
  { title: "Thanh toán linh hoạt", desc: "COD hoặc chuyển khoản QR" },
  { title: "Hỗ trợ nhanh", desc: "Phản hồi trong giờ làm việc" },
];

export default async function HomePage() {
  const user = await getCurrentUser();
  const [{ bestSellers, newest }, wishlist] = await Promise.all([getFeatured(), getWishlistIds(user?.id)]);

  return (
    <>
      <section className="border-b border-line bg-canvas">
        <div className="container-page grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-2">
          <div>
            <span className="inline-block rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-bold text-cobalt">
              LOCAL BRAND THỜI TRANG TRẺ
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Mặc đẹp mỗi ngày,
              <br />
              <span className="text-cobalt">đậm chất Nét Phố.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-subtext">
              Đồ mặc hằng ngày dễ phối, chất vải ổn, giá hợp lý. Chọn size theo số đo, giao tận nhà và đổi size trong 7
              ngày.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/san-pham" className="btn-primary">
                Mua sắm ngay
              </Link>
              <Link href="/san-pham?sap-xep=giam-gia" className="btn-outline">
                Xem hàng giảm giá
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {TILES.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                className={`${t.bg} flex aspect-square flex-col justify-end rounded-3xl p-5 transition-transform hover:-translate-y-1`}
              >
                <span className="text-2xl font-extrabold">{t.title}</span>
                <span className="mt-1 text-xs font-medium opacity-80">{t.desc}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-14">
        <div className="mb-7 flex items-end justify-between">
          <h2 className="text-2xl font-extrabold">Bán chạy nhất</h2>
          <Link href="/san-pham?sap-xep=ban-chay" className="text-sm font-bold text-cobalt hover:underline">
            Xem tất cả →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
          {bestSellers.map((p) => (
            <ProductCard key={p.id} product={p} wishlisted={wishlist.has(p.id)} returnTo="/" />
          ))}
        </div>
      </section>

      <section className="container-page pb-6">
        <div className="mb-7 flex items-end justify-between">
          <h2 className="text-2xl font-extrabold">Hàng mới về</h2>
          <Link href="/san-pham" className="text-sm font-bold text-cobalt hover:underline">
            Xem tất cả →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
          {newest.slice(0, 4).map((p) => (
            <ProductCard key={p.id} product={p} wishlisted={wishlist.has(p.id)} returnTo="/" />
          ))}
        </div>
      </section>

      <section className="container-page mt-14">
        <div className="grid gap-4 rounded-3xl border border-line p-6 sm:grid-cols-2 lg:grid-cols-4">
          {PERKS.map((p) => (
            <div key={p.title}>
              <h3 className="text-sm font-extrabold">{p.title}</h3>
              <p className="mt-1 text-xs text-subtext">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
