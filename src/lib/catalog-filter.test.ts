import { describe, expect, it } from "vitest";
import { categorySearch, parseCategoryParam } from "./catalog-filter";

const slugs = ["rempah-bubuk", "rempah-utuh"];

describe("parseCategoryParam", () => {
  it("slug yang dikenal dipakai", () => {
    expect(parseCategoryParam("rempah-utuh", slugs)).toBe("rempah-utuh");
  });
  it("kosong, tidak dikenal, atau beda huruf besar jadi null", () => {
    expect(parseCategoryParam(null, slugs)).toBeNull();
    expect(parseCategoryParam("", slugs)).toBeNull();
    expect(parseCategoryParam("hilang", slugs)).toBeNull();
    expect(parseCategoryParam("Rempah-Utuh", slugs)).toBeNull();
  });
});

describe("categorySearch", () => {
  it("menyusun query string", () => {
    expect(categorySearch("rempah-utuh")).toBe("?kategori=rempah-utuh");
  });
  it("tanpa kategori: kosong, bukan '?'", () => {
    expect(categorySearch(null)).toBe("");
  });
  it("bisa dibaca balik", () => {
    const params = new URLSearchParams(categorySearch("rempah-bubuk"));
    expect(parseCategoryParam(params.get("kategori"), slugs)).toBe("rempah-bubuk");
  });
});
