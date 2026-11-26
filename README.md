# Toko Rempah

Katalog produk rempah-rempah dengan checkout lewat WhatsApp. Pembeli tidak perlu login. Dibuat dengan Next.js, TypeScript, dan Tailwind CSS. Tidak ada backend, database, atau pembayaran online: pesanan dikirim sebagai pesan WhatsApp terformat.

Data produk, harga, dan deskripsi di `data/` adalah contoh. Ganti dengan produk Anda.

## Menjalankan di komputer

Butuh Node.js 20.9 atau lebih baru dan pnpm.

PowerShell (Windows):

```powershell
pnpm install
Copy-Item .env.example .env.local   # lalu isi nomor WhatsApp, nama toko, dan alamat situs
pnpm dev                            # http://localhost:3000
```

Terminal Mac atau Linux: sama, tetapi `cp .env.example .env.local`.

| Perintah | Fungsi |
|----------|--------|
| `pnpm dev` | server development |
| `pnpm validate` | periksa `data/*.json` dan file foto yang dirujuk |
| `pnpm typecheck`, `pnpm lint` | periksa kode |
| `pnpm test` | tes unit (Vitest) |
| `pnpm test:e2e` | tes alur checkout di layar HP 360 px dan desktop (Playwright). Pertama kali: `pnpm exec playwright install chromium` |
| `pnpm build` | build produksi. Menjalankan `validate` lebih dulu |
| `pnpm og:default` | buat ulang `public/og-default.png` (lihat "Pratinjau link") |

## Yang dilihat pembeli

- **Pesan sekarang:** di halaman produk, satu ketukan menambahkan ukuran dan jumlah pilihan ke keranjang lalu membuka keranjang. "Tambah ke keranjang" tetap ada untuk belanja beberapa produk.
- **Filter kategori di alamat:** memilih kategori di `/produk` mengubah alamat menjadi `/produk?kategori=rempah-utuh` (slug dari `categories.json`). Alamat itu bisa dibagikan, dan tombol Kembali dari halaman produk mengembalikan filternya.
- **Harga per 100 g dan hemat:** pilihan ukuran menampilkan "Rp 9.000 per 100 g" dan "Hemat 25%" dibanding ukuran yang paling mahal per gram. Muncul bila varian diisi `grams` (lihat di bawah).
- **Profil rasa:** skala pedas, hangat, harum, manis, dan pahit (0 sampai 5) di halaman produk, digambar sebagai butir warna rempahnya. Muncul bila produk diisi `profile`.
- **Kode pesanan:** setiap pesan WhatsApp memuat baris `Kode pesanan: 261126-K7QA` (tanggal + 4 huruf acak), dan pembeli melihat kode yang sama di layar setelah menekan kirim. Pakai kode ini untuk merujuk pesanan di chat. Kode dibuat di HP pembeli, jadi bukan nomor urut; satu kunjungan halaman keranjang memakai satu kode.
- **Ingat nama dan alamat:** kotak centang di form keranjang, tidak aktif secara bawaan. Bila dicentang, nama dan alamat disimpan di browser pembeli saat pesanan dikirim dan terisi sendiri di pesanan berikutnya. Data hanya ada di perangkat pembeli (localStorage), tidak dikirim ke server dan tidak bisa Anda lihat. Melepas centang menghapusnya. Catatan pesanan tidak disimpan.

## Mengelola produk

Semua data ada di dua file. Ubah, jalankan `pnpm validate`, commit, push, dan situs ter-deploy ulang. Jika data salah, build gagal dan situs yang sedang tayang tidak tertimpa.

### Menambah kategori: `data/categories.json`

Tambahkan satu objek di dalam daftar:

```json
{ "slug": "rempah-bubuk", "name": "Rempah Bubuk", "description": "...", "pigment": "#D99A00" }
```

- `slug`: huruf kecil, angka, dan tanda hubung. Dipakai di alamat (`/kategori/rempah-bubuk`) dan oleh produk.
- `pigment`: warna rempah (`#RRGGBB`) untuk lingkaran di beranda.
- Urutan di file adalah urutan tampil.

### Menambah produk: `data/products.json`

Tambahkan satu objek di dalam daftar:

```json
{
  "slug": "kunyit-bubuk",
  "name": "Kunyit Bubuk",
  "description": "Kunyit bubuk berwarna kuning pekat dengan aroma hangat.",
  "categories": ["rempah-bubuk", "wedang-dan-jamu"],
  "pigment": "#E0A100",
  "images": ["/images/products/kunyit-bubuk/1.webp"],
  "featured": true,
  "available": true,
  "profile": { "hangat": 2, "harum": 2, "pahit": 2 },
  "variants": [
    { "id": "kunyit-bubuk-100g", "label": "100 g", "price": 12000, "grams": 100 },
    { "id": "kunyit-bubuk-250g", "label": "250 g", "price": 26000, "grams": 250 }
  ]
}
```

- `slug`: unik, dipakai di alamat produk (`/produk/kunyit-bubuk`).
- `categories`: slug dari `categories.json`. Boleh lebih dari satu, minimal satu.
- `pigment`: opsional. Kosong berarti memakai warna kategori pertama.
- `featured: true` memunculkan produk di beranda.
- `available: false` menandai seluruh produk habis.
- `profile`: opsional. Nilai 0 sampai 5 untuk `pedas`, `hangat`, `harum`, `manis`, `pahit`. Isi hanya yang relevan; yang tidak diisi tidak tampil. Nama lain (mis. `pedes`) ditolak `pnpm validate`.
- Satu produk boleh sampai puluhan varian, tetapi cukup 2 sampai 5 ukuran agar kartu produk tetap rapi. Total katalog sekitar 50 produk.

### Menambah varian (ukuran kemasan)

Tambahkan objek di `variants` milik produk itu:

```json
{ "id": "kunyit-bubuk-500g", "label": "500 g", "price": 48000, "grams": 500 }
```

- `id`: **unik di seluruh katalog dan jangan diubah** setelah toko tayang, karena keranjang di HP pembeli menyimpannya. Jangan pakai ulang ID untuk barang lain. Pola yang aman: `<slug-produk>-<ukuran>`.
- `label`: tampil ke pembeli. Tidak boleh sama dengan label varian lain di produk yang sama.
- `price`: rupiah, bilangan bulat, tanpa titik (`12000`, bukan `12.000` atau `12000.5`).
- `grams`: opsional, berat isi dalam gram (1 kg = `1000`). Dipakai untuk "per 100 g" dan label hemat. Isi di semua ukuran satu produk supaya perbandingannya benar.
- Satu ukuran habis: tambahkan `"available": false`. Ukuran itu tampil "Habis" dan tidak bisa dipilih. Jika semua ukuran habis, produk tampil "Stok habis".
- Menghapus varian atau mengubah harga aman: pembeli yang sudah memasukkannya ke keranjang melihat harga terbaru atau pemberitahuan "tidak bisa dipesan lagi". Harga tidak pernah tersimpan di HP pembeli.

### Menambah foto produk

1. Siapkan foto: format **WebP**, sisi terpanjang **1200 px**, ukuran file **di bawah 200 KB**. Alat gratis: squoosh.app (ubah ukuran dan format sekaligus).
2. Foto ditampilkan sebagai kotak persegi (bagian pinggir dipotong), jadi taruh produk di tengah.
3. Simpan di `public/images/products/<slug>/1.webp` (foto kedua `2.webp`, dan seterusnya). Nama folder sama dengan `slug` produk.
4. Daftarkan di produk:

   ```json
   "images": ["/images/products/kunyit-bubuk/1.webp", "/images/products/kunyit-bubuk/2.webp"]
   ```

5. `pnpm validate` memeriksa bahwa setiap file yang didaftarkan benar-benar ada. Foto pertama jadi foto utama.

Tanpa foto, kartu menampilkan lingkaran pigmen.

## Pratinjau link (WhatsApp, Facebook, X)

- Beranda, daftar produk, dan kategori memakai `public/og-default.png`. Gambar ini berisi nama toko dan warna kategori, dan dibuat oleh `pnpm og:default`. **Jalankan ulang perintah itu setelah mengganti nama toko, deskripsi situs, atau warna kategori**, lalu commit hasilnya.
- Setiap produk punya kartu sendiri (lingkaran pigmen, nama, harga awal) yang dibuat otomatis saat build. Foto produk tidak dipakai di kartu ini.
- WhatsApp menyimpan pratinjau yang sudah pernah dilihatnya. Setelah mengubah nama atau gambar, pratinjau lama bisa tetap muncul beberapa saat.

## Deploy ke Vercel

1. Push repo ke GitHub, lalu di vercel.com pilih **Add New > Project** dan impor repo ini. Vercel mengenali Next.js dan pnpm sendiri. Biarkan pengaturan build apa adanya.
2. Sebelum menekan **Deploy**, buka **Environment Variables** dan isi ketiganya. Semuanya wajib: build **gagal dengan pesan yang menyebut variabel yang kosong** bila salah satu tidak diisi.

   | Variabel | Isi | Contoh |
   |----------|-----|--------|
   | `NEXT_PUBLIC_WHATSAPP_NUMBER` | nomor WhatsApp toko, format internasional, tanpa `+` dan tanpa `0` di depan | `6281234567890` |
   | `NEXT_PUBLIC_STORE_NAME` | nama toko (header, judul halaman, awal pesan WhatsApp) | `Toko Rempah Bu Sari` |
   | `NEXT_PUBLIC_SITE_URL` | alamat situs final, diawali `https://`, tanpa garis miring di akhir | `https://tokorempah.vercel.app` |

3. Tekan **Deploy**. Setelah selesai, buka alamat situs.
4. Nilai `NEXT_PUBLIC_*` ditanam saat build. Mengubahnya di Vercel perlu **Redeploy**. Jika alamat situs berubah (misalnya memakai domain sendiri), ubah `NEXT_PUBLIC_SITE_URL`, deploy ulang, lalu jalankan `pnpm og:default` hanya bila nama toko ikut berubah.
5. Pembaruan berikutnya: ubah `data/*.json` atau foto, commit, push. Vercel membangun ulang otomatis. Jika `pnpm validate` gagal di Vercel, deploy ditolak dan situs lama tetap tayang. Baca pesan di log build untuk tahu produk dan field mana yang salah.

### Periksa setelah deploy pertama

- Buka situs di HP. Tambah produk, isi keranjang, isi nama dan alamat, lalu ketuk **Kirim pesanan lewat WhatsApp**. Pastikan chat terbuka dengan pesan yang lengkap.
- Kirim alamat situs (beranda dan satu halaman produk) ke diri sendiri lewat WhatsApp dan lihat apakah pratinjau gambar dan judulnya muncul.
- Buka `/sitemap.xml` dan `/robots.txt` di alamat situs. Alamat di dalamnya harus memakai domain final, bukan `localhost`.

### Pesanan yang panjang

Tautan WhatsApp membawa seluruh pesan di alamatnya, dan alamat yang terlalu panjang bisa terpotong di sebagian HP. Karena itu, bila pesan lebih dari `SOFT_MESSAGE_LIMIT` karakter (di `src/lib/whatsapp.ts`, sekarang 1500), pembeli diminta menyalin pesan lalu menempelkannya di chat. Angka 1500 adalah **perkiraan** yang belum diuji di HP asli. Ujilah dengan pesanan besar di Android dan iOS, lalu sesuaikan.

## Struktur

```
data/                    categories.json, products.json (sumber data)
public/images/products/  foto produk: <slug>/1.webp, 2.webp, ...
public/og-default.png    gambar pratinjau link bawaan (dibuat `pnpm og:default`)
scripts/                 validate-data.ts (dipakai build), make-og-default.tsx
src/lib/schema.ts        aturan validasi Zod
src/lib/catalog.ts       memuat dan memeriksa data (server saja)
src/lib/seo.ts           metadata halaman (judul, canonical, Open Graph)
src/lib/catalog-filter.ts      filter kategori di alamat (?kategori=slug)
src/lib/customer-storage.ts    nama dan alamat pembeli (opt-in, localStorage)
src/lib/whatsapp.ts      format pesan dan tautan wa.me
src/store/cart.ts        keranjang (localStorage: hanya variantId dan qty)
src/components/          komponen UI
src/app/                 halaman: /, /produk, /produk/[slug], /kategori/[slug], /keranjang
e2e/                     tes Playwright (alur checkout)
docs/PROMPT-CLAUDE-CODE.md   prompt untuk melanjutkan proyek di Claude Code
CLAUDE.md                konteks dan aturan proyek untuk Claude Code
```

## Catatan teknis

- `pnpm-workspace.yaml` menolak skrip postinstall esbuild (`allowBuilds: esbuild: false`). pnpm 12 menghentikan `pnpm install` (kode keluar 1, `ERR_PNPM_IGNORED_BUILDS`) bila keputusan ini tidak tercatat, dan itu juga menggagalkan install di Vercel. esbuild tetap jalan tanpa skripnya.
- `next/font/google` mengunduh font saat build, jadi build lokal butuh internet.
- Komponen di browser tidak boleh mengimpor `src/lib/catalog.ts` (aturan ESLint menolaknya), karena itu menarik seluruh JSON dan Zod ke browser.
