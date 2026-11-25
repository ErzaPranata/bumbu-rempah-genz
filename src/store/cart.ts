"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { MAX_QTY } from "@/lib/limits";

/**
 * Keranjang hanya menyimpan ID varian dan jumlah. Harga, nama, dan stok
 * selalu dibaca dari katalog saat ditampilkan, jadi harga lama tidak
 * pernah "nyangkut" di browser pembeli.
 */
export type CartItem = { variantId: string; qty: number };

type CartState = {
  items: CartItem[];
  /** true setelah isi localStorage dibaca. Sebelum itu, UI tampil seperti keranjang kosong. */
  hydrated: boolean;
  add: (variantId: string, qty?: number) => void;
  setQty: (variantId: string, qty: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
};

const clampQty = (qty: number) => Math.min(MAX_QTY, Math.max(1, Math.floor(qty)));

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      hydrated: false,
      add: (variantId, qty = 1) =>
        set((state) => {
          const existing = state.items.find((i) => i.variantId === variantId);
          if (!existing) {
            return { items: [...state.items, { variantId, qty: clampQty(qty) }] };
          }
          return {
            items: state.items.map((i) =>
              i.variantId === variantId
                ? { ...i, qty: clampQty(i.qty + qty) }
                : i,
            ),
          };
        }),
      setQty: (variantId, qty) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.variantId === variantId ? { ...i, qty: clampQty(qty) } : i,
          ),
        })),
      remove: (variantId) =>
        set((state) => ({
          items: state.items.filter((i) => i.variantId !== variantId),
        })),
      clear: () => set({ items: [] }),
    }),
    {
      name: "toko-rempah-cart",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      // Dibaca manual di <CartHydrator> setelah mount, supaya HTML server
      // dan render pertama di browser sama (tidak ada hydration mismatch).
      skipHydration: true,
    },
  ),
);
