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
  /** Opsional. Berat isi dalam gram, untuk "Rp ... per 100 g" dan label hemat. 1 kg = 1000. */
  grams: z
    .number()
    .int("berat harus bilangan bulat gram tanpa desimal (contoh: 250)")
    .positive("berat harus lebih dari 0")
    .optional(),
  available: z.boolean().default(true),
});

/** Skala 0 sampai 5. */
const flavorLevel = z
  .number()
  .int("nilai rasa harus bilangan bulat 0 sampai 5")
  .min(0, "nilai rasa paling kecil 0")
  .max(5, "nilai rasa paling besar 5");

/** Opsional. Hanya rasa yang diisi yang tampil. Kunci lain (salah ketik) ditolak. */
export const flavorProfileSchema = z.strictObject({
  pedas: flavorLevel.optional(),
  hangat: flavorLevel.optional(),
  harum: flavorLevel.optional(),
  manis: flavorLevel.optional(),
  pahit: flavorLevel.optional(),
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
  profile: flavorProfileSchema.optional(),
  variants: z.array(variantSchema).min(1),
});

export const categoriesSchema = z.array(categorySchema);
export const productsSchema = z.array(productSchema);

export type Category = z.output<typeof categorySchema>;
export type Variant = z.output<typeof variantSchema>;
export type Product = z.output<typeof productSchema>;
