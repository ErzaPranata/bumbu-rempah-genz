import { describe, expect, it } from "vitest";
import { buildCatalog, buildVariantIndex, catalog } from "./catalog";

const category = (slug: string, pigment = "#112233") => ({
  slug,
  name: slug,
  pigment,
});

const product = (slug: string, overrides: Record<string, unknown> = {}) => ({
  slug,
  name: slug,
  description: "deskripsi",
  categories: ["bubuk"],
  variants: [{ id: `${slug}-100g`, label: "100 g", price: 10000 }],
  ...overrides,
});

const categories = [category("bubuk"), category("utuh", "#445566")];

describe("buildCatalog: data valid", () => {
  it("memuat kategori dan produk, pigmen produk jatuh ke warna kategori pertama", () => {
    const result = buildCatalog(categories, [
      product("a"),
      product("b", { categories: ["utuh"], pigment: "#AABBCC" }),
    ]);
    expect(result.products.map((p) => p.pigment)).toEqual([
      "#112233",
      "#AABBCC",
    ]);
  });

  it("data contoh di data/*.json lolos validasi", () => {
    expect(catalog.products.length).toBeGreaterThan(0);
  });
});

describe("buildCatalog: data salah", () => {
  it("ID varian dobel antarproduk", () => {
    expect(() =>
      buildCatalog(categories, [
        product("a"),
        product("b", { variants: [{ id: "a-100g", label: "100 g", price: 5000 }] }),
      ]),
    ).toThrow(/ID varian "a-100g" dobel/);
  });

  it("ID varian dobel dalam satu produk", () => {
    expect(() =>
      buildCatalog(categories, [
        product("a", {
          variants: [
            { id: "a-x", label: "100 g", price: 5000 },
            { id: "a-x", label: "250 g", price: 9000 },
          ],
        }),
      ]),
    ).toThrow(/ID varian "a-x" dobel/);
  });

  it("kategori tidak ada di categories.json", () => {
    expect(() =>
      buildCatalog(categories, [product("a", { categories: ["hilang"] })]),
    ).toThrow(/kategori "hilang" tidak ada/);
  });

  it("harga bukan bilangan bulat", () => {
    expect(() =>
      buildCatalog(categories, [
        product("a", { variants: [{ id: "a-1", label: "1", price: 12000.5 }] }),
      ]),
    ).toThrow(/harga harus bilangan bulat/);
  });

  it("harga nol atau negatif", () => {
    for (const price of [0, -100]) {
      expect(() =>
        buildCatalog(categories, [
          product("a", { variants: [{ id: "a-1", label: "1", price }] }),
        ]),
      ).toThrow(/harga harus lebih dari 0/);
    }
  });

  it("harga berupa teks", () => {
    expect(() =>
      buildCatalog(categories, [
        product("a", { variants: [{ id: "a-1", label: "1", price: "12000" }] }),
      ]),
    ).toThrow(/data\/products\.json tidak valid/);
  });

  it("pesan error menyebut produk lewat slug dan field-nya, bukan nomor urut", () => {
    let message = "";
    try {
      buildCatalog(categories, [
        product("a"),
        product("kunyit-bubuk", {
          variants: [
            { id: "k-1", label: "1", price: 5000 },
            { id: "k-2", label: "2", price: 12000.5 },
          ],
        }),
      ]);
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).toContain(
      '- produk "kunyit-bubuk", variants ke-2 > price: harga harus bilangan bulat',
    );
  });

  it("kategori salah ditunjuk lewat slug juga", () => {
    expect(() =>
      buildCatalog([{ slug: "bubuk", name: "", pigment: "#112233" }], []),
    ).toThrow(/- kategori "bubuk", name:/);
  });

  it("slug produk dobel", () => {
    expect(() =>
      buildCatalog(categories, [product("a"), product("a")]),
    ).toThrow(/Slug produk dobel: "a"/);
  });

  it("slug kategori dobel", () => {
    expect(() =>
      buildCatalog([category("bubuk"), category("bubuk")], [product("a")]),
    ).toThrow(/slug kategori yang dobel/);
  });

  it("label varian dobel dalam satu produk", () => {
    expect(() =>
      buildCatalog(categories, [
        product("a", {
          variants: [
            { id: "a-1", label: "100 g", price: 5000 },
            { id: "a-2", label: "100 g", price: 9000 },
          ],
        }),
      ]),
    ).toThrow(/label varian yang dobel/);
  });

  it("slug bukan huruf kecil dan tanda hubung", () => {
    expect(() =>
      buildCatalog(categories, [product("Kunyit Bubuk")]),
    ).toThrow(/data\/products\.json tidak valid/);
  });

  it("produk tanpa varian", () => {
    expect(() =>
      buildCatalog(categories, [product("a", { variants: [] })]),
    ).toThrow(/data\/products\.json tidak valid/);
  });

  it("berat (grams) desimal atau nol ditolak", () => {
    expect(() =>
      buildCatalog(categories, [
        product("a", { variants: [{ id: "a-1", label: "1", price: 1000, grams: 2.5 }] }),
      ]),
    ).toThrow(/variants ke-1 > grams: berat harus bilangan bulat/);
    expect(() =>
      buildCatalog(categories, [
        product("a", { variants: [{ id: "a-1", label: "1", price: 1000, grams: 0 }] }),
      ]),
    ).toThrow(/berat harus lebih dari 0/);
  });

  it("profil rasa: nilai di luar 0 sampai 5 dan nama rasa salah ketik ditolak", () => {
    expect(() =>
      buildCatalog(categories, [product("a", { profile: { pedas: 6 } })]),
    ).toThrow(/profile > pedas: nilai rasa paling besar 5/);
    expect(() =>
      buildCatalog(categories, [product("a", { profile: { pedes: 3 } })]),
    ).toThrow(/produk "a", profile: .*pedes/);
  });

  it("profil rasa dan grams yang benar diterima", () => {
    const { products } = buildCatalog(categories, [
      product("a", {
        profile: { pedas: 0, harum: 5 },
        variants: [{ id: "a-1", label: "1 kg", price: 90000, grams: 1000 }],
      }),
    ]);
    expect(products[0].profile).toEqual({ pedas: 0, harum: 5 });
    expect(products[0].variants[0].grams).toBe(1000);
  });

  it("melaporkan semua masalah sekaligus", () => {
    let message = "";
    try {
      buildCatalog(categories, [
        product("a", { categories: ["hilang"] }),
        product("b", { variants: [{ id: "a-100g", label: "1", price: 1 }] }),
      ]);
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).toMatch(/kategori "hilang" tidak ada/);
    expect(message).toMatch(/ID varian "a-100g" dobel/);
  });
});

describe("buildVariantIndex", () => {
  it("varian habis atau produk dimatikan ditandai tidak tersedia", () => {
    const { products } = buildCatalog(categories, [
      product("a", {
        variants: [
          { id: "a-1", label: "1", price: 1000 },
          { id: "a-2", label: "2", price: 2000, available: false },
        ],
      }),
      product("b", { available: false }),
    ]);
    const index = buildVariantIndex(products);
    expect(index["a-1"].available).toBe(true);
    expect(index["a-2"].available).toBe(false);
    expect(index["b-100g"].available).toBe(false);
    expect(index["a-1"]).toMatchObject({ price: 1000, productSlug: "a" });
    expect(index["tidak-ada"]).toBeUndefined();
  });
});
