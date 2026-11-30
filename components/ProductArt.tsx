/* eslint-disable @next/next/no-img-element */

type Kind = "tee" | "coat" | "pants" | "dress" | "hood" | "accessory";

const PATHS: Record<Kind, string> = {
  tee: "M30 22 L42 15 Q50 25 58 15 L70 22 L90 40 L79 53 L70 46 L70 104 L30 104 L30 46 L21 53 L10 40 Z",
  coat: "M32 16 L44 10 L50 20 L56 10 L68 16 L92 42 L82 58 L72 50 L72 112 L28 112 L28 50 L18 58 L8 42 Z",
  hood: "M34 24 Q50 4 66 24 L90 42 L80 56 L71 49 L71 104 L29 104 L29 49 L20 56 L10 42 Z",
  pants: "M30 12 H70 L75 108 H54 L50 44 L46 108 H25 Z",
  dress: "M38 10 L62 10 L58 40 L80 108 H20 L42 40 Z",
  accessory: "M18 74 Q18 36 50 36 Q82 36 82 74 Z M14 76 H96 Q94 86 58 86 H14 Z",
};

export function kindFor(categorySlug: string, name: string): Kind {
  if (categorySlug === "phu-kien") return "accessory";
  if (categorySlug === "quan") return "pants";
  if (categorySlug === "ao-khoac") return /hoodie/i.test(name) ? "hood" : "coat";
  if (categorySlug === "set-do") return "hood";
  if (/đầm|dress/i.test(name)) return "dress";
  return "tee";
}

function isLight(hex: string) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.replace(/./g, "$&$&") : h, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return (r * 299 + g * 587 + b * 114) / 1000 > 160;
}

/** Ảnh minh họa sản phẩm: dùng ảnh thật nếu có, nếu không vẽ hình dáng trang phục theo màu chính. */
export function ProductArt({
  imageUrl,
  alt,
  hex,
  categorySlug,
  name,
  className = "",
}: {
  imageUrl?: string | null;
  alt: string;
  hex: string;
  categorySlug: string;
  name: string;
  className?: string;
}) {
  if (imageUrl) {
    return <img src={imageUrl} alt={alt} loading="lazy" className={`h-full w-full object-cover ${className}`} />;
  }
  const kind = kindFor(categorySlug, name);
  const stroke = isLight(hex) ? "#cbd5e1" : "transparent";
  return (
    <div
      className={`flex h-full w-full items-center justify-center bg-gradient-to-b from-stone-50 to-stone-200 ${className}`}
      role="img"
      aria-label={alt}
    >
      <svg viewBox="0 0 100 120" className="h-4/5 w-4/5 drop-shadow-md" aria-hidden>
        <path d={PATHS[kind]} fill={hex} stroke={stroke} strokeWidth="1" fillRule="evenodd" />
        {(kind === "coat" || kind === "hood") && (
          <path d="M50 20 V112" stroke={isLight(hex) ? "#94a3b8" : "#ffffff55"} strokeWidth="1" />
        )}
      </svg>
    </div>
  );
}
