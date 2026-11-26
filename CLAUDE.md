# Toko Rempah

Katalog produk rempah-rempah dengan checkout lewat WhatsApp. Pembeli tidak login. Tidak ada backend, database, atau CMS. Satu pemilik toko mengelola produk dengan mengedit `data/*.json`, lalu push untuk deploy.

## Perintah

- `pnpm dev`: server development
- `pnpm typecheck`: `tsc --noEmit`
- `pnpm lint`: ESLint
- `pnpm validate`: validasi `data/*.json` dan file gambar yang dirujuk
- `pnpm test`: tes unit (Vitest)
- `pnpm test:e2e`: tes alur checkout (Playwright, 360 px dan desktop; build dan start sendiri di port 3100)
- `pnpm build`: menjalankan `pnpm validate`, lalu build produksi. Gagal jika data JSON salah, file foto yang dirujuk tidak ada, atau salah satu dari `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_STORE_NAME`, `NEXT_PUBLIC_SITE_URL` kosong
- `pnpm og:default`: buat ulang `public/og-default.png` (setelah mengganti nama toko, deskripsi, atau warna kategori)

Jalankan typecheck, lint, validate, test, test:e2e, dan build sebelum menyatakan pekerjaan selesai.

## Keputusan final (tanya pemilik sebelum mengubah)

- Stack: Next.js App Router, TypeScript, Tailwind v4, Zustand (keranjang), React Hook Form + Zod (form), pnpm.
- Data produk: `data/categories.json` dan `data/products.json`, divalidasi Zod saat build (`src/lib/schema.ts`, `src/lib/catalog.ts`). Maksimal sekitar 50 produk.
- Satu produk punya banyak varian ukuran. ID varian unik di seluruh katalog dan stabil, karena keranjang pembeli menyimpannya.
- Satu produk bisa masuk banyak kategori (`categories` berisi slug).
- Keranjang di localStorage hanya menyimpan `{ variantId, qty }`. Harga, nama, dan stok selalu dibaca dari katalog terbaru.
- Data pembeli (nama dan alamat) hanya disimpan di localStorage, kunci terpisah `toko-rempah-pembeli` (`src/lib/customer-storage.ts`), hanya bila pembeli mencentang "Ingat nama dan alamat saya" (tidak aktif secara bawaan), dan baru saat pesanan dikirim. Tidak pernah dikirim ke server. Catatan pesanan tidak disimpan.
- Filter kategori di `/produk` tersimpan di alamat (`?kategori=slug`, lewat `history.replaceState`). Halaman tetap statis: `CatalogBrowser` dibungkus `<Suspense>` dengan fallback `CatalogView`. Canonical tetap `/produk`.
- Halaman detail punya "Pesan sekarang" (tautan ke `/keranjang`, item ditambahkan di `onClick`) dan "Tambah ke keranjang".
- Varian boleh punya `grams` (harga per 100 g dan label hemat, `src/lib/product-utils.ts`). Produk boleh punya `profile` (pedas, hangat, harum, manis, pahit; 0 sampai 5). Keduanya opsional.
- Pesan WhatsApp memuat `Kode pesanan: YYMMDD-XXXX` (`createOrderCode` di `src/lib/whatsapp.ts`), satu kode per kunjungan halaman keranjang, ditampilkan juga ke pembeli setelah kirim.
- Checkout: tautan `https://wa.me/<nomor>?text=...` dengan pesan terformat. Tombol kirim berupa tautan biasa, bukan `window.open` di handler async.
- Tidak ada pembayaran online, login, atau database.

## Aturan kode

- Komponen client tidak boleh mengimpor `src/lib/catalog.ts` (menarik JSON dan Zod ke bundle browser). Pakai `import type` dari `src/lib/types.ts` atau fungsi murni dari `src/lib/product-utils.ts`. Server component mengirim data lewat props.
- Variabel `NEXT_PUBLIC_*` harus ditulis utuh (`process.env.NEXT_PUBLIC_X`) agar tertanam saat build.
- `params` di halaman Next.js adalah `Promise`; selalu `await`.
- Metadata halaman selalu lewat `pageMetadata()` di `src/lib/seo.ts`. `openGraph` di halaman menggantikan seluruh `openGraph` layout, jadi jangan menulisnya langsung.
- `next/image`: pakai `preload`, bukan `priority` (deprecated di Next 16).
- Penulisan keranjang ke localStorage ditahan sampai `hydrateCart()` (`src/store/cart.ts`, dipanggil `CartHydrator`) selesai, supaya keranjang lama tidak tertimpa. Jangan menulis kunci `toko-rempah-cart` dari tempat lain.
- Identifier dan komentar teknis boleh Inggris atau Indonesia, tetapi konsisten per file.

## Copy dan desain

- Semua teks untuk pembeli dalam bahasa Indonesia sederhana, huruf kapital kalimat biasa. Tombol menyebut aksinya ("Tambah ke keranjang", "Kirim pesanan lewat WhatsApp"). Error menjelaskan masalah dan cara memperbaikinya.
- Arah visual: lingkaran pigmen rempah (`PigmentDisc`) sebagai elemen khas, palet pandan/kunyit/cabai di atas latar hijau-abu (`@theme` di `globals.css`), Bricolage Grotesque untuk judul dan Figtree untuk isi. Jangan ganti ke krem + terakota + serif. Jangan tambah animasi otomatis selain `tabur` di beranda.
- Kualitas minimum: kontras WCAG AA, fokus keyboard terlihat, target sentuh minimal 44 px, `prefers-reduced-motion` dihormati, layout nyaman di lebar 360 px.
