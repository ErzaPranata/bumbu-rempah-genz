import { describe, expect, it } from "vitest";
import { pricePer100g, savingsPercent } from "./product-utils";

const v = (price: number, grams?: number, available = true) => ({
  price,
  grams,
  available,
});

describe("pricePer100g", () => {
  it("menghitung dan membulatkan ke rupiah", () => {
    expect(pricePer100g(v(12000, 100))).toBe(12000);
    expect(pricePer100g(v(90000, 1000))).toBe(9000);
    expect(pricePer100g(v(26000, 250))).toBe(10400);
    expect(pricePer100g(v(10000, 30))).toBe(33333);
  });
  it("null tanpa grams", () => {
    expect(pricePer100g(v(12000))).toBeNull();
  });
});

describe("savingsPercent", () => {
  const kunyit = [v(12000, 100), v(26000, 250), v(48000, 500), v(90000, 1000)];

  it("dibanding varian termahal per gram, dibulatkan ke bawah", () => {
    expect(savingsPercent(kunyit[0], kunyit)).toBeNull(); // pembanding sendiri: 0%
    expect(savingsPercent(kunyit[1], kunyit)).toBe(13); // 10.400 vs 12.000 per 100 g
    expect(savingsPercent(kunyit[2], kunyit)).toBe(20);
    expect(savingsPercent(kunyit[3], kunyit)).toBe(25);
  });

  it("di bawah 5% tidak ditampilkan", () => {
    const tipis = [v(10000, 100), v(24000, 250)]; // 4%
    expect(savingsPercent(tipis[1], tipis)).toBeNull();
  });

  it("varian habis tidak dipakai sebagai pembanding dan tidak diberi label", () => {
    const list = [v(15000, 100, false), v(26000, 250), v(48000, 500)];
    expect(savingsPercent(list[0], list)).toBeNull();
    expect(savingsPercent(list[1], list)).toBeNull(); // kini termahal per gram
    expect(savingsPercent(list[2], list)).toBe(7);
  });

  it("varian tanpa grams diabaikan", () => {
    const list = [v(12000, 100), v(30000), v(48000, 500)];
    expect(savingsPercent(list[1], list)).toBeNull();
    expect(savingsPercent(list[2], list)).toBe(20);
  });
});
