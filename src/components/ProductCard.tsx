import Link from "next/link";
import { rupiah } from "@/lib/format";
import { primaryImage, startingPrice } from "@/lib/product-utils";
import type { CatalogProduct } from "@/lib/types";
import { ProductVisual } from "./ProductVisual";

export function ProductCard({ product }: { product: CatalogProduct }) {
  const price = startingPrice(product);

  return (
    <Link href={`/produk/${product.slug}`} className="group block">
      <ProductVisual
        name={product.name}
        image={primaryImage(product)}
        pigment={product.pigment}
        sizes="(min-width: 64rem) 15rem, (min-width: 40rem) 30vw, 46vw"
      />
      <h3 className="mt-3 font-display text-lg font-semibold leading-snug group-hover:text-pandan">
        {product.name}
      </h3>
      <p className={price === null ? "text-cabai" : "text-ink-soft"}>
        {price === null ? "Stok habis" : `Mulai ${rupiah(price)}`}
      </p>
      <ul className="mt-2 flex flex-wrap gap-1.5">
        {product.variants.map((v) => (
          <li
            key={v.id}
            className={`rounded-full border border-garis px-2 py-0.5 text-xs ${
              v.available ? "" : "text-ink-soft line-through"
            }`}
          >
            {v.label}
          </li>
        ))}
      </ul>
    </Link>
  );
}
