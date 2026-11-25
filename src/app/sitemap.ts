import type { MetadataRoute } from "next";
import { catalog } from "@/lib/catalog";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: site.url, lastModified },
    { url: `${site.url}/produk`, lastModified },
    ...catalog.categories.map((c) => ({
      url: `${site.url}/kategori/${c.slug}`,
      lastModified,
    })),
    ...catalog.products.map((p) => ({
      url: `${site.url}/produk/${p.slug}`,
      lastModified,
    })),
  ];
}
