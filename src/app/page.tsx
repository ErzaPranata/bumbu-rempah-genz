import Link from "next/link";
import { PigmentDisc } from "@/components/PigmentDisc";
import { ProductGrid } from "@/components/ProductGrid";
import { catalog, featuredProducts } from "@/lib/catalog";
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
      <section className="wrap pb-12 pt-10 sm:pt-16">
        <h1 className="max-w-2xl font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
          Rempah dapur, dipesan lewat WhatsApp
        </h1>
        <p className="mt-5 max-w-prose text-lg text-ink-soft">
          Pilih ukuran kemasan, isi keranjang, lalu kirim pesanan ke kami. Tanpa
          daftar akun.
        </p>

        <ul className="mt-12 grid grid-cols-[repeat(auto-fit,minmax(6.5rem,1fr))] gap-x-4 gap-y-8">
          {catalog.categories.map((category, index) => (
            <li key={category.slug}>
              <Link
                href={`/kategori/${category.slug}`}
                className="group flex flex-col items-center text-center"
              >
                <PigmentDisc
                  color={category.pigment}
                  index={index}
                  className="tabur w-full max-w-32"
                />
                <span className="mt-4 font-display text-lg font-semibold leading-tight group-hover:underline">
                  {category.name}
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
            Lihat semua produk
          </Link>
        </div>
        <div className="mt-6">
          <ProductGrid products={featured} />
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
