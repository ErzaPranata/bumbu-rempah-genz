"use client";

import { useMemo, useState } from "react";
import type { CatalogProduct, Category } from "@/lib/types";
import { ProductGrid } from "./ProductGrid";

type Props = {
  products: CatalogProduct[];
  categories: Category[];
};

/** Pencarian dan filter kategori, semuanya di browser. Cukup untuk ratusan produk. */
export function CatalogBrowser({ products, categories }: Props) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (category && !p.categories.includes(category)) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });
  }, [products, query, category]);

  const chip = (active: boolean) =>
    `rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
      active
        ? "border-pandan bg-pandan text-white"
        : "border-garis bg-kertas hover:border-pandan"
    }`;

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
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari rempah, misalnya kunyit"
            className="field sm:max-w-md"
          />
        </div>
        <div
          role="group"
          aria-label="Filter kategori"
          className="flex flex-wrap gap-2"
        >
          <button
            type="button"
            aria-pressed={category === null}
            className={chip(category === null)}
            onClick={() => setCategory(null)}
          >
            Semua
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              type="button"
              aria-pressed={category === c.slug}
              className={chip(category === c.slug)}
              onClick={() => setCategory(c.slug)}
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
          <ProductGrid products={filtered} />
        ) : (
          <div className="rounded-lg border border-garis bg-kertas p-6">
            <p className="font-semibold">Tidak ada produk yang cocok.</p>
            <p className="mt-1 text-ink-soft">
              Ubah kata kunci atau pilih kategori lain.
            </p>
            <button
              type="button"
              className="btn btn-quiet mt-4"
              onClick={() => {
                setQuery("");
                setCategory(null);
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
