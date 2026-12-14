import Link from "next/link";
import { SpiceArt } from "@/components/SpiceArt";

export default function NotFound() {
  return (
    <div className="wrap py-16">
      <SpiceArt scene="baris" className="mb-6 w-full max-w-sm" />
      <h1 className="page-title">Halaman tidak ditemukan</h1>
      <p className="mt-3 max-w-prose text-ink-soft">
        Alamat yang Anda buka tidak ada, atau produknya sudah tidak dijual.
      </p>
      <Link href="/produk" className="btn btn-primary mt-6">
        Lihat semua produk
      </Link>
    </div>
  );
}
