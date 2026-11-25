// Jalankan: pnpm og:default
// Membuat public/og-default.png (1200x630), gambar pratinjau link untuk beranda,
// daftar produk, dan kategori. Ulangi setelah mengganti nama toko, deskripsi
// situs, atau warna kategori. Nama toko dibaca dari NEXT_PUBLIC_STORE_NAME
// (diisi di .env.local atau di shell).
import { writeFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";

async function main() {
  try {
    process.loadEnvFile(".env.local");
  } catch {
    // tanpa .env.local: pakai nilai bawaan
  }
  // Impor setelah env dimuat, karena site.ts membaca env saat modul dievaluasi.
  const { site } = await import("../src/lib/site");
  const { catalog } = await import("../src/lib/catalog");
  const { DefaultOg, OG_SIZE } = await import("../src/lib/og");

  const image = new ImageResponse(
    (
      <DefaultOg
        storeName={site.name}
        tagline="Rempah dapur, dipesan lewat WhatsApp"
        pigments={catalog.categories.map((c) => c.pigment)}
      />
    ),
    OG_SIZE,
  );
  const file = path.join(process.cwd(), "public", "og-default.png");
  const bytes = Buffer.from(await image.arrayBuffer());
  writeFileSync(file, bytes);
  console.log(`OK: ${file} (${Math.round(bytes.length / 1024)} KB, nama toko "${site.name}")`);
}

void main();
