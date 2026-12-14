import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PigmentDisc } from "@/components/PigmentDisc";
import { ProductGrid } from "@/components/ProductGrid";
import { catalog, getCategory, productsInCategory } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return catalog.categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) return {};
  return pageMetadata({
    title: category.name,
    description:
      category.description || `Rempah kategori ${category.name} dalam berbagai ukuran kemasan.`,
    path: `/kategori/${category.slug}`,
  });
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  const products = productsInCategory(category.slug);
  const others = catalog.categories.filter((c) => c.slug !== category.slug);

  return (
    <div className="wrap py-8 sm:py-12">
      <Link
        href="/produk"
        className="tap -ml-2 px-2 text-sm underline hover:text-pandan"
      >
        Semua produk
      </Link>
      <div className="mt-2 flex items-center gap-4">
        <PigmentDisc color={category.pigment} className="w-14 shrink-0" />
        <h1 className="page-title">{category.name}</h1>
      </div>
      {category.description && (
        <p className="mt-3 max-w-prose text-ink-soft">{category.description}</p>
      )}

      <div className="mt-8">
        {products.length > 0 ? (
          <>
            <h2 className="sr-only">Daftar produk</h2>
            <ProductGrid products={products} />
          </>
        ) : (
          <div className="panel">
            <p className="font-semibold">Belum ada produk di kategori ini.</p>
            <Link href="/produk" className="btn btn-primary mt-4">
              Lihat semua produk
            </Link>
          </div>
        )}
      </div>

      {others.length > 0 && (
        <nav aria-label="Kategori lain" className="mt-12">
          <h2 className="section-title">Kategori lain</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {others.map((c) => (
              <li key={c.slug}>
                <Link href={`/kategori/${c.slug}`} className="chip">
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
