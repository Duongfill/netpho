import "server-only";
import { prisma } from "@/lib/db";
import { discountPercent } from "@/lib/format";

export const PAGE_SIZE = 12;

export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  price: number;
  comparePrice: number | null;
  badge: string | null;
  imageUrl: string | null;
  accentHex: string;
  categorySlug: string;
  categoryName: string;
  gender: "NAM" | "NU" | "UNISEX";
  colors: { name: string; hex: string }[];
  soldCount: number;
  inStock: boolean;
  rating: number;
  reviewCount: number;
  createdAt: Date;
};

export type ListParams = {
  q?: string;
  gender?: string;
  category?: string;
  sort?: string;
  page?: number;
};

/** Bỏ dấu tiếng Việt để tìm kiếm "ao khoac" vẫn ra "Áo Khoác". */
export function fold(input: string) {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();
}

async function loadCards(where: object = {}): Promise<ProductCardData[]> {
  const rows = await prisma.product.findMany({
    where: { active: true, ...where },
    include: {
      category: { select: { slug: true, name: true } },
      variants: { select: { colorName: true, colorHex: true, stock: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const ratings = await prisma.review.groupBy({
    by: ["productId"],
    where: { productId: { in: rows.map((r) => r.id) } },
    _avg: { rating: true },
    _count: { _all: true },
  });
  const ratingMap = new Map(ratings.map((r) => [r.productId, r]));

  return rows.map((p) => {
    const seen = new Map<string, string>();
    for (const v of p.variants) if (!seen.has(v.colorName)) seen.set(v.colorName, v.colorHex);
    const r = ratingMap.get(p.id);
    return {
      id: p.id,
      slug: p.slug,
      name: p.name,
      price: p.price,
      comparePrice: p.comparePrice,
      badge: p.badge,
      imageUrl: p.imageUrl,
      accentHex: p.accentHex,
      categorySlug: p.category.slug,
      categoryName: p.category.name,
      gender: p.gender,
      colors: [...seen].map(([name, hex]) => ({ name, hex })),
      soldCount: p.soldCount,
      inStock: p.variants.some((v) => v.stock > 0),
      rating: r?._avg.rating ?? 0,
      reviewCount: r?._count._all ?? 0,
      createdAt: p.createdAt,
    };
  });
}

/**
 * Lọc/sắp xếp/phân trang trong bộ nhớ. Với MVP (vài trăm sản phẩm) cách này đơn giản và cho phép
 * tìm kiếm không dấu. Khi catalog lớn hơn vài nghìn sản phẩm nên chuyển sang truy vấn DB / FTS.
 */
export async function listProducts(params: ListParams) {
  let items = await loadCards();

  if (params.gender === "NAM" || params.gender === "NU") {
    items = items.filter((p) => p.gender === params.gender || p.gender === "UNISEX");
  }
  if (params.category) items = items.filter((p) => p.categorySlug === params.category);
  if (params.q?.trim()) {
    const terms = fold(params.q).split(/\s+/).filter(Boolean);
    items = items.filter((p) => {
      const hay = fold(`${p.name} ${p.categoryName}`);
      return terms.every((t) => hay.includes(t));
    });
  }

  switch (params.sort) {
    case "ban-chay":
      items.sort((a, b) => b.soldCount - a.soldCount);
      break;
    case "gia-tang":
      items.sort((a, b) => a.price - b.price);
      break;
    case "gia-giam":
      items.sort((a, b) => b.price - a.price);
      break;
    case "giam-gia":
      items = items.filter((p) => discountPercent(p.price, p.comparePrice) > 0);
      items.sort(
        (a, b) => discountPercent(b.price, b.comparePrice) - discountPercent(a.price, a.comparePrice),
      );
      break;
    default:
      items.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  const total = items.length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(1, params.page ?? 1), pages);
  return { items: items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), total, page, pages };
}

export async function getFeatured() {
  const all = await loadCards();
  const bestSellers = [...all].sort((a, b) => b.soldCount - a.soldCount).slice(0, 8);
  const newest = [...all].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, 8);
  return { bestSellers, newest };
}

export async function getRelated(productId: string, categorySlug: string) {
  const items = await loadCards({ id: { not: productId }, category: { slug: categorySlug } });
  return items.slice(0, 4);
}

export async function getWishlistIds(userId: string | null | undefined) {
  if (!userId) return new Set<string>();
  const rows = await prisma.wishlistItem.findMany({ where: { userId }, select: { productId: true } });
  return new Set(rows.map((r) => r.productId));
}

export async function getCategories() {
  return prisma.category.findMany({ orderBy: { position: "asc" } });
}

export async function getCardsByIds(ids: string[]) {
  if (ids.length === 0) return [];
  return loadCards({ id: { in: ids } });
}
