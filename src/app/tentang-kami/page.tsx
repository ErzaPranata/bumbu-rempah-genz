import Link from "next/link";
import { SpiceArt } from "@/components/SpiceArt";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Tentang kami",
  description:
    "Bumbu Rempah GenZ, usaha rempah keluarga sejak 1989 dari Pasar Kebayoran Lama, Jakarta Selatan.",
  path: "/tentang-kami",
});

export default function AboutPage() {
  return (
    <article className="wrap grid items-start gap-x-12 gap-y-8 py-8 sm:py-12 md:grid-cols-[1.5fr_1fr]">
      <div>
        <h1 className="page-title max-w-2xl">Warisan rasa sejak 1989</h1>
        <p className="mt-4 max-w-prose text-lg font-medium text-pandan">
          <span lang="en">Freshly Ground, Naturally Bold</span> — Rempah Pilihan
          untuk Kebutuhan Dapur Anda
        </p>
        <div className="mt-8 max-w-prose space-y-5 text-lg text-ink-soft">
          <p>
            Perjalanan Bumbu Rempah GenZ dimulai pada tahun 1989 dari sebuah
            lapak emperan sederhana di kawasan Pasar Kebayoran Lama, Jakarta
            Selatan. Berbekal ketekunan dalam memilih bahan baku terbaik dan
            menjaga keaslian cita rasa Nusantara, usaha rintisan ini perlahan
            tumbuh dan berkembang hingga memiliki toko ruko fisik yang menjadi
            rujukan utama para pencinta kuliner dan pelaku usaha makanan di
            Jakarta.
          </p>
          <p>
            Kini, tongkat estafet usaha keluarga ini berada di tangan generasi
            ketiga yang tumbuh di era Generasi Z. Memadukan pengalaman puluhan
            tahun dalam meracik dan menyeleksi rempah dengan inovasi
            digitalisasi modern, Bumbu Rempah GenZ hadir menjembatani tradisi
            pasar rempah autentik ke dalam genggaman Anda—lebih praktis,
            higienis, dan mudah diakses dari mana saja.
          </p>
        </div>
        <Link href="/produk" className="btn btn-primary mt-8">
          Lihat semua produk
        </Link>
      </div>
      <SpiceArt scene="hero" className="w-full md:sticky md:top-24" />
    </article>
  );
}
