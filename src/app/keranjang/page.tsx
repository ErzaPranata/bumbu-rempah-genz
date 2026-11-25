import type { Metadata } from "next";
import { CartView } from "@/components/CartView";
import { buildVariantIndex } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Keranjang",
  robots: { index: false },
};

export default function CartPage() {
  const variantIndex = buildVariantIndex();

  return (
    <div className="wrap py-8 sm:py-12">
      <h1 className="font-display text-4xl font-bold tracking-tight">
        Keranjang
      </h1>
      <div className="mt-8">
        <CartView variantIndex={variantIndex} />
      </div>
    </div>
  );
}
