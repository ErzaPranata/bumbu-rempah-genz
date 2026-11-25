// Jalankan: pnpm validate (juga dijalankan otomatis oleh pnpm build)
// Memeriksa data/*.json memakai aturan yang sama dengan situs, ditambah
// pengecekan file gambar yang dirujuk. Kesalahan dicetak sebagai daftar
// pendek tanpa stack trace, dan keluar dengan kode 1 supaya deploy berhenti.
import { existsSync } from "node:fs";
import path from "node:path";

function fail(lines: string[]): never {
  console.error(`\nData toko tidak valid:\n\n${lines.join("\n")}\n`);
  console.error("Perbaiki data/categories.json atau data/products.json, lalu jalankan: pnpm validate\n");
  process.exit(1);
}

async function main() {
  // Dimuat di dalam try: catalog.ts melempar error saat diimpor bila data salah
  // (JSON rusak, field salah, ID varian dobel, kategori tidak ada).
  let catalog: typeof import("../src/lib/catalog").catalog;
  try {
    ({ catalog } = await import("../src/lib/catalog"));
  } catch (error) {
    fail([error instanceof Error ? error.message : String(error)]);
  }

  const problems: string[] = [];
  for (const product of catalog.products) {
    for (const image of product.images) {
      const file = path.join(process.cwd(), "public", image);
      if (!existsSync(file)) {
        problems.push(
          `- Produk "${product.slug}": file gambar tidak ada: public${image}. Simpan fotonya di sana atau hapus dari "images".`,
        );
      }
    }
  }
  if (problems.length > 0) fail(problems);

  const variantCount = catalog.products.reduce((n, p) => n + p.variants.length, 0);
  console.log(
    `OK: ${catalog.categories.length} kategori, ${catalog.products.length} produk, ${variantCount} varian.`,
  );
}

void main();
