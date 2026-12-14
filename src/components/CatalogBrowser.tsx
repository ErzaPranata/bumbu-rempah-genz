"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  CATEGORY_PARAM,
  categorySearch,
  parseCategoryParam,
} from "@/lib/catalog-filter";
import type { CatalogProduct, Category } from "@/lib/types";
import { ProductGrid } from "./ProductGrid";

type ViewProps = {
  products: CatalogProduct[];
  categories: Category[];
  category: string | null;
  query: string;
  /** Tidak diisi saat dipakai sebagai fallback Suspense dari server component. */
  onCategoryChange?: (slug: string | null) => void;
  onQueryChange?: (query: string) => void;
};

function filterProducts(
  products: CatalogProduct[],
  category: string | null,
  query: string,
) {
  const q = query.trim().toLowerCase();
  return products.filter((p) => {
    if (category && !p.categories.includes(category)) return false;
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  });
}

/**
 * Tampilan pencarian dan filter. Tidak membaca URL, jadi bisa dirender di server
 * sebagai fallback <Suspense> (halaman tetap statis, tanpa lompatan tata letak
 * saat <CatalogBrowser> mengambil alih).
 */
export function CatalogView({
  products,
  categories,
  category,
  query,
  onCategoryChange = () => undefined,
  onQueryChange = () => undefined,
}: ViewProps) {
  const filtered = useMemo(
    () => filterProducts(products, category, query),
    [products, category, query],
  );

  return (
    <div>
      <div className="space-y-4">
        <div>
          <label htmlFor="cari" className="sr-only">
            Cari produk
          </label>
          <input
            id="cari"
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Cari rempah, misalnya kunyit"
            className="field sm:max-w-md"
          />
        </div>
        <div
          role="group"
          aria-label="Filter kategori"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1.5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
        >
          <button
            type="button"
            aria-pressed={category === null}
            className="chip shrink-0 px-3 sm:px-4"
            onClick={() => onCategoryChange(null)}
          >
            Semua
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              type="button"
              aria-pressed={category === c.slug}
              className="chip shrink-0 px-3 sm:px-4"
              onClick={() => onCategoryChange(c.slug)}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-sm text-ink-soft" aria-live="polite">
        {filtered.length} produk
      </p>

      <div className="mt-4">
        {filtered.length > 0 ? (
          <>
            <h2 className="sr-only">Daftar produk</h2>
            <ProductGrid products={filtered} />
          </>
        ) : (
          <div className="panel">
            <p className="font-semibold">Tidak ada produk yang cocok.</p>
            <p className="mt-1 text-ink-soft">
              Ubah kata kunci atau pilih kategori lain.
            </p>
            <button
              type="button"
              className="btn btn-quiet mt-4"
              onClick={() => {
                onQueryChange("");
                onCategoryChange(null);
              }}
            >
              Tampilkan semua produk
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Kategori yang dipilih ikut tersimpan di alamat (?kategori=rempah-utuh): bisa
 * dibagikan, dan tombol Kembali dari halaman produk mengembalikan filter.
 * Memakai replaceState (bukan push) supaya riwayat browser tidak penuh.
 * Wajib dibungkus <Suspense> oleh halamannya (useSearchParams).
 */
export function CatalogBrowser({
  products,
  categories,
}: Pick<ViewProps, "products" | "categories">) {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(() =>
    parseCategoryParam(
      searchParams.get(CATEGORY_PARAM),
      categories.map((c) => c.slug),
    ),
  );

  function selectCategory(slug: string | null) {
    setCategory(slug);
    try {
      window.history.replaceState(
        window.history.state,
        "",
        `${window.location.pathname}${categorySearch(slug)}`,
      );
    } catch {
      // Browser menolak (mis. terlalu sering): filter tetap jalan, hanya alamat tidak ikut berubah.
    }
  }

  return (
    <CatalogView
      products={products}
      categories={categories}
      category={category}
      query={query}
      onCategoryChange={selectCategory}
      onQueryChange={setQuery}
    />
  );
}
