import { describe, expect, it } from "vitest";
import {
  CUSTOMER_KEY,
  clearCustomer,
  loadCustomer,
  saveCustomer,
} from "./customer-storage";

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}

const sari = { name: "Sari Wulandari", address: "Jl. Melati No. 5, Bandung 40111" };

describe("data pembeli", () => {
  it("simpan lalu muat kembali", () => {
    const s = memoryStorage();
    saveCustomer(sari, s);
    expect(loadCustomer(s)).toEqual(sari);
  });

  it("hanya nama dan alamat yang tersimpan (tanpa catatan atau field lain)", () => {
    const s = memoryStorage();
    saveCustomer({ ...sari, notes: "kirim sore" } as never, s);
    expect(JSON.parse(s.data.get(CUSTOMER_KEY)!)).toEqual(sari);
  });

  it("clear menghapus", () => {
    const s = memoryStorage();
    saveCustomer(sari, s);
    clearCustomer(s);
    expect(loadCustomer(s)).toBeNull();
    expect(s.data.has(CUSTOMER_KEY)).toBe(false);
  });

  it("kosong, rusak, atau salah bentuk jadi null", () => {
    expect(loadCustomer(memoryStorage())).toBeNull();
    for (const raw of [
      "{rusak",
      "null",
      "[]",
      '"teks"',
      "{}",
      JSON.stringify({ name: 1, address: "x" }),
      JSON.stringify({ name: "x" }),
      JSON.stringify({ name: "  ", address: " " }),
    ]) {
      expect(loadCustomer(memoryStorage({ [CUSTOMER_KEY]: raw }))).toBeNull();
    }
  });

  it("salah satu field kosong tetap dimuat (yang lain terisi)", () => {
    const s = memoryStorage({ [CUSTOMER_KEY]: JSON.stringify({ name: "Sari", address: "" }) });
    expect(loadCustomer(s)).toEqual({ name: "Sari", address: "" });
  });

  it("storage mati, penuh, atau melempar error: tidak pernah melempar", () => {
    expect(loadCustomer(null)).toBeNull();
    expect(() => saveCustomer(sari, null)).not.toThrow();
    expect(() => clearCustomer(null)).not.toThrow();
    const rusak = {
      getItem: () => {
        throw new DOMException("denied", "SecurityError");
      },
      setItem: () => {
        throw new DOMException("quota", "QuotaExceededError");
      },
      removeItem: () => {
        throw new DOMException("denied", "SecurityError");
      },
    };
    expect(loadCustomer(rusak)).toBeNull();
    expect(() => saveCustomer(sari, rusak)).not.toThrow();
    expect(() => clearCustomer(rusak)).not.toThrow();
  });

  it("tanpa argumen dan tanpa localStorage (Node): null, tidak melempar", () => {
    expect(loadCustomer()).toBeNull();
    expect(() => saveCustomer(sari)).not.toThrow();
    expect(() => clearCustomer()).not.toThrow();
  });
});
