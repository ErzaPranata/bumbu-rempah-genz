import { Suspense } from "react";
import { CatalogBrowser, CatalogView } from "@/components/CatalogBrowser";
import { catalog } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";

// Alamat dengan ?kategori=... tetap menunjuk canonical /produk.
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
        {/* useSearchParams di CatalogBrowser butuh Suspense. Halaman tetap statis dan
            HTML awalnya berisi seluruh katalog (fallback), jadi tetap terbaca mesin pencari. */}
        <Suspense
          fallback={
            <CatalogView
              products={catalog.products}
              categories={catalog.categories}
              category={null}
              query=""
            />
          }
        >
          <CatalogBrowser
            products={catalog.products}
            categories={catalog.categories}
          />
        </Suspense>
      </div>
    </div>
  );
}
