import { describe, expect, it } from "vitest";
import { DEFAULT_OG_IMAGE, pageMetadata } from "./seo";

describe("pageMetadata", () => {
  it("halaman lengkap: judul, canonical, og:url, gambar bawaan, kartu twitter", () => {
    const m = pageMetadata({
      title: "Semua produk",
      description: "Daftar rempah.",
      path: "/produk",
    });
    expect(m.title).toBe("Semua produk");
    expect(m.alternates?.canonical).toBe("/produk");
    expect(m.openGraph).toMatchObject({
      type: "website",
      locale: "id_ID",
      url: "/produk",
      title: "Semua produk | Bumbu Rempah GenZ",
      description: "Daftar rempah.",
      images: [DEFAULT_OG_IMAGE],
    });
    expect(m.twitter).toMatchObject({ card: "summary_large_image" });
  });

  it("tanpa title (beranda): judul bawaan layout dipakai, og:title = nama toko", () => {
    const m = pageMetadata({ description: "x", path: "/" });
    expect(m).not.toHaveProperty("title");
    expect(m.openGraph).toMatchObject({ title: "Bumbu Rempah GenZ" });
  });

  it("tanpa path (layout): tidak mengisi canonical dan og:url", () => {
    const m = pageMetadata({ description: "x" });
    expect(m).not.toHaveProperty("alternates");
    expect(m.openGraph).not.toHaveProperty("url");
  });

  it("image: false (produk dengan opengraph-image sendiri): tanpa gambar bawaan", () => {
    const m = pageMetadata({
      title: "Kunyit",
      description: "x",
      path: "/produk/kunyit",
      image: false,
    });
    expect(m.openGraph).not.toHaveProperty("images");
  });
});
