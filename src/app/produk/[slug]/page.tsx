import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/AddToCart";
import { ProductVisual } from "@/components/ProductVisual";
import { catalog, categoriesOf, getProduct } from "@/lib/catalog";
import { availableVariants, isOrderable, priceRange } from "@/lib/product-utils";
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
  const description = shorten(product.description, 155);
  return {
    title: product.name,
    description,
    alternates: { canonical: `/produk/${product.slug}` },
    openGraph: {
      title: product.name,
      description,
      images: product.images.length > 0 ? [product.images[0]] : undefined,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const categories = categoriesOf(product);
  const range = priceRange(product);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((src) => `${site.url}${src}`),
    offers: range
      ? {
          "@type": "AggregateOffer",
          priceCurrency: "IDR",
          lowPrice: range.low,
          highPrice: range.high,
          offerCount: availableVariants(product).length,
          availability: "https://schema.org/InStock",
        }
      : {
          "@type": "Offer",
          priceCurrency: "IDR",
          price: Math.min(...product.variants.map((v) => v.price)),
          availability: "https://schema.org/OutOfStock",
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

      <p className="text-sm">
        <Link href="/produk" className="underline hover:text-pandan">
          Semua produk
        </Link>
      </p>

      <div className="mt-6 grid gap-8 md:grid-cols-2 md:gap-12">
        <div className="space-y-3">
          <ProductVisual
            name={product.name}
            image={product.images.length > 0 ? product.images[0] : null}
            pigment={product.pigment}
            sizes="(min-width: 48rem) 30rem, 100vw"
            priority
          />
          {product.images.length > 1 && (
            <ul className="grid grid-cols-3 gap-3">
              {product.images.slice(1).map((src) => (
                <li key={src}>
                  <ProductVisual
                    name={product.name}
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
          <h1 className="font-display text-4xl font-bold tracking-tight">
            {product.name}
          </h1>
          <ul className="mt-3 flex flex-wrap gap-2">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/kategori/${c.slug}`}
                  className="inline-block rounded-full border border-garis px-3 py-1 text-sm hover:border-pandan"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-prose text-lg">{product.description}</p>
          <div className="mt-8">
            <AddToCart
              productName={product.name}
              variants={product.variants}
              orderable={isOrderable(product)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
