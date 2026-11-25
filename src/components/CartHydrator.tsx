"use client";

import { useEffect } from "react";
import { hydrateCart } from "@/store/cart";

/** Membaca keranjang dari localStorage setelah halaman tampil (lihat skipHydration di store). */
export function CartHydrator() {
  useEffect(() => {
    void hydrateCart();
  }, []);

  return null;
}
