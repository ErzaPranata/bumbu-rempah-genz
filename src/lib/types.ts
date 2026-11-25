import type { Category, Product, Variant } from "./schema";

export type { Category, Variant };

/** Produk setelah dimuat: `pigment` selalu terisi (fallback dari kategori pertama). */
export type CatalogProduct = Omit<Product, "pigment"> & { pigment: string };

/**
 * Ringkasan satu varian untuk keranjang. Dibuat di server (lib/catalog.ts)
 * lalu dikirim ke client sebagai props, jadi client tidak perlu memuat katalog.
 */
export type VariantRef = {
  variantId: string;
  productSlug: string;
  productName: string;
  variantLabel: string;
  price: number;
  available: boolean;
  image: string | null;
  pigment: string;
};
