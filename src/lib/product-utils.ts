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

type PricedVariant = { price: number; grams?: number; available: boolean };

/** Label hemat di bawah angka ini tidak ditampilkan (selisih kecil terlihat janggal). */
const MIN_SAVINGS_PERCENT = 5;

/** Harga per 100 g dibulatkan ke rupiah, atau null bila varian tanpa `grams`. */
export function pricePer100g(variant: PricedVariant): number | null {
  if (!variant.grams) return null;
  return Math.round((variant.price / variant.grams) * 100);
}

/**
 * Persen hemat per gram dibanding varian tersedia yang paling mahal per gram
 * (biasanya kemasan terkecil). null bila varian habis, tanpa `grams`, atau
 * hematnya di bawah 5%.
 */
export function savingsPercent(
  variant: PricedVariant,
  variants: PricedVariant[],
): number | null {
  if (!variant.available || !variant.grams) return null;
  const perGram = variant.price / variant.grams;
  const highest = Math.max(
    ...variants
      .filter((v) => v.available && v.grams)
      .map((v) => v.price / v.grams!),
  );
  // + 1e-9: tanpa ini 1 - 96/120 = 0,1999... dan hemat 20% tampil 19%.
  const percent = Math.floor((1 - perGram / highest) * 100 + 1e-9);
  return percent >= MIN_SAVINGS_PERCENT ? percent : null;
}

export function primaryImage(product: CatalogProduct): string | null {
  return product.images.length > 0 ? product.images[0] : null;
}
