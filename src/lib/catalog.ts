// Sumber kebenaran katalog. Hanya import file ini dari server component.
// Komponen client cukup memakai `import type` dari ./types atau fungsi dari ./product-utils,
// supaya JSON dan Zod tidak ikut masuk ke bundle browser.
import { z } from "zod";
import categoriesRaw from "../../data/categories.json";
import productsRaw from "../../data/products.json";
import { primaryImage } from "./product-utils";
import { categoriesSchema, productsSchema } from "./schema";
import type { CatalogProduct, Category, VariantRef } from "./types";

const FALLBACK_PIGMENT = "#9AA08F";

// Pesan bawaan Zod (mis. "expected string, received number") dalam bahasa Indonesia.
// Pesan khusus di schema.ts tidak terpengaruh.
z.config(z.locales.id());

/**
 * Satu baris per masalah, menyebut produk atau kategorinya lewat slug (bukan
 * nomor urut), contoh: `- produk "kunyit-bubuk", variants ke-1 > price: harga harus ...`.
 */
function describeIssues(
  error: z.ZodError,
  input: unknown,
  kind: "produk" | "kategori",
): string {
  const rows = Array.isArray(input) ? input : [];
  return error.issues
    .map((issue) => {
      const [index, ...rest] = issue.path;
      const row = typeof index === "number" ? rows[index] : undefined;
      const slug =
        typeof row === "object" && row !== null && "slug" in row
          ? String(row.slug)
          : undefined;
      const who = slug
        ? `${kind} "${slug}"`
        : typeof index === "number"
          ? `${kind} ke-${index + 1}`
          : kind;
      // ["variants", 0, "price"] -> "variants ke-1 > price"
      const parts: string[] = [];
      for (const p of rest) {
        if (typeof p === "number" && parts.length > 0) {
          parts[parts.length - 1] += ` ke-${p + 1}`;
        } else {
          parts.push(String(p));
        }
      }
      const where = parts.length > 0 ? `, ${parts.join(" > ")}` : "";
      return `- ${who}${where}: ${issue.message}`;
    })
    .join("\n");
}

/** Memvalidasi data mentah. Dipisah dari impor JSON supaya bisa dites dengan data palsu. */
export function buildCatalog(
  categoriesInput: unknown,
  productsInput: unknown,
): { categories: Category[]; products: CatalogProduct[] } {
  const parsedCategories = categoriesSchema.safeParse(categoriesInput);
  if (!parsedCategories.success) {
    throw new Error(
      `data/categories.json tidak valid:\n${describeIssues(parsedCategories.error, categoriesInput, "kategori")}`,
    );
  }
  const parsedProducts = productsSchema.safeParse(productsInput);
  if (!parsedProducts.success) {
    throw new Error(
      `data/products.json tidak valid:\n${describeIssues(parsedProducts.error, productsInput, "produk")}`,
    );
  }

  const categories = parsedCategories.data;
  const categoryBySlug = new Map(categories.map((c) => [c.slug, c]));
  const problems: string[] = [];

  if (categoryBySlug.size !== categories.length) {
    problems.push("categories.json: ada slug kategori yang dobel");
  }

  const productSlugs = new Set<string>();
  const variantOwner = new Map<string, string>();

  const products: CatalogProduct[] = parsedProducts.data.map((p) => {
    const duplicateSlug = productSlugs.has(p.slug);
    if (duplicateSlug) {
      problems.push(`Slug produk dobel: "${p.slug}"`);
    }
    productSlugs.add(p.slug);

    for (const c of p.categories) {
      if (!categoryBySlug.has(c)) {
        problems.push(
          `Produk "${p.slug}": kategori "${c}" tidak ada di categories.json`,
        );
      }
    }

    // Slug dobel sudah dilaporkan; jangan ikut menghitung varian-nya sebagai dobel.
    for (const v of duplicateSlug ? [] : p.variants) {
      const owner = variantOwner.get(v.id);
      if (owner) {
        problems.push(
          `ID varian "${v.id}" dobel (di "${owner}" dan "${p.slug}"). ID varian harus unik di seluruh katalog.`,
        );
      }
      variantOwner.set(v.id, p.slug);
    }

    if (new Set(p.variants.map((v) => v.label)).size !== p.variants.length) {
      problems.push(`Produk "${p.slug}": ada label varian yang dobel`);
    }

    const pigment =
      p.pigment ??
      categoryBySlug.get(p.categories[0])?.pigment ??
      FALLBACK_PIGMENT;
    return { ...p, pigment };
  });

  if (problems.length > 0) {
    throw new Error(`Data katalog tidak konsisten:\n- ${problems.join("\n- ")}`);
  }

  return { categories, products };
}

/** Dimuat dan divalidasi sekali. Data salah = build gagal dengan pesan yang jelas. */
export const catalog = buildCatalog(categoriesRaw, productsRaw);

export const getProduct = (slug: string) =>
  catalog.products.find((p) => p.slug === slug);

export const getCategory = (slug: string) =>
  catalog.categories.find((c) => c.slug === slug);

export const productsInCategory = (slug: string) =>
  catalog.products.filter((p) => p.categories.includes(slug));

export function categoriesOf(product: CatalogProduct): Category[] {
  return product.categories.flatMap((slug) => {
    const category = getCategory(slug);
    return category ? [category] : [];
  });
}

/** Produk bertanda featured; jika belum ada satu pun, pakai produk pertama. */
export function featuredProducts(limit = 8): CatalogProduct[] {
  const featured = catalog.products.filter((p) => p.featured);
  const list = featured.length > 0 ? featured : catalog.products;
  return list.slice(0, limit);
}

/** Peta variantId -> info varian, untuk halaman keranjang. */
export function buildVariantIndex(
  products: CatalogProduct[] = catalog.products,
): Record<string, VariantRef> {
  const index: Record<string, VariantRef> = {};
  for (const p of products) {
    for (const v of p.variants) {
      index[v.id] = {
        variantId: v.id,
        productSlug: p.slug,
        productName: p.name,
        variantLabel: v.label,
        price: v.price,
        available: p.available && v.available,
        image: primaryImage(p),
        pigment: p.pigment,
      };
    }
  }
  return index;
}
