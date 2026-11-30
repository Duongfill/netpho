import Link from "next/link";
import { toggleWishlistAction } from "@/app/actions/wishlist";
import { ProductArt } from "@/components/ProductArt";
import { StarRating } from "@/components/StarRating";
import { discountPercent, formatVND } from "@/lib/format";
import type { ProductCardData } from "@/lib/queries";

export function ProductCard({
  product,
  wishlisted,
  returnTo,
}: {
  product: ProductCardData;
  wishlisted: boolean;
  returnTo: string;
}) {
  const pct = discountPercent(product.price, product.comparePrice);

  return (
    <article className="group relative">
      <Link href={`/san-pham/${product.slug}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-line bg-canvas">
          <div className="h-full w-full transition-transform duration-500 group-hover:scale-105">
            <ProductArt
              imageUrl={product.imageUrl}
              alt={product.name}
              hex={product.accentHex}
              categorySlug={product.categorySlug}
              name={product.name}
            />
          </div>
          {pct > 0 && (
            <span className="absolute left-3 top-3 rounded-md bg-coral px-2 py-0.5 text-[11px] font-extrabold text-white">
              -{pct}%
            </span>
          )}
          {!product.inStock && (
            <span className="absolute inset-x-0 bottom-0 bg-ink/80 py-1.5 text-center text-xs font-bold text-white">
              Hết hàng
            </span>
          )}
          {product.badge && product.inStock && (
            <span className="absolute bottom-3 left-3 rounded-full bg-acid px-2.5 py-1 text-[10px] font-extrabold uppercase text-ink">
              {product.badge}
            </span>
          )}
        </div>

        <div className="mt-3 space-y-1.5">
          <h3 className="line-clamp-2 text-sm font-bold text-ink group-hover:text-cobalt">{product.name}</h3>
          <div className="flex items-baseline gap-2">
            <span className="text-base font-extrabold text-ink">{formatVND(product.price)}</span>
            {pct > 0 && product.comparePrice && (
              <span className="text-xs text-subtext line-through">{formatVND(product.comparePrice)}</span>
            )}
          </div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1" aria-label={`${product.colors.length} màu`}>
              {product.colors.slice(0, 5).map((c) => (
                <span
                  key={c.name}
                  title={c.name}
                  className="h-3.5 w-3.5 rounded-full border border-black/10"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
            {product.reviewCount > 0 && <StarRating value={product.rating} count={product.reviewCount} small />}
          </div>
        </div>
      </Link>

      <form action={toggleWishlistAction.bind(null, product.id, returnTo)} className="absolute right-3 top-3">
        <button
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur hover:bg-white"
          aria-label={wishlisted ? "Bỏ khỏi yêu thích" : "Thêm vào yêu thích"}
          aria-pressed={wishlisted}
        >
          <svg
            className={`h-5 w-5 ${wishlisted ? "fill-coral stroke-coral" : "fill-none stroke-ink"}`}
            strokeWidth="1.8"
            viewBox="0 0 24 24"
            aria-hidden
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 20s-7-4.35-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.65-7 10-7 10Z" />
          </svg>
        </button>
      </form>
    </article>
  );
}
