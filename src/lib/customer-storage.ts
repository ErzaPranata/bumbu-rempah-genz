// Nama dan alamat pembeli di localStorage, hanya bila pembeli mencentang "Ingat ...".
// Kunci terpisah dari keranjang. Tidak pernah dikirim ke server. Catatan pesanan tidak disimpan.
// Semua fungsi aman dipanggil saat localStorage mati, penuh, atau isinya rusak.

export const CUSTOMER_KEY = "toko-rempah-pembeli";

export type SavedCustomer = { name: string; address: string };

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function browserStorage(): Store | null {
  try {
    return localStorage;
  } catch {
    return null;
  }
}

export function loadCustomer(store: Store | null = browserStorage()): SavedCustomer | null {
  if (!store) return null;
  try {
    const raw = store.getItem(CUSTOMER_KEY);
    if (!raw) return null;
    const data: unknown = JSON.parse(raw);
    if (typeof data !== "object" || data === null) return null;
    const { name, address } = data as Record<string, unknown>;
    if (typeof name !== "string" || typeof address !== "string") return null;
    if (name.trim() === "" && address.trim() === "") return null;
    return { name, address };
  } catch {
    return null;
  }
}

export function saveCustomer(
  customer: SavedCustomer,
  store: Store | null = browserStorage(),
): void {
  try {
    store?.setItem(
      CUSTOMER_KEY,
      JSON.stringify({ name: customer.name, address: customer.address }),
    );
  } catch {
    // penyimpanan penuh atau ditolak: pesanan tetap bisa dikirim, hanya tidak diingat
  }
}

export function clearCustomer(store: Store | null = browserStorage()): void {
  try {
    store?.removeItem(CUSTOMER_KEY);
  } catch {
    // diabaikan
  }
}
