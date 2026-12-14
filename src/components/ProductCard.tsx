import Link from "next/link";
import { rupiah } from "@/lib/format";
import { primaryImage, startingPrice } from "@/lib/product-utils";
import type { CatalogProduct } from "@/lib/types";
import { ProductVisual } from "./ProductVisual";

export function ProductCard({ product }: { product: CatalogProduct }) {
  const price = startingPrice(product);
  const soldOut = price === null;
  const single = product.variants.length === 1;

  return (
    <Link href={`/produk/${product.slug}`} className="group block">
      <ProductVisual
        name={product.name}
        image={primaryImage(product)}
        pigment={product.pigment}
        sizes="(min-width: 64rem) 15rem, (min-width: 40rem) 30vw, 46vw"
        soldOut={soldOut}
      />
      <h3 className="mt-3 font-display text-lg font-semibold leading-snug group-hover:text-pandan">
        {product.name}
      </h3>
      <p className={soldOut ? "font-medium text-cabai" : "text-ink-soft"}>
        {soldOut
          ? "Stok habis"
          : single
            ? `${rupiah(price)} / ${product.variants[0].label}`
            : `Mulai ${rupiah(price)}`}
      </p>
      {!single && (
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {product.variants.map((v) => (
            <li
              key={v.id}
              className={`rounded-full border border-garis-kuat px-2 py-0.5 text-xs ${
                v.available ? "" : "text-ink-soft line-through"
              }`}
            >
              {v.label}
              {!v.available && <span className="sr-only"> (habis)</span>}
            </li>
          ))}
        </ul>
      )}
    </Link>
  );
}
