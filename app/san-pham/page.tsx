import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { getCurrentUser } from "@/lib/auth";
import { getCategories, getWishlistIds, listProducts } from "@/lib/queries";

export const metadata: Metadata = { title: "Tất cả sản phẩm" };

type SP = Record<string, string | string[] | undefined>;

const SORTS = [
  { value: "", label: "Mới nhất" },
  { value: "ban-chay", label: "Bán chạy" },
  { value: "giam-gia", label: "Giảm giá nhiều" },
  { value: "gia-tang", label: "Giá tăng dần" },
  { value: "gia-giam", label: "Giá giảm dần" },
];

const GENDERS = [
  { value: "", label: "Tất cả" },
  { value: "NAM", label: "Nam" },
  { value: "NU", label: "Nữ" },
];

function one(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function ProductsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = one(sp.q)?.slice(0, 80) ?? "";
  const gender = one(sp["gioi-tinh"]) ?? "";
  const category = one(sp["danh-muc"]) ?? "";
  const sort = one(sp["sap-xep"]) ?? "";
  const page = Math.max(1, Number(one(sp.trang)) || 1);

  const user = await getCurrentUser();
  const [result, categories, wishlist] = await Promise.all([
    listProducts({ q, gender, category, sort, page }),
    getCategories(),
    getWishlistIds(user?.id),
  ]);

  const href = (patch: Record<string, string | number>) => {
    const next = new URLSearchParams();
    const base: Record<string, string> = { q, "gioi-tinh": gender, "danh-muc": category, "sap-xep": sort };
    for (const [k, v] of Object.entries({ ...base, ...patch })) if (v !== "" && v !== undefined) next.set(k, String(v));
    const s = next.toString();
    return s ? `/san-pham?${s}` : "/san-pham";
  };

  const returnTo = href({ trang: page > 1 ? page : "" });
  const chip = (active: boolean) =>
    `rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
      active ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink"
    }`;

  return (
    <div className="container-page py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold">{q ? `Kết quả cho “${q}”` : "Sản phẩm"}</h1>
        <p className="mt-1 text-sm text-subtext">{result.total} sản phẩm</p>
      </div>

      <div className="mb-8 space-y-4 rounded-2xl border border-line bg-canvas p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-bold text-subtext">Dành cho</span>
          {GENDERS.map((g) => (
            <Link key={g.label} href={href({ "gioi-tinh": g.value, trang: "" })} className={chip(gender === g.value)}>
              {g.label}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-bold text-subtext">Danh mục</span>
          <Link href={href({ "danh-muc": "", trang: "" })} className={chip(category === "")}>
            Tất cả
          </Link>
          {categories.map((c) => (
            <Link key={c.id} href={href({ "danh-muc": c.slug, trang: "" })} className={chip(category === c.slug)}>
              {c.name}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-bold text-subtext">Sắp xếp</span>
          {SORTS.map((s) => (
            <Link key={s.label} href={href({ "sap-xep": s.value, trang: "" })} className={chip(sort === s.value)}>
              {s.label}
            </Link>
          ))}
        </div>
      </div>

      {result.items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line py-20 text-center">
          <p className="font-bold">Không tìm thấy sản phẩm phù hợp.</p>
          <Link href="/san-pham" className="btn-outline mt-5">
            Xóa bộ lọc
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
          {result.items.map((p) => (
            <ProductCard key={p.id} product={p} wishlisted={wishlist.has(p.id)} returnTo={returnTo} />
          ))}
        </div>
      )}

      {result.pages > 1 && (
        <nav className="mt-12 flex flex-wrap items-center justify-center gap-2" aria-label="Phân trang">
          {Array.from({ length: result.pages }, (_, i) => i + 1).map((n) => (
            <Link
              key={n}
              href={href({ trang: n > 1 ? n : "" })}
              aria-current={n === result.page ? "page" : undefined}
              className={`flex h-10 w-10 items-center justify-center rounded-xl border text-sm font-bold ${
                n === result.page ? "border-ink bg-ink text-white" : "border-line hover:border-ink"
              }`}
            >
              {n}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
