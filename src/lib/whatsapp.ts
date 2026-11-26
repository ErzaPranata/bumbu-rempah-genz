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

// Tanpa huruf/angka yang mirip (0/O, 1/I/L) supaya mudah dibaca dan diketik ulang di chat.
const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

/**
 * Kode pesanan pendek, contoh "261126-K7QA": tanggal (YYMMDD, waktu HP pembeli)
 * + 4 karakter acak (31^4, sekitar 920 ribu kombinasi per hari). Bukan nomor urut:
 * tanpa server, dua HP tidak bisa sepakat soal urutan.
 */
export function createOrderCode(
  now: Date = new Date(),
  random: Uint8Array = crypto.getRandomValues(new Uint8Array(4)),
): string {
  const two = (n: number) => String(n).padStart(2, "0");
  const date = `${two(now.getFullYear() % 100)}${two(now.getMonth() + 1)}${two(now.getDate())}`;
  const suffix = Array.from(random, (b) => CODE_CHARS[b % CODE_CHARS.length]).join("");
  return `${date}-${suffix}`;
}

export function buildOrderMessage(args: {
  storeName: string;
  orderCode: string;
  lines: OrderLine[];
  customer: Customer;
}): string {
  const { storeName, orderCode, lines, customer } = args;
  const items = lines.map(
    (l, i) =>
      `${i + 1}. ${l.productName} (${l.variantLabel}) x${l.qty} = ${rupiah(l.unitPrice * l.qty)}`,
  );
  const parts = [
    `Halo ${storeName}, saya mau pesan:`,
    `Kode pesanan: ${orderCode}`,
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
