/** Ubah "0812..." atau "+62 812..." menjadi "62812..." (format yang diminta wa.me). */
export function normalizeWhatsAppNumber(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  return digits;
}

// Setiap NEXT_PUBLIC_* harus ditulis utuh seperti di bawah supaya Next.js
// bisa menanamnya saat build. Jangan diganti dengan akses dinamis.
export const site = {
  name: process.env.NEXT_PUBLIC_STORE_NAME ?? "Bumbu Rempah GenZ",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
    /\/$/,
    "",
  ),
  whatsappNumber: normalizeWhatsAppNumber(
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
  ),
  description:
    "Rempah dapur dalam berbagai ukuran kemasan. Pilih, isi keranjang, lalu pesan lewat WhatsApp.",
};

// Gagalkan build produksi jika salah satu dari tiga variabel wajib kosong, daripada
// meluncurkan toko yang tombol pesannya mati, atau yang sitemap, canonical, dan
// pratinjau link-nya menunjuk ke http://localhost:3000 (nilai bawaan SITE_URL).
if (typeof window === "undefined" && process.env.NODE_ENV === "production") {
  const missing: string[] = [];
  if (!site.whatsappNumber) {
    missing.push("NEXT_PUBLIC_WHATSAPP_NUMBER (contoh: 6281234567890)");
  }
  if (!process.env.NEXT_PUBLIC_STORE_NAME) {
    missing.push("NEXT_PUBLIC_STORE_NAME (contoh: Bumbu Rempah GenZ)");
  }
  if (!process.env.NEXT_PUBLIC_SITE_URL) {
    missing.push("NEXT_PUBLIC_SITE_URL (contoh: https://tokorempah.vercel.app)");
  }
  if (missing.length > 0) {
    throw new Error(
      `Environment Variables belum diisi:\n- ${missing.join("\n- ")}\nIsi di Vercel (Project > Settings > Environment Variables), lalu deploy ulang.`,
    );
  }
}
