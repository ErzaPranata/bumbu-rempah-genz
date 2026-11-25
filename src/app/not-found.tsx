import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap py-16">
      <h1 className="font-display text-4xl font-bold tracking-tight">
        Halaman tidak ditemukan
      </h1>
      <p className="mt-3 max-w-prose text-ink-soft">
        Alamat yang Anda buka tidak ada, atau produknya sudah tidak dijual.
      </p>
      <Link href="/produk" className="btn btn-primary mt-6">
        Lihat semua produk
      </Link>
    </div>
  );
}
