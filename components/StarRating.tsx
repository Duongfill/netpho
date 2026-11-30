export function StarRating({ value, count, small = false }: { value: number; count?: number; small?: boolean }) {
  const filled = Math.round(value);
  return (
    <span className="inline-flex items-center gap-1" aria-label={`${value.toFixed(1)} trên 5 sao`}>
      <span className={`${small ? "text-xs" : "text-sm"} leading-none tracking-tighter text-amber-500`} aria-hidden>
        {"★".repeat(filled)}
        <span className="text-gray-300">{"★".repeat(5 - filled)}</span>
      </span>
      {count !== undefined && <span className={`${small ? "text-[11px]" : "text-xs"} text-subtext`}>({count})</span>}
    </span>
  );
}
