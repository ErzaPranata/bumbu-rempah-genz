# Toko Rempah

Katalog produk rempah-rempah dengan checkout lewat WhatsApp. Pembeli tidak perlu login. Dibuat dengan Next.js, TypeScript, dan Tailwind CSS.

> Status: scaffold awal. Kode ditulis tanpa pernah di-install atau di-build, jadi jalankan langkah di bagian "Menjalankan" dan perbaiki error yang muncul. Data produk, harga, dan deskripsi di `data/` hanyalah contoh.

## Menjalankan

Butuh Node.js 20.9 atau lebih baru dan pnpm.

```bash
pnpm install
cp .env.example .env.local   # lalu isi nomor WhatsApp dan nama toko
pnpm dev                     # http://localhost:3000
```

Perintah lain: `pnpm typecheck`, `pnpm lint`, `pnpm validate`, `pnpm build`.

## Mengelola produk

Semua data ada di dua file. Ubah, commit, push, dan situs ter-deploy ulang.

### Kategori: `data/categories.json`

```json
{ "slug": "rempah-bubuk", "name": "Rempah Bubuk", "description": "...", "pigment": "#D99A00" }
```

Urutan di file adalah urutan tampil. `pigment` adalah warna rempah (format `#RRGGBB`) untuk lingkaran di beranda.

### Produk: `data/products.json`

```json
{
  "slug": "kunyit-bubuk",
  "name": "Kunyit Bubuk",
  "description": "...",
  "categories": ["rempah-bubuk", "wedang-dan-jamu"],
  "pigment": "#E0A100",
  "images": ["/images/products/kunyit-bubuk/1.webp"],
  "featured": true,
  "available": true,
  "variants": [
    { "id": "kunyit-bubuk-100g", "label": "100 g", "price": 12000 },
    { "id": "kunyit-bubuk-250g", "label": "250 g", "price": 26000 }
  ]
}
```

- `categories`: slug dari `categories.json`. Boleh lebih dari satu.
- `variants[].id`: unik di seluruh katalog dan **jangan diubah** setelah toko live, karena keranjang pembeli menyimpannya. Jangan pakai ulang ID untuk barang lain.
- `variants[].available: false` menandai satu ukuran habis. `available: false` di level produk menandai seluruh produk habis.
- `images`: boleh kosong. Selama kosong, tampil lingkaran pigmen. Simpan foto di `public/images/products/<slug>/`. Saran: WebP, sisi terpanjang 1200 px, di bawah 200 KB.
- `featured: true` memunculkan produk di beranda.

Periksa sebelum commit:

```bash
pnpm validate
```

Jika data salah, `pnpm build` juga gagal dengan pesan yang menunjuk produk dan field yang bermasalah, sehingga deploy tidak akan menimpa situs yang sedang jalan.

## Deploy (Vercel)

1. Push repo ke GitHub, lalu impor di Vercel.
2. Isi Environment Variables **sebelum** deploy pertama:
   - `NEXT_PUBLIC_WHATSAPP_NUMBER`: format internasional tanpa `+` dan tanpa `0` di depan (contoh `6281234567890`)
   - `NEXT_PUBLIC_STORE_NAME`
   - `NEXT_PUBLIC_SITE_URL`: alamat situs final
3. Nilai `NEXT_PUBLIC_*` ditanam saat build. Mengubahnya perlu deploy ulang.

## Struktur

```
data/                    categories.json, products.json (sumber data)
src/lib/schema.ts        aturan validasi Zod
src/lib/catalog.ts       memuat dan memeriksa data (server saja)
src/lib/whatsapp.ts      format pesan dan tautan wa.me
src/store/cart.ts        keranjang (localStorage: hanya variantId dan qty)
src/components/          komponen UI
src/app/                 halaman: /, /produk, /produk/[slug], /kategori/[slug], /keranjang
docs/PROMPT-CLAUDE-CODE.md   prompt untuk melanjutkan proyek di Claude Code
CLAUDE.md                konteks dan aturan proyek untuk Claude Code
```
