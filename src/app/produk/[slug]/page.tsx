import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/AddToCart";
import { FlavorProfile } from "@/components/FlavorProfile";
import { ProductGrid } from "@/components/ProductGrid";
import { ProductVisual } from "@/components/ProductVisual";
import { catalog, categoriesOf, getProduct, productsInCategory } from "@/lib/catalog";
import { availableVariants, isOrderable, priceRange } from "@/lib/product-utils";
import { DEFAULT_OG_IMAGE, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

// Slug yang tidak ada di data/products.json langsung 404, tidak dirender saat request.
export const dynamicParams = false;

export function generateStaticParams() {
  return catalog.products.map((p) => ({ slug: p.slug }));
}

function shorten(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  // Gambar pratinjau datang dari opengraph-image.tsx di folder ini, jadi image: false.
  return pageMetadata({
    title: product.name,
    description: shorten(product.description, 155),
    path: `/produk/${product.slug}`,
    image: false,
  });
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const categories = categoriesOf(product);
  const range = priceRange(product);
  const related = productsInCategory(categories[0].slug)
    .filter((p) => p.slug !== product.slug && isOrderable(p))
    .slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    url: `${site.url}/produk/${product.slug}`,
    // Produk tanpa foto: pakai gambar bawaan, karena `image` kosong tidak valid untuk Google.
    image:
      product.images.length > 0
        ? product.images.map((src) => `${site.url}${src}`)
        : [`${site.url}${DEFAULT_OG_IMAGE.url}`],
    offers: range
      ? {
          "@type": "AggregateOffer",
          priceCurrency: "IDR",
          lowPrice: range.low,
          highPrice: range.high,
          offerCount: availableVariants(product).length,
          availability: "https://schema.org/InStock",
          url: `${site.url}/produk/${product.slug}`,
        }
      : {
          "@type": "Offer",
          priceCurrency: "IDR",
          price: Math.min(...product.variants.map((v) => v.price)),
          availability: "https://schema.org/OutOfStock",
          url: `${site.url}/produk/${product.slug}`,
        },
  };

  return (
    <div className="wrap py-8 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <Link
        href="/produk"
        className="tap -ml-2 px-2 text-sm underline hover:text-pandan"
      >
        Semua produk
      </Link>

      <div className="mt-2 grid gap-8 md:grid-cols-2 md:gap-12">
        <div className="space-y-3">
          <ProductVisual
            name={product.name}
            image={product.images.length > 0 ? product.images[0] : null}
            pigment={product.pigment}
            sizes="(min-width: 48rem) 30rem, 100vw"
            preload
            aspect="aspect-[4/3] md:aspect-square"
            soldOut={!isOrderable(product)}
          />
          {product.images.length > 1 && (
            <ul className="grid grid-cols-3 gap-3">
              {product.images.slice(1).map((src, i) => (
                <li key={src}>
                  <ProductVisual
                    name={`${product.name}, foto ${i + 2}`}
                    image={src}
                    pigment={product.pigment}
                    sizes="10rem"
                  />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h1 className="page-title">{product.name}</h1>
          <p className="mt-3 max-w-prose text-lg">{product.description}</p>
          <div className="mt-6">
            <AddToCart
              productName={product.name}
              variants={product.variants}
              orderable={isOrderable(product)}
            />
          </div>
          {/* Setelah tombol beli, supaya di HP pembeli tidak perlu menggulir lebih jauh untuk memesan. */}
          <div className="mt-4 border-t border-garis pt-6 empty:hidden">
            <FlavorProfile profile={product.profile} pigment={product.pigment} />
          </div>
          <ul aria-label="Kategori produk ini" className="mt-4 flex flex-wrap gap-2">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/kategori/${c.slug}`} className="chip">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="section-title">Lainnya di {categories[0].name}</h2>
          <div className="mt-6">
            <ProductGrid products={related} />
          </div>
        </section>
      )}
    </div>
  );
}
