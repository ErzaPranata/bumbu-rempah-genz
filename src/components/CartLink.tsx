"use client";

import Link from "next/link";
import { useCartStore } from "@/store/cart";

export function CartLink() {
  const count = useCartStore((s) =>
    s.hydrated ? s.items.reduce((n, i) => n + i.qty, 0) : 0,
  );

  return (
    <Link
      href="/keranjang"
      className="inline-flex items-center gap-2 hover:text-pandan"
      aria-label={count > 0 ? `Keranjang, ${count} item` : "Keranjang"}
    >
      Keranjang
      {count > 0 && (
        <span className="grid min-w-6 place-items-center rounded-full bg-kunyit px-1.5 text-xs font-bold text-ink">
          {count}
        </span>
      )}
    </Link>
  );
}
