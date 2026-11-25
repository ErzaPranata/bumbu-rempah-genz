import { describe, expect, it } from "vitest";
import { rupiah } from "./format";

describe("rupiah", () => {
  it("memakai titik ribuan dan spasi biasa", () => {
    expect(rupiah(12000)).toBe("Rp 12.000");
    expect(rupiah(1500000)).toBe("Rp 1.500.000");
    expect(rupiah(0)).toBe("Rp 0");
  });

  it("tidak mengandung non-breaking space (aman untuk pesan WhatsApp)", () => {
    expect(rupiah(90000)).not.toContain(" ");
  });
});
