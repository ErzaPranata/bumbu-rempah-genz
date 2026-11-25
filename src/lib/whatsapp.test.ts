import { describe, expect, it } from "vitest";
import { normalizeWhatsAppNumber } from "./site";
import {
  buildOrderMessage,
  chatUrl,
  orderTotal,
  type OrderLine,
} from "./whatsapp";

const lines: OrderLine[] = [
  { productName: "Kunyit Bubuk", variantLabel: "250 g", qty: 2, unitPrice: 26000 },
  { productName: "Cengkeh", variantLabel: "50 g", qty: 1, unitPrice: 20000 },
];

describe("orderTotal", () => {
  it("menjumlahkan harga satuan x jumlah", () => {
    expect(orderTotal(lines)).toBe(72000);
  });
  it("0 untuk pesanan kosong", () => {
    expect(orderTotal([])).toBe(0);
  });
});

describe("buildOrderMessage", () => {
  const customer = { name: "Sari", address: "Jl. Melati 5, Bandung 40111" };

  it("menyusun pesan lengkap tanpa catatan", () => {
    expect(
      buildOrderMessage({ storeName: "Toko Rempah", lines, customer }),
    ).toBe(
      [
        "Halo Toko Rempah, saya mau pesan:",
        "",
        "1. Kunyit Bubuk (250 g) x2 = Rp 52.000",
        "2. Cengkeh (50 g) x1 = Rp 20.000",
        "",
        "Total: Rp 72.000",
        "",
        "Nama: Sari",
        "Alamat: Jl. Melati 5, Bandung 40111",
      ].join("\n"),
    );
  });

  it("menambah baris Catatan hanya bila diisi", () => {
    const withNotes = buildOrderMessage({
      storeName: "Toko Rempah",
      lines,
      customer: { ...customer, notes: "Kirim sore" },
    });
    expect(withNotes.endsWith("\nCatatan: Kirim sore")).toBe(true);

    const emptyNotes = buildOrderMessage({
      storeName: "Toko Rempah",
      lines,
      customer: { ...customer, notes: "" },
    });
    expect(emptyNotes).not.toContain("Catatan");
  });
});

describe("chatUrl", () => {
  it("tanpa pesan: hanya membuka chat", () => {
    expect(chatUrl("6281234567890")).toBe("https://wa.me/6281234567890");
  });

  it("pesan di-encode dan bisa dibaca balik utuh", () => {
    const message = "Total: Rp 72.000\nNama: A&B #1 100% 😀";
    const url = chatUrl("6281234567890", message);
    expect(url.startsWith("https://wa.me/6281234567890?text=")).toBe(true);
    const text = new URL(url).searchParams.get("text");
    expect(text).toBe(message);
  });
});

describe("normalizeWhatsAppNumber", () => {
  it("0812... menjadi 62812...", () => {
    expect(normalizeWhatsAppNumber("081234567890")).toBe("6281234567890");
  });
  it("membuang +, spasi, dan tanda hubung", () => {
    expect(normalizeWhatsAppNumber("+62 812-3456-7890")).toBe("6281234567890");
  });
  it("format yang sudah benar tidak berubah", () => {
    expect(normalizeWhatsAppNumber("6281234567890")).toBe("6281234567890");
  });
  it("kosong tetap kosong", () => {
    expect(normalizeWhatsAppNumber("")).toBe("");
  });
  it.todo(
    "62 diikuti 0 (mis. 6208123...) belum dinormalkan menjadi 628123...; tunggu keputusan pemilik",
  );
});
