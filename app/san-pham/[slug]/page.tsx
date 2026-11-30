import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { toggleWishlistAction } from "@/app/actions/wishlist";
import { ColorSelectionProvider, SelectedColorArt } from "@/components/ColorSelection";
import { ProductCard } from "@/components/ProductCard";
import { PurchasePanel } from "@/components/PurchasePanel";
import { ReviewForm } from "@/components/ReviewForm";
import { StarRating } from "@/components/StarRating";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { discountPercent, formatDate, formatVND, GENDER_LABEL } from "@/lib/format";
import { getRelated, getWishlistIds } from "@/lib/queries";

type Props = { params: Promise<{ slug: string }> };

async function loadProduct(slug: string) {
  return prisma.product.findFirst({
    where: { slug, active: true },
    include: {
      category: true,
      variants: true,
      reviews: { include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" } },
    },
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await prisma.product.findFirst({ where: { slug, active: true }, select: { name: true, description: true } });
  if (!p) return { title: "Không tìm thấy sản phẩm" };
  return { title: p.name, description: p.description.slice(0, 160) };
}

const SIZE_GUIDE = [
  ["S", "1m50 – 1m58", "42 – 48 kg"],
  ["M", "1m58 – 1m65", "48 – 56 kg"],
  ["L", "1m65 – 1m72", "56 – 65 kg"],
  ["XL", "1m70 – 1m78", "65 – 75 kg"],
  ["XXL", "1m75 – 1m85", "75 – 85 kg"],
];

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await loadProduct(slug);
  if (!product) notFound();

  const user = await getCurrentUser();
  const [related, wishlist, purchased] = await Promise.all([
    getRelated(product.id, product.category.slug),
    getWishlistIds(user?.id),
    user
      ? prisma.orderItem.count({
          where: { productId: product.id, order: { userId: user.id, status: { not: "CANCELLED" } } },
        })
      : Promise.resolve(0),
  ]);

  const pct = discountPercent(product.price, product.comparePrice);
  const reviewCount = product.reviews.length;
  const avg = reviewCount ? product.reviews.reduce((s, r) => s + r.rating, 0) / reviewCount : 0;
  const myReview = user ? product.reviews.find((r) => r.userId === user.id) : undefined;
  const wished = wishlist.has(product.id);
  const returnTo = `/san-pham/${product.slug}`;
  const verifiedUserIds = new Set(
    (
      await prisma.orderItem.findMany({
        where: { productId: product.id, order: { userId: { not: null }, status: { not: "CANCELLED" } } },
        select: { order: { select: { userId: true } } },
      })
    ).map((o) => o.order.userId),
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: product.description,
    offers: {
      "@type": "Offer",
      priceCurrency: "VND",
      price: product.price,
      availability: product.variants.some((v) => v.stock > 0)
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
    ...(reviewCount
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: avg.toFixed(1), reviewCount } }
      : {}),
  };

  return (
    <div className="container-page py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <nav className="mb-6 text-xs text-subtext" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-ink">Trang chủ</Link> /{" "}
        <Link href={`/san-pham?danh-muc=${product.category.slug}`} className="hover:text-ink">
          {product.category.name}
        </Link>{" "}
        / <span className="font-bold text-ink">{product.name}</span>
      </nav>

      <ColorSelectionProvider>
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-line bg-canvas">
          <SelectedColorArt
            imageUrl={product.imageUrl}
            alt={product.name}
            hex={product.accentHex}
            categorySlug={product.category.slug}
            name={product.name}
          />
          {pct > 0 && (
            <span className="absolute left-4 top-4 rounded-md bg-coral px-2.5 py-1 text-xs font-extrabold text-white">
              -{pct}%
            </span>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-cobalt">Mã: {product.sku}</span>
              <span className="rounded-lg bg-canvas px-2.5 py-1 text-subtext">{GENDER_LABEL[product.gender]}</span>
              {product.badge && <span className="rounded-lg bg-acid px-2.5 py-1 uppercase text-ink">{product.badge}</span>}
            </div>
            <h1 className="text-2xl font-extrabold sm:text-3xl">{product.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-subtext">
              {reviewCount > 0 ? <StarRating value={avg} count={reviewCount} /> : <span>Chưa có đánh giá</span>}
              <span>•</span>
              <span>Đã bán {new Intl.NumberFormat("vi-VN").format(product.soldCount)}</span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-coral">{formatVND(product.price)}</span>
            {pct > 0 && product.comparePrice && (
              <span className="text-base text-subtext line-through">{formatVND(product.comparePrice)}</span>
            )}
          </div>

          <p className="text-sm leading-relaxed text-subtext">{product.description}</p>

          <PurchasePanel
            variants={product.variants.map((v) => ({
              id: v.id,
              size: v.size,
              colorName: v.colorName,
              colorHex: v.colorHex,
              stock: v.stock,
            }))}
          />

          <form action={toggleWishlistAction.bind(null, product.id, returnTo)}>
            <button className="text-sm font-bold text-subtext hover:text-ink">
              {wished ? "♥ Đã yêu thích (bấm để bỏ)" : "♡ Thêm vào yêu thích"}
            </button>
          </form>

          {product.material && (
            <div className="rounded-2xl bg-canvas p-4">
              <h2 className="mb-1 text-sm font-extrabold">Chất liệu</h2>
              <p className="text-sm leading-relaxed text-subtext">{product.material}</p>
            </div>
          )}

          <details className="rounded-2xl border border-line p-4">
            <summary className="cursor-pointer text-sm font-extrabold">Bảng gợi ý chọn size</summary>
            <table className="mt-3 w-full text-left text-sm">
              <thead className="text-xs text-subtext">
                <tr>
                  <th className="py-1.5">Size</th>
                  <th>Chiều cao</th>
                  <th>Cân nặng</th>
                </tr>
              </thead>
              <tbody>
                {SIZE_GUIDE.map(([s, h, w]) => (
                  <tr key={s} className="border-t border-line">
                    <td className="py-2 font-bold">{s}</td>
                    <td>{h}</td>
                    <td>{w}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-xs text-subtext">Chỉ mang tính tham khảo. Nếu phân vân giữa hai size, hãy chọn size lớn hơn.</p>
          </details>
        </div>
      </div>
      </ColorSelectionProvider>

      <section className="mt-16" aria-labelledby="reviews-title">
        <h2 id="reviews-title" className="mb-6 text-xl font-extrabold">
          Đánh giá từ khách hàng {reviewCount > 0 && <span className="text-subtext">({avg.toFixed(1)}/5)</span>}
        </h2>
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-4">
            {product.reviews.length === 0 && <p className="text-sm text-subtext">Chưa có đánh giá nào. Hãy là người đầu tiên!</p>}
            {product.reviews.map((r) => (
              <article key={r.id} className="rounded-2xl border border-line p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold">{r.user.name}</span>
                  {verifiedUserIds.has(r.userId) && (
                    <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                      Đã mua hàng
                    </span>
                  )}
                  <span className="ml-auto text-xs text-subtext">{formatDate(r.createdAt)}</span>
                </div>
                <div className="mt-1">
                  <StarRating value={r.rating} small />
                </div>
                <p className="mt-2 text-sm leading-relaxed text-subtext">{r.comment}</p>
              </article>
            ))}
          </div>

          <div>
            {user ? (
              <ReviewForm
                productId={product.id}
                slug={product.slug}
                initialRating={myReview?.rating}
                initialComment={myReview?.comment}
              />
            ) : (
              <div className="rounded-2xl border border-line p-5 text-sm">
                <Link href={`/dang-nhap?next=${encodeURIComponent(returnTo)}`} className="font-bold text-cobalt underline">
                  Đăng nhập
                </Link>{" "}
                để viết đánh giá.
              </div>
            )}
            {user && purchased === 0 && (
              <p className="mt-2 text-xs text-subtext">Bạn chưa mua sản phẩm này nên đánh giá sẽ không có nhãn “Đã mua hàng”.</p>
            )}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-xl font-extrabold">Có thể bạn cũng thích</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} wishlisted={wishlist.has(p.id)} returnTo={returnTo} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
