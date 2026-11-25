// Fungsi murni untuk filter kategori di URL (/produk?kategori=rempah-utuh).
// Aman dipakai komponen client: tidak mengimpor data katalog.

export const CATEGORY_PARAM = "kategori";

/** Slug dari URL, atau null bila kosong atau tidak ada di daftar (tautan lama, salah ketik). */
export function parseCategoryParam(
  value: string | null,
  categorySlugs: readonly string[],
): string | null {
  return value !== null && categorySlugs.includes(value) ? value : null;
}

/** "?kategori=slug", atau "" bila tidak ada kategori (alamat bersih tanpa tanda tanya). */
export function categorySearch(slug: string | null): string {
  if (!slug) return "";
  return `?${new URLSearchParams({ [CATEGORY_PARAM]: slug }).toString()}`;
}
