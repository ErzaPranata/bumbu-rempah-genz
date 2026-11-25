Kamu akan menyelesaikan proyek "toko-rempah" di folder ini: katalog produk rempah-rempah (Next.js App Router, TypeScript, Tailwind v4) dengan checkout lewat link WhatsApp. Baca CLAUDE.md dan README.md dulu.

KONTEKS
- Pembeli tanpa login. Pesanan dikirim sebagai pesan WhatsApp terformat (wa.me). Tidak ada pembayaran online, database, CMS, atau backend.
- Pemilik toko (satu orang) mengelola produk dengan mengedit data/products.json dan data/categories.json, lalu push. Deploy otomatis ke Vercel.
- Maksimal sekitar 50 produk. Satu produk punya beberapa varian ukuran dengan harga berbeda, dan bisa masuk beberapa kategori.
- Scaffold ini ditulis tanpa pernah di-install, di-build, atau dijalankan. Anggap ada error di dalamnya.

CARA KERJA
1. Mulai di plan mode. Baca seluruh repo, lalu tulis rencana singkat: file yang akan disentuh, risiko, dan pertanyaan yang benar-benar menghalangi. Tunggu persetujuan saya.
2. Kerjakan per fase, satu commit per fase. Sebelum menyatakan fase selesai, jalankan pnpm typecheck, lint, validate, dan build.
3. Keputusan di luar CLAUDE.md: tanya saya dulu. Dependensi baru: sebutkan alasannya.

FASE 0, BOOTSTRAP
- pnpm install, salin .env.example ke .env.local, lalu jalankan typecheck, lint, validate, build, dan dev. Perbaiki semua error.
- Cek khusus kecocokan versi terpasang dengan kode: params async di Next.js, @theme di Tailwind v4, z.prettifyError di Zod 4, eslint-config-next flat config, persist dengan skipHydration di Zustand 5, serta peringatan deprecation dari Next.js (misalnya prop priority pada next/image). Catat apa yang kamu ubah dan kenapa.

FASE 1, ALUR INTI TERBUKTI JALAN
- Uji di browser lebar 360 px dan desktop: beranda, kategori, detail, pilih varian, tambah, keranjang, ubah jumlah, isi form, lalu tombol WhatsApp membuka URL wa.me dengan pesan yang benar.
- Skenario tepi: refresh saat keranjang terisi; varian dihapus dari JSON setelah masuk keranjang; harga berubah; semua varian habis; pesanan panjang (angka SOFT_MESSAGE_LIMIT di src/lib/whatsapp.ts hanya perkiraan, minta saya mengujinya di HP asli); localStorage rusak atau dimatikan.
- Tambahkan tes Vitest untuk whatsapp.ts, format.ts, validasi katalog (ID varian dobel, kategori tidak ada, harga bukan bilangan bulat), dan store keranjang. Tambahkan satu tes Playwright untuk alur checkout.

FASE 2, DESAIN
- Pertahankan arah visual yang ada (lihat bagian Copy dan desain di CLAUDE.md). Jangan ganti ke krem + terakota + serif.
- Rapikan ritme spasi, skala tipografi, state hover/focus/disabled, tampilan stok habis, empty state, dan loading.
- Foto asli akan menggantikan lingkaran pigmen. Pastikan kartu tetap rapi dengan foto berbagai rasio (di-crop persegi) dan tidak ada layout shift.

FASE 3, SEO DAN PRATINJAU LINK
- Buat OG image default (public/og-default.png) dan OG per produk. Pastikan pratinjau link WhatsApp muncul benar untuk beranda, kategori, dan produk.
- Verifikasi JSON-LD Product, sitemap.xml, robots.txt, canonical, dan judul halaman. Jalankan Lighthouse (mobile) dan laporkan skornya.

FASE 4, SIAP DEPLOY
- Tulis langkah deploy ke Vercel di README, termasuk tiga env var wajib. Pastikan build gagal dengan pesan jelas jika data JSON salah.
- Tambahkan panduan foto produk: WebP, sisi terpanjang 1200 px, di bawah 200 KB, disimpan di public/images/products/<slug>/1.webp.

JANGAN
- Menambah backend, database, CMS, auth, atau pembayaran online.
- Menyimpan harga atau nama produk di localStorage.
- Mengimpor src/lib/catalog.ts dari komponen client.

USULAN OPSIONAL (tanya dulu, jangan langsung dibuat)
- Simpan nama dan alamat pembeli di browser agar tidak diketik ulang.
- Tombol "Pesan sekarang" langsung dari halaman detail.
- Filter kategori yang tersimpan di URL.
- Analytics tanpa cookie, misalnya Plausible.

SELESAI JIKA
- typecheck, lint, validate, test, dan build lulus tanpa warning baru.
- Alur checkout di Fase 1 lulus di 360 px dan desktop.
- README menjelaskan cara menambah produk, varian, kategori, dan foto, serta cara deploy.
