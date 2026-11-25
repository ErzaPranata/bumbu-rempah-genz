import type { Metadata } from "next";
import { site } from "./site";

/** Dibuat oleh `pnpm og:default`. WhatsApp hanya menampilkan gambar kecil (sekitar 300 KB ke bawah). */
export const DEFAULT_OG_IMAGE = {
  url: "/og-default.png",
  width: 1200,
  height: 630,
  alt: site.name,
};

/**
 * `openGraph` di sebuah halaman MENGGANTI seluruh `openGraph` dari layout (bukan
 * digabung), jadi setiap halaman wajib memakai helper ini supaya `siteName`,
 * `locale`, judul, deskripsi, dan gambar selalu lengkap.
 *
 * - `title`: tanpa nama toko. Kosong = beranda (judul bawaan layout).
 * - `path`: alamat halaman ("/produk"). Mengisi canonical dan og:url. Tanpa path
 *   (dipakai layout) keduanya tidak diisi supaya halaman lain tidak mewarisi alamat yang salah.
 * - `image: false`: halaman punya `opengraph-image` sendiri (produk), jangan tambah gambar bawaan.
 */
export function pageMetadata(args: {
  title?: string;
  description: string;
  path?: string;
  image?: boolean;
}): Metadata {
  const { title, description, path, image = true } = args;
  const fullTitle = title ? `${title} | ${site.name}` : site.name;
  return {
    ...(title ? { title } : {}),
    description,
    ...(path ? { alternates: { canonical: path } } : {}),
    openGraph: {
      type: "website",
      locale: "id_ID",
      siteName: site.name,
      ...(path ? { url: path } : {}),
      title: fullTitle,
      description,
      ...(image ? { images: [DEFAULT_OG_IMAGE] } : {}),
    },
    twitter: { card: "summary_large_image", title: fullTitle, description },
  };
}
