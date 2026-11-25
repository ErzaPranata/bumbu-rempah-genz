// Fungsi murni tanpa import data. Aman dipakai komponen client.
import type { CatalogProduct } from "./types";

export function availableVariants(product: CatalogProduct) {
  return product.variants.filter((v) => v.available);
}

export function isOrderable(product: CatalogProduct): boolean {
  return product.available && availableVariants(product).length > 0;
}

/** Harga terendah dari varian yang masih tersedia, atau null jika semua habis. */
export function startingPrice(product: CatalogProduct): number | null {
  if (!isOrderable(product)) return null;
  return Math.min(...availableVariants(product).map((v) => v.price));
}

export function priceRange(
  product: CatalogProduct,
): { low: number; high: number } | null {
  if (!isOrderable(product)) return null;
  const prices = availableVariants(product).map((v) => v.price);
  return { low: Math.min(...prices), high: Math.max(...prices) };
}

export function primaryImage(product: CatalogProduct): string | null {
  return product.images.length > 0 ? product.images[0] : null;
}
