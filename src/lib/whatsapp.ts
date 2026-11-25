import { rupiah } from "./format";

export type OrderLine = {
  productName: string;
  variantLabel: string;
  qty: number;
  unitPrice: number;
};

export type Customer = {
  name: string;
  address: string;
  notes?: string;
};

/**
 * Batas lunak panjang pesan sebelum UI menawarkan "salin pesan".
 * Angka ini PERKIRAAN, bukan batas resmi WhatsApp. Uji dengan pesanan besar
 * di HP asli (Android dan iOS) lalu sesuaikan.
 */
export const SOFT_MESSAGE_LIMIT = 1500;

export function orderTotal(lines: OrderLine[]): number {
  return lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0);
}

export function buildOrderMessage(args: {
  storeName: string;
  lines: OrderLine[];
  customer: Customer;
}): string {
  const { storeName, lines, customer } = args;
  const items = lines.map(
    (l, i) =>
      `${i + 1}. ${l.productName} (${l.variantLabel}) x${l.qty} = ${rupiah(l.unitPrice * l.qty)}`,
  );
  const parts = [
    `Halo ${storeName}, saya mau pesan:`,
    "",
    ...items,
    "",
    `Total: ${rupiah(orderTotal(lines))}`,
    "",
    `Nama: ${customer.name}`,
    `Alamat: ${customer.address}`,
  ];
  if (customer.notes) parts.push(`Catatan: ${customer.notes}`);
  return parts.join("\n");
}

/** Tautan chat WhatsApp. Tanpa `message`, hanya membuka chat kosong. */
export function chatUrl(number: string, message?: string): string {
  const base = `https://wa.me/${number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
