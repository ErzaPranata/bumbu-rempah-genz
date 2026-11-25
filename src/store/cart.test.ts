import { afterEach, describe, expect, it, vi } from "vitest";
import { MAX_QTY } from "@/lib/limits";

const KEY = "toko-rempah-cart";

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}

/** Modul baru per tes: dimuat ulang supaya membaca localStorage palsu yang dipasang. */
async function freshStore(storage: unknown) {
  vi.resetModules();
  vi.stubGlobal("localStorage", storage);
  return import("./cart");
}

/** Seperti di aplikasi: keranjang sudah dihidrasi sebelum pembeli menekan tombol. */
async function hydratedStore(storage: unknown) {
  const mod = await freshStore(storage);
  await mod.hydrateCart();
  return mod.useCartStore;
}

const saved = (items: unknown, version = 1) =>
  JSON.stringify({ state: { items }, version });

afterEach(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(globalThis, "localStorage");
  vi.restoreAllMocks();
});

describe("aksi keranjang", () => {
  it("add menambah item baru dan menjumlahkan varian yang sama", async () => {
    const store = await hydratedStore(memoryStorage());
    store.getState().add("a", 2);
    store.getState().add("a");
    store.getState().add("b");
    expect(store.getState().items).toEqual([
      { variantId: "a", qty: 3 },
      { variantId: "b", qty: 1 },
    ]);
  });

  it("jumlah dibatasi 1 sampai MAX_QTY dan dibulatkan ke bawah", async () => {
    const store = await hydratedStore(memoryStorage());
    store.getState().add("a", 500);
    expect(store.getState().items[0].qty).toBe(MAX_QTY);
    store.getState().setQty("a", 0);
    expect(store.getState().items[0].qty).toBe(1);
    store.getState().setQty("a", 2.9);
    expect(store.getState().items[0].qty).toBe(2);
  });

  it("remove dan clear", async () => {
    const store = await hydratedStore(memoryStorage());
    store.getState().add("a");
    store.getState().add("b");
    store.getState().remove("a");
    expect(store.getState().items.map((i) => i.variantId)).toEqual(["b"]);
    store.getState().clear();
    expect(store.getState().items).toEqual([]);
  });
});

describe("penyimpanan", () => {
  it("hanya menyimpan variantId dan qty (tanpa harga, nama, atau flag hydrated)", async () => {
    const storage = memoryStorage();
    const store = await hydratedStore(storage);
    store.getState().add("a", 2);
    expect(JSON.parse(storage.data.get(KEY)!)).toEqual({
      state: { items: [{ variantId: "a", qty: 2 }] },
      version: 1,
    });
  });

  it("hydrateCart membaca keranjang tersimpan dan menandai hydrated", async () => {
    const { useCartStore: store, hydrateCart } = await freshStore(
      memoryStorage({ [KEY]: saved([{ variantId: "a", qty: 4 }]) }),
    );
    expect(store.getState().hydrated).toBe(false);
    expect(store.getState().items).toEqual([]);
    await hydrateCart();
    expect(store.getState().hydrated).toBe(true);
    expect(store.getState().items).toEqual([{ variantId: "a", qty: 4 }]);
  });

  it("hidrasi berulang (React StrictMode) tidak menggandakan jumlah", async () => {
    const { useCartStore: store, hydrateCart } = await freshStore(
      memoryStorage({ [KEY]: saved([{ variantId: "a", qty: 4 }]) }),
    );
    await hydrateCart();
    await hydrateCart();
    expect(store.getState().items).toEqual([{ variantId: "a", qty: 4 }]);
  });

  it("add sebelum hidrasi selesai: keranjang lama tidak terhapus, item baru ikut", async () => {
    const storage = memoryStorage({ [KEY]: saved([{ variantId: "a", qty: 1 }]) });
    const { useCartStore: store, hydrateCart } = await freshStore(storage);

    store.getState().add("baru");
    // Belum boleh menulis: keranjang lama masih utuh di storage.
    expect(JSON.parse(storage.data.get(KEY)!).state.items).toEqual([
      { variantId: "a", qty: 1 },
    ]);

    await hydrateCart();
    const expected = [
      { variantId: "a", qty: 1 },
      { variantId: "baru", qty: 1 },
    ];
    expect(store.getState().items).toEqual(expected);
    // Setelah hidrasi, gabungan ikut disimpan.
    expect(JSON.parse(storage.data.get(KEY)!).state.items).toEqual(expected);
  });
});

describe("data di localStorage rusak", () => {
  it("bukan JSON: keranjang kosong, tidak melempar error, hydrated tetap true", async () => {
    const { useCartStore: store, hydrateCart } = await freshStore(
      memoryStorage({ [KEY]: "{rusak" }),
    );
    await expect(hydrateCart()).resolves.toBeUndefined();
    expect(store.getState().items).toEqual([]);
    expect(store.getState().hydrated).toBe(true);
  });

  it("JSON valid tapi bentuknya salah", async () => {
    for (const raw of [
      saved("abc"),
      saved(null),
      saved({ a: 1 }),
      JSON.stringify({ version: 1 }),
      JSON.stringify(null),
      JSON.stringify([1, 2]),
    ]) {
      const store = await hydratedStore(memoryStorage({ [KEY]: raw }));
      expect(store.getState().items).toEqual([]);
    }
  });

  it("membuang entri tidak valid, membatasi jumlah, menggabungkan dobel", async () => {
    const store = await hydratedStore(
      memoryStorage({
        [KEY]: saved([
          { variantId: "ok", qty: 2 },
          { variantId: 1, qty: 1 },
          { variantId: "", qty: 1 },
          { variantId: "teks", qty: "3" },
          { variantId: "nol", qty: 0 },
          { variantId: "negatif", qty: -2 },
          { variantId: "nan", qty: null },
          { variantId: "besar", qty: 5000 },
          { variantId: "pecahan", qty: 2.7 },
          { variantId: "ok", qty: 9 },
          null,
          "x",
        ]),
      }),
    );
    expect(store.getState().items).toEqual([
      { variantId: "ok", qty: 11 },
      { variantId: "besar", qty: MAX_QTY },
      { variantId: "pecahan", qty: 2 },
    ]);
  });

  it("versi penyimpanan tidak dikenal diabaikan", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const store = await hydratedStore(
      memoryStorage({ [KEY]: saved([{ variantId: "a", qty: 1 }], 99) }),
    );
    expect(store.getState().items).toEqual([]);
  });
});

describe("localStorage tidak bisa dipakai", () => {
  it("akses localStorage melempar SecurityError: keranjang tetap jalan di memori", async () => {
    vi.resetModules();
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      get() {
        throw new DOMException("denied", "SecurityError");
      },
    });
    const { useCartStore: store, hydrateCart } = await import("./cart");
    await expect(hydrateCart()).resolves.toBeUndefined();
    expect(store.getState().hydrated).toBe(true);
    store.getState().add("a", 2);
    expect(store.getState().items).toEqual([{ variantId: "a", qty: 2 }]);
  });

  it("localStorage tidak ada sama sekali", async () => {
    const store = await hydratedStore(undefined);
    expect(store.getState().hydrated).toBe(true);
    store.getState().add("a");
    expect(store.getState().items).toHaveLength(1);
  });

  it("penyimpanan penuh (setItem melempar): add tidak melempar dan state tetap berubah", async () => {
    const full = {
      ...memoryStorage(),
      setItem: () => {
        throw new DOMException("quota", "QuotaExceededError");
      },
    };
    const store = await hydratedStore(full);
    expect(() => store.getState().add("a")).not.toThrow();
    expect(store.getState().items).toEqual([{ variantId: "a", qty: 1 }]);
  });
});
