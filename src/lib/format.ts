const idr = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

/** 12000 -> "Rp 12.000" (spasi biasa, bukan non-breaking space, agar aman di pesan WhatsApp). */
export function rupiah(amount: number): string {
  return idr.format(amount).replace(/ /g, " ");
}
