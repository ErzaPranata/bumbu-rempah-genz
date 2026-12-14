import Link from "next/link";
import { PigmentDisc } from "@/components/PigmentDisc";
import { ProductGrid } from "@/components/ProductGrid";
import { SpiceArt } from "@/components/SpiceArt";
import { catalog, featuredProducts, productsInCategory } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata = pageMetadata({
  description: site.description,
  path: "/",
});

const steps = [
  {
    title: "Pilih ukuran",
    body: "Buka produk, pilih ukuran kemasan, lalu tambahkan ke keranjang.",
  },
  {
    title: "Isi data pengiriman",
    body: "Tulis nama dan alamat Anda di halaman keranjang.",
  },
  {
    title: "Kirim lewat WhatsApp",
    body: "Pesanan terkirim sebagai pesan siap kirim. Stok, ongkir, dan pembayaran kami konfirmasi lewat chat.",
  },
];

export default function HomePage() {
  const featured = featuredProducts(8);

  return (
    <>
      <section className="wrap pb-12 pt-8 sm:pt-12">
        <div className="grid items-center gap-x-10 gap-y-6 md:grid-cols-[1.1fr_1fr]">
          <div>
            <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              Rempah dapur, dipesan lewat WhatsApp
            </h1>
            <p className="mt-5 max-w-prose text-lg text-ink-soft">
              Pilih ukuran kemasan, isi keranjang, lalu kirim pesanan ke kami.
              Tanpa daftar akun.
            </p>
            <Link href="/produk" className="btn btn-primary mt-6">
              Lihat semua produk
            </Link>
          </div>
          <SpiceArt scene="baris" className="w-full md:hidden" />
          <SpiceArt scene="hero" className="hidden w-full md:block" />
        </div>

        <h2 className="sr-only">Kategori</h2>
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-4 sm:mt-12 sm:grid-cols-4">
          {catalog.categories.map((category, index) => (
            <li key={category.slug}>
              <Link
                href={`/kategori/${category.slug}`}
                className="group flex min-h-16 items-center gap-3 sm:flex-col sm:gap-4 sm:text-center"
              >
                <PigmentDisc
                  color={category.pigment}
                  index={index}
                  className="tabur w-14 shrink-0 sm:w-32"
                />
                <span>
                  <span className="block font-display text-lg font-semibold leading-tight group-hover:underline">
                    {category.name}
                  </span>
                  <span className="block text-sm text-ink-soft">
                    {productsInCategory(category.slug).length} produk
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap py-12">
        <div className="flex items-center justify-between gap-x-4">
          <h2 className="section-title">Produk pilihan</h2>
          <Link
            href="/produk"
            className="tap -mr-2 px-2 font-medium underline hover:text-pandan"
          >
            Lihat semua
          </Link>
        </div>
        <div className="mt-6">
          <ProductGrid products={featured} />
        </div>
      </section>

      <section className="my-12 bg-pandan text-white">
        <div className="wrap grid items-center gap-8 py-12 md:grid-cols-[1.4fr_1fr] md:py-16">
          <div>
            <h2 className="section-title">Profil usaha</h2>
            <h3 className="mt-6 font-display text-xl font-semibold">
              Katalog resmi Bumbu Rempah GenZ
            </h3>
            <p className="mt-1 max-w-prose font-medium">
              <span lang="en">Freshly Ground, Naturally Bold</span> — Rempah
              Pilihan untuk Kebutuhan Dapur Anda
            </p>
            <p className="mt-3 max-w-prose text-white/85">
              Usaha keluarga sejak 1989, berawal dari lapak emperan sederhana di
              Pasar Kebayoran Lama, Jakarta Selatan. Kini dikelola generasi
              ketiga.
            </p>
            <Link href="/tentang-kami" className="btn btn-quiet mt-5 text-ink">
              Baca tentang kami
            </Link>
          </div>
          {/* Piring terang: rempah berwarna gelap tidak terbaca langsung di atas pandan. */}
          <div className="mx-auto grid aspect-square w-full max-w-64 place-items-center rounded-full bg-kapas md:max-w-72">
            <SpiceArt scene="piring" className="w-4/5" />
          </div>
        </div>
      </section>

      <section className="wrap py-12">
        <h2 className="section-title">Cara memesan</h2>
        <ol className="mt-6 grid gap-8 sm:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.title}>
              <p
                className="font-display text-4xl font-bold text-pandan"
                aria-hidden="true"
              >
                {i + 1}
              </p>
              <h3 className="mt-1 font-semibold">{step.title}</h3>
              <p className="mt-1 text-ink-soft">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
