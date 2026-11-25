import { CatalogBrowser } from "@/components/CatalogBrowser";
import { catalog } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Semua produk",
  description: "Daftar rempah lengkap dengan pilihan ukuran kemasan.",
  path: "/produk",
});

export default function ProductsPage() {
  return (
    <div className="wrap py-8 sm:py-12">
      <h1 className="page-title">Semua produk</h1>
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
