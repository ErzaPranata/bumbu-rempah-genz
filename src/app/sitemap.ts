import type { MetadataRoute } from "next";
import { catalog } from "@/lib/catalog";
import { site } from "@/lib/site";

// Tanpa lastModified: data tidak menyimpan tanggal ubah, dan tanggal build
// yang sama di semua URL justru menyesatkan mesin pencari.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url },
    { url: `${site.url}/produk` },
    { url: `${site.url}/tentang-kami` },
    ...catalog.categories.map((c) => ({ url: `${site.url}/kategori/${c.slug}` })),
    ...catalog.products.map((p) => ({ url: `${site.url}/produk/${p.slug}` })),
  ];
}
