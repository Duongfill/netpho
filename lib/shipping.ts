export const FREESHIP_THRESHOLD = 499_000;

export const SHIPPING_ZONES = {
  NOI_THANH: { label: "Nội thành Hà Nội / TP.HCM", fee: 30_000 },
  TINH_KHAC: { label: "Các tỉnh thành khác", fee: 40_000 },
} as const;

export type ShippingZone = keyof typeof SHIPPING_ZONES;

export function isShippingZone(value: string): value is ShippingZone {
  return value in SHIPPING_ZONES;
}

export function calcShippingFee(subtotal: number, zone: ShippingZone) {
  if (subtotal >= FREESHIP_THRESHOLD) return 0;
  return SHIPPING_ZONES[zone].fee;
}
