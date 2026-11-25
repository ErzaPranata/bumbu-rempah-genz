import { z } from "zod";

const slug = z
  .string()
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "hanya huruf kecil, angka, dan tanda hubung (contoh: kunyit-bubuk)",
  );

const hexColor = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, "format warna harus #RRGGBB (contoh: #E0A100)");

export const categorySchema = z.object({
  slug,
  name: z.string().min(1),
  description: z.string().default(""),
  /** Warna rempah, dipakai untuk lingkaran pigmen di beranda dan placeholder foto. */
  pigment: hexColor,
});

export const variantSchema = z.object({
  /** ID harus stabil dan unik di seluruh katalog: keranjang pembeli menyimpannya. */
  id: slug,
  /** Contoh: "100 g", "1 kg". */
  label: z.string().min(1),
  /** Rupiah, bilangan bulat. */
  price: z
    .number()
    .int("harga harus bilangan bulat tanpa desimal (contoh: 12000)")
    .positive("harga harus lebih dari 0"),
  available: z.boolean().default(true),
});

export const productSchema = z.object({
  slug,
  name: z.string().min(1),
  description: z.string().min(1),
  /** Satu produk boleh masuk banyak kategori. Isi dengan slug dari categories.json. */
  categories: z.array(slug).min(1),
  /** Opsional. Jika kosong, dipakai warna kategori pertama. */
  pigment: hexColor.optional(),
  /** Path di bawah /public, contoh: /images/products/kunyit-bubuk/1.webp */
  images: z.array(z.string().startsWith("/images/")).default([]),
  featured: z.boolean().default(false),
  available: z.boolean().default(true),
  variants: z.array(variantSchema).min(1),
});

export const categoriesSchema = z.array(categorySchema);
export const productsSchema = z.array(productSchema);

export type Category = z.output<typeof categorySchema>;
export type Variant = z.output<typeof variantSchema>;
export type Product = z.output<typeof productSchema>;
