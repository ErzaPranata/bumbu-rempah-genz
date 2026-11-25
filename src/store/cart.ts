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

/**
 * Isi localStorage bisa rusak (diedit, versi lama, ekstensi). Hanya entri
 * { variantId: string tak kosong, qty: angka >= 1 } yang dipakai; dobel digabung.
 */
function sanitizeItems(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  const byId = new Map<string, number>();
  for (const entry of raw) {
    if (typeof entry !== "object" || entry === null) continue;
    const { variantId, qty } = entry as Record<string, unknown>;
    if (typeof variantId !== "string" || variantId === "") continue;
    if (typeof qty !== "number" || !Number.isFinite(qty) || qty < 1) continue;
    byId.set(variantId, clampQty((byId.get(variantId) ?? 0) + qty));
  }
  return [...byId].map(([variantId, qty]) => ({ variantId, qty }));
}

// Penulisan ditahan sampai hidrasi selesai. Tanpa ini, `add` yang terjadi
// sebelum keranjang lama terbaca langsung menimpa dan menghapusnya.
let writesAllowed = false;

// localStorage bisa melempar error (cookie diblokir, mode privat, penyimpanan penuh).
// Gagal baca = keranjang kosong, gagal tulis = keranjang hanya hidup di tab ini.
// Karena storage selalu ada, `persist` selalu terpasang di store.
const safeStorage = {
  getItem: (name: string) => {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: string) => {
    if (!writesAllowed) return;
    try {
      localStorage.setItem(name, value);
    } catch {
      /* diabaikan, lihat catatan di atas */
    }
  },
  removeItem: (name: string) => {
    try {
      localStorage.removeItem(name);
    } catch {
      /* diabaikan */
    }
  },
};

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
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({ items: state.items }),
      // Isi tersimpan dibersihkan dulu. Item yang sudah ada di memori tetap ikut
      // (mis. ditambah sebelum hidrasi selesai); rehydrate berulang tidak menggandakan.
      merge: (persisted, current) => {
        const stored = sanitizeItems(
          (persisted as { items?: unknown } | null | undefined)?.items,
        );
        const storedIds = new Set(stored.map((i) => i.variantId));
        return {
          ...current,
          items: [
            ...stored,
            ...current.items.filter((i) => !storedIds.has(i.variantId)),
          ],
        };
      },
      // Dibaca manual di <CartHydrator> setelah mount, supaya HTML server
      // dan render pertama di browser sama (tidak ada hydration mismatch).
      skipHydration: true,
    },
  ),
);

/**
 * Baca keranjang dari localStorage, lalu buka penulisan dan tandai `hydrated`.
 * Dipanggil dari <CartHydrator>. Tidak pernah gagal: data rusak atau storage
 * mati berarti keranjang mulai kosong. Menulis ulang isi yang sudah bersih.
 */
export async function hydrateCart(): Promise<void> {
  try {
    await useCartStore.persist.rehydrate();
  } catch {
    // keranjang mulai kosong
  }
  writesAllowed = true;
  useCartStore.setState({ hydrated: true });
}
