/** Chỉ cho phép chuyển hướng nội bộ để tránh open redirect. */
export function safeNext(value: FormDataEntryValue | string | null | undefined, fallback = "/") {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  return value;
}
