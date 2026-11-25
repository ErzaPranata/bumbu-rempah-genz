import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PigmentDisc } from "@/components/PigmentDisc";
import { ProductGrid } from "@/components/ProductGrid";
import { catalog, getCategory, productsInCategory } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return catalog.categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) return {};
  return {
    title: category.name,
    description: category.description || undefined,
    alternates: { canonical: `/kategori/${category.slug}` },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  const products = productsInCategory(category.slug);
  const others = catalog.categories.filter((c) => c.slug !== category.slug);

  return (
    <div className="wrap py-8 sm:py-12">
      <div className="flex items-center gap-4">
        <PigmentDisc color={category.pigment} className="w-14 shrink-0" />
        <h1 className="font-display text-4xl font-bold tracking-tight">
          {category.name}
        </h1>
      </div>
      {category.description && (
        <p className="mt-3 max-w-prose text-ink-soft">{category.description}</p>
      )}

      <div className="mt-8">
        {products.length > 0 ? (
          <ProductGrid products={products} />
        ) : (
          <div className="rounded-lg border border-garis bg-kertas p-6">
            <p className="font-semibold">Belum ada produk di kategori ini.</p>
            <Link href="/produk" className="btn btn-primary mt-4">
              Lihat semua produk
            </Link>
          </div>
        )}
      </div>

      {others.length > 0 && (
        <nav aria-label="Kategori lain" className="mt-12">
          <h2 className="font-display text-xl font-bold">Kategori lain</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {others.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/kategori/${c.slug}`}
                  className="inline-block rounded-full border border-garis bg-kertas px-4 py-2 text-sm font-medium hover:border-pandan"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
