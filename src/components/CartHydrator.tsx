"use client";

import { useEffect } from "react";
import { useCartStore } from "@/store/cart";

/** Membaca keranjang dari localStorage setelah halaman tampil (lihat skipHydration di store). */
export function CartHydrator() {
  useEffect(() => {
    Promise.resolve(useCartStore.persist.rehydrate())
      .catch(() => undefined)
      .then(() => useCartStore.setState({ hydrated: true }));
  }, []);

  return null;
}
