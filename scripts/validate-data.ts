// Jalankan: pnpm validate
// Memeriksa data/*.json memakai aturan yang sama dengan build, ditambah
// pengecekan file gambar yang dirujuk. Cocok dijalankan sebelum commit.
import { existsSync } from "node:fs";
import path from "node:path";
import { catalog } from "../src/lib/catalog";

const problems: string[] = [];

for (const product of catalog.products) {
  for (const image of product.images) {
    const file = path.join(process.cwd(), "public", image);
    if (!existsSync(file)) {
      problems.push(`Produk "${product.slug}": file gambar tidak ada: public${image}`);
    }
  }
}

const variantCount = catalog.products.reduce((n, p) => n + p.variants.length, 0);

if (problems.length > 0) {
  console.error(`Ditemukan ${problems.length} masalah:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}

console.log(
  `OK: ${catalog.categories.length} kategori, ${catalog.products.length} produk, ${variantCount} varian.`,
);
