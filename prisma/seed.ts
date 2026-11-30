/**
 * Seed dữ liệu mẫu cho Nét Phố.
 *  - 11 sản phẩm lấy từ prototype index.html (prisma/data/prototype-products.json)
 *  - 9 sản phẩm nam / unisex mẫu (đổi hoặc xóa trong trang admin)
 *  - Danh mục, mã giảm giá, tài khoản admin + khách mẫu, vài đánh giá
 *
 * Tài khoản admin lấy từ biến môi trường ADMIN_EMAIL / ADMIN_PASSWORD (xem .env.example).
 * Mật khẩu mặc định bên dưới CHỈ dùng cho máy dev, hãy đổi trước khi chạy thật.
 */
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PrismaClient, type Gender } from "../generated/prisma/client";

const DEV_DEFAULT_PASSWORD = "NetPho@2026";

const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({
    url: process.env.DATABASE_URL ?? "file:./prisma/dev.db",
  }),
});

type ProtoProduct = {
  id: string;
  sku: string;
  name: string;
  storeCategory: string;
  fitTag: string;
  price: number;
  oldPrice: number;
  soldText: string;
  garmentColor: string;
  colors: { name: string; hex: string }[];
  stock: Record<string, number>;
  fabricTitle: string;
  fabricDetail: string;
  description: string;
};

const CATEGORIES = [
  { slug: "ao-khoac", name: "Áo khoác", position: 1 },
  { slug: "ao-dam", name: "Áo & Đầm", position: 2 },
  { slug: "quan", name: "Quần & Short", position: 3 },
  { slug: "set-do", name: "Set đồ", position: 4 },
  { slug: "phu-kien", name: "Phụ kiện", position: 5 },
];

const PROTO_CATEGORY: Record<string, string> = {
  outerwear: "ao-khoac",
  "top-dress": "ao-dam",
  "set-shorts": "set-do",
  "hidden-acc": "phu-kien",
};

// Ghi đè danh mục/giới tính cho các sản phẩm prototype không khớp quy tắc chung.
const PROTO_OVERRIDE: Record<string, { category?: string; gender?: Gender }> = {
  "short-fur": { category: "quan", gender: "NU" },
  "set-richclub": { gender: "UNISEX" },
  "acc-beret": { gender: "UNISEX" },
  "acc-tote": { gender: "UNISEX" },
};

type SampleProduct = {
  slug: string;
  sku: string;
  name: string;
  category: string;
  gender: Gender;
  price: number;
  comparePrice?: number;
  badge?: string;
  sold: number;
  material: string;
  description: string;
  sizes: string[];
  colors: { name: string; hex: string }[];
};

const SIZES_APPAREL = ["M", "L", "XL", "XXL"];

const MEN_PRODUCTS: SampleProduct[] = [
  {
    slug: "ao-thun-cotton-basic-nam",
    sku: "NP-M01",
    name: "Áo Thun Cotton Basic Nam Form Rộng",
    category: "ao-dam",
    gender: "NAM",
    price: 189000,
    comparePrice: 249000,
    badge: "BASIC",
    sold: 3200,
    material: "Cotton 100% 250gsm, co giãn nhẹ, không xù lông",
    description:
      "Áo thun cổ tròn form rộng, chất cotton dày dặn đứng form. Dễ phối với quần jean, kaki hoặc short, mặc đi học đi làm đều gọn gàng.",
    sizes: SIZES_APPAREL,
    colors: [
      { name: "Đen", hex: "#18181B" },
      { name: "Trắng", hex: "#F5F5F4" },
      { name: "Xám Tro", hex: "#9CA3AF" },
    ],
  },
  {
    slug: "so-mi-oxford-nam",
    sku: "NP-M02",
    name: "Áo Sơ Mi Oxford Nam Dài Tay",
    category: "ao-dam",
    gender: "NAM",
    price: 349000,
    comparePrice: 429000,
    badge: "CÔNG SỞ",
    sold: 1850,
    material: "Vải Oxford cotton pha, ít nhăn, thấm hút tốt",
    description:
      "Sơ mi Oxford dài tay form regular, cổ bẻ cứng cáp. Có thể bỏ ngoài hoặc sơ vin tùy dịp.",
    sizes: SIZES_APPAREL,
    colors: [
      { name: "Xanh Nhạt", hex: "#BFDBFE" },
      { name: "Trắng", hex: "#FAFAF9" },
    ],
  },
  {
    slug: "polo-pique-nam",
    sku: "NP-M03",
    name: "Áo Polo Cá Sấu Pique Nam",
    category: "ao-dam",
    gender: "NAM",
    price: 259000,
    comparePrice: 329000,
    sold: 2410,
    material: "Cotton pique thoáng khí, cổ dệt bo",
    description:
      "Polo pique cổ bo, tay lỡ, đường may chắc chắn. Lịch sự mà vẫn thoải mái cho cả ngày dài.",
    sizes: SIZES_APPAREL,
    colors: [
      { name: "Navy", hex: "#1E3A8A" },
      { name: "Trắng Kem", hex: "#F5F0E6" },
      { name: "Xanh Rêu", hex: "#4D5B3A" },
    ],
  },
  {
    slug: "hoodie-ni-bong-nam",
    sku: "NP-M04",
    name: "Áo Hoodie Nỉ Bông Nam Basic",
    category: "ao-khoac",
    gender: "NAM",
    price: 399000,
    comparePrice: 499000,
    badge: "THU ĐÔNG",
    sold: 4760,
    material: "Nỉ bông 2 lớp 380gsm, mũ 2 lớp",
    description:
      "Hoodie nỉ bông dày ấm, form rộng thoải mái, túi kangaroo tiện dụng. Màu trơn dễ phối đồ.",
    sizes: SIZES_APPAREL,
    colors: [
      { name: "Xám Melange", hex: "#9CA3AF" },
      { name: "Đen", hex: "#18181B" },
      { name: "Be", hex: "#D6C7B2" },
    ],
  },
  {
    slug: "bomber-du-nam",
    sku: "NP-M05",
    name: "Áo Khoác Bomber Dù Nam 2 Lớp",
    category: "ao-khoac",
    gender: "NAM",
    price: 549000,
    comparePrice: 690000,
    sold: 980,
    material: "Dù chống nước nhẹ, lót lưới thoáng",
    description:
      "Bomber dù cổ bo, khóa kéo kim loại, 2 túi hông. Chắn gió tốt, phù hợp đi xe máy mùa se lạnh.",
    sizes: SIZES_APPAREL,
    colors: [
      { name: "Đen", hex: "#111827" },
      { name: "Xanh Rêu", hex: "#3F4A34" },
    ],
  },
  {
    slug: "quan-jean-ong-suong-nam",
    sku: "NP-M06",
    name: "Quần Jean Ống Suông Nam",
    category: "quan",
    gender: "NAM",
    price: 429000,
    comparePrice: 529000,
    badge: "ỐNG SUÔNG",
    sold: 2980,
    material: "Denim cotton 12oz, wash nhẹ",
    description:
      "Quần jean ống suông, cạp vừa, che khuyết điểm đôi chân. Màu wash đều, bền màu sau nhiều lần giặt.",
    sizes: ["29", "30", "31", "32"],
    colors: [
      { name: "Xanh Đậm", hex: "#1E3A5F" },
      { name: "Xanh Nhạt", hex: "#7FA3C7" },
    ],
  },
  {
    slug: "quan-kaki-slimfit-nam",
    sku: "NP-M07",
    name: "Quần Kaki Slimfit Nam",
    category: "quan",
    gender: "NAM",
    price: 359000,
    comparePrice: 450000,
    sold: 2110,
    material: "Kaki cotton co giãn 4 chiều",
    description:
      "Quần kaki slimfit gọn gàng, co giãn thoải mái khi di chuyển. Mặc đi làm hoặc đi chơi đều hợp.",
    sizes: ["29", "30", "31", "32"],
    colors: [
      { name: "Be", hex: "#CDBFA3" },
      { name: "Đen", hex: "#18181B" },
      { name: "Nâu Đất", hex: "#6B4F3A" },
    ],
  },
  {
    slug: "short-kaki-nam",
    sku: "NP-M08",
    name: "Quần Short Kaki Nam Lưng Thun",
    category: "quan",
    gender: "NAM",
    price: 229000,
    comparePrice: 289000,
    sold: 1760,
    material: "Kaki mềm, lưng thun dây rút",
    description:
      "Short kaki dài qua gối, lưng thun dây rút tiện lợi, 2 túi hông và 1 túi sau có nút.",
    sizes: SIZES_APPAREL,
    colors: [
      { name: "Be", hex: "#CDBFA3" },
      { name: "Xanh Rêu", hex: "#4D5B3A" },
    ],
  },
  {
    slug: "non-luoi-trai-netpho",
    sku: "NP-AC03",
    name: "Nón Lưỡi Trai Thêu Logo Nét Phố",
    category: "phu-kien",
    gender: "UNISEX",
    price: 129000,
    comparePrice: 169000,
    badge: "PHỤ KIỆN",
    sold: 3890,
    material: "Kaki dày, lót cotton, khóa cài điều chỉnh",
    description:
      "Nón lưỡi trai thêu chữ Nét Phố, vành cong nhẹ, khóa cài phía sau điều chỉnh vừa mọi vòng đầu.",
    sizes: ["Free"],
    colors: [
      { name: "Đen", hex: "#18181B" },
      { name: "Be Kem", hex: "#E5D9C3" },
    ],
  },
];

const COUPONS = [
  {
    code: "NETPHO10",
    description: "Giảm 10% cho đơn từ 300.000₫ (tối đa 100.000₫)",
    type: "PERCENT" as const,
    value: 10,
    minOrder: 300000,
    maxDiscount: 100000,
  },
  {
    code: "CHAOBAN30",
    description: "Giảm 30.000₫ cho đơn từ 199.000₫",
    type: "FIXED" as const,
    value: 30000,
    minOrder: 199000,
    maxDiscount: null,
  },
];

const REVIEW_SAMPLES = [
  { rating: 5, comment: "Vải mềm, mặc lên đúng form như hình. Giao nhanh, đóng gói cẩn thận." },
  { rating: 5, comment: "Mình cao 1m62 nặng 50kg mặc size M vừa vặn. Sẽ ủng hộ shop tiếp." },
  { rating: 4, comment: "Chất ổn so với tầm giá, màu hơi đậm hơn ảnh một chút nhưng vẫn đẹp." },
];

function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL ?? "admin@netpho.vn").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD ?? DEV_DEFAULT_PASSWORD;

  // Dọn dữ liệu cũ theo thứ tự khóa ngoại để seed chạy lại được.
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.review.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.user.deleteMany();

  const categoryIds: Record<string, string> = {};
  for (const c of CATEGORIES) {
    const row = await prisma.category.create({ data: c });
    categoryIds[c.slug] = row.id;
  }

  const adminHash = await bcrypt.hash(adminPassword, 10);
  await prisma.user.create({
    data: { email: adminEmail, name: "Quản trị Nét Phố", passwordHash: adminHash, role: "ADMIN" },
  });

  const demoHash = await bcrypt.hash(DEV_DEFAULT_PASSWORD, 10);
  const reviewers = [];
  for (const [i, name] of ["Lan Anh", "Minh Khoa", "Thu Hà"].entries()) {
    reviewers.push(
      await prisma.user.create({
        data: {
          email: `${slugify(name)}@example.com`,
          name,
          passwordHash: demoHash,
          phone: `09000000${i + 1}0`,
        },
      }),
    );
  }

  const proto: ProtoProduct[] = JSON.parse(
    readFileSync(join(process.cwd(), "prisma", "data", "prototype-products.json"), "utf8"),
  );

  const productIds: string[] = [];

  for (const p of proto) {
    const override = PROTO_OVERRIDE[p.id] ?? {};
    const category = override.category ?? PROTO_CATEGORY[p.storeCategory] ?? "ao-dam";
    const gender: Gender = override.gender ?? "NU";
    const sizes = Object.keys(p.stock);
    const row = await prisma.product.create({
      data: {
        slug: p.id,
        sku: p.sku,
        name: p.name,
        description: p.description,
        material: `${p.fabricTitle}. ${p.fabricDetail}`,
        badge: p.fitTag,
        gender,
        price: p.price,
        comparePrice: p.oldPrice,
        accentHex: p.garmentColor,
        soldCount: Number(p.soldText.replace(/\./g, "")) || 0,
        categoryId: categoryIds[category],
        variants: {
          create: p.colors.flatMap((c) =>
            sizes.map((size) => ({
              size,
              colorName: c.name,
              colorHex: c.hex,
              stock: p.stock[size] ?? 0,
            })),
          ),
        },
      },
    });
    productIds.push(row.id);
  }

  for (const p of MEN_PRODUCTS) {
    const row = await prisma.product.create({
      data: {
        slug: p.slug,
        sku: p.sku,
        name: p.name,
        description: p.description,
        material: p.material,
        badge: p.badge,
        gender: p.gender,
        price: p.price,
        comparePrice: p.comparePrice,
        accentHex: p.colors[0].hex,
        soldCount: p.sold,
        categoryId: categoryIds[p.category],
        variants: {
          create: p.colors.flatMap((c, ci) =>
            p.sizes.map((size, si) => ({
              size,
              colorName: c.name,
              colorHex: c.hex,
              stock: 6 + ((ci * 3 + si * 5) % 9),
            })),
          ),
        },
      },
    });
    productIds.push(row.id);
  }

  // Đánh giá mẫu: mỗi khách mẫu đánh giá một vài sản phẩm.
  for (const [i, productId] of productIds.slice(0, 9).entries()) {
    const reviewer = reviewers[i % reviewers.length];
    const sample = REVIEW_SAMPLES[i % REVIEW_SAMPLES.length];
    await prisma.review.create({
      data: { productId, userId: reviewer.id, rating: sample.rating, comment: sample.comment },
    });
  }

  for (const c of COUPONS) {
    await prisma.coupon.create({ data: c });
  }

  const count = await prisma.product.count();
  console.log(`Seed xong: ${count} sản phẩm, ${CATEGORIES.length} danh mục, ${COUPONS.length} mã giảm giá.`);
  console.log(`Admin: ${adminEmail}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
