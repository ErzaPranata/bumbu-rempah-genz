import type { Metadata } from "next";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { catalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Semua produk",
  description: "Daftar rempah lengkap dengan pilihan ukuran kemasan.",
  alternates: { canonical: "/produk" },
};

export default function ProductsPage() {
  return (
    <div className="wrap py-8 sm:py-12">
      <h1 className="font-display text-4xl font-bold tracking-tight">
        Semua produk
      </h1>
      <p className="mt-2 max-w-prose text-ink-soft">
        Cari berdasarkan nama atau pilih kategori.
      </p>
      <div className="mt-8">
        <CatalogBrowser
          products={catalog.products}
          categories={catalog.categories}
        />
      </div>
    </div>
  );
}
