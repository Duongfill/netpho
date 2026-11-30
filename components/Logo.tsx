import Link from "next/link";

/** Logo tạm thời dạng chữ, thay bằng logo thật khi có. */
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5" aria-label="Nét Phố - Trang chủ">
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-xl text-lg font-extrabold transition-colors ${
          light ? "bg-acid text-ink" : "bg-cobalt text-white group-hover:bg-ink"
        }`}
        aria-hidden
      >
        N
      </span>
      <span className="leading-none">
        <span className={`block text-lg font-extrabold tracking-tight ${light ? "text-white" : "text-ink"}`}>
          NÉT PHỐ
        </span>
        <span className={`block text-[10px] font-semibold tracking-[0.18em] ${light ? "text-gray-300" : "text-subtext"}`}>
          LOCAL BRAND
        </span>
      </span>
    </Link>
  );
}
