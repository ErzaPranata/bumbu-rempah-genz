import { ImageResponse } from "next/og";
import { catalog, categoriesOf, getProduct } from "@/lib/catalog";
import { OG_SIZE, ProductOg } from "@/lib/og";
import { startingPrice } from "@/lib/product-utils";
import { site } from "@/lib/site";

// Gambar dibuat saat build, satu per produk (mengikuti generateStaticParams di page.tsx).
export const alt = "Kartu produk";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return catalog.products.map((p) => ({ slug: p.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) throw new Error(`Produk "${slug}" tidak ada`);

  return new ImageResponse(
    (
      <ProductOg
        storeName={site.name}
        name={product.name}
        price={startingPrice(product)}
        categories={categoriesOf(product).map((c) => c.name)}
        pigment={product.pigment}
      />
    ),
    size,
  );
}
