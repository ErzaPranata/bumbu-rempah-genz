import { expect, test } from "@playwright/test";

const idr = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;
const digits = (text: string) => Number(text.replace(/\D/g, ""));

test("Pesan sekarang: satu klik dari detail produk ke keranjang dengan pilihan yang sama", async ({
  page,
}) => {
  await page.goto("/produk/kunyit-bubuk");
  const productName = (await page.getByRole("heading", { level: 1 }).innerText()).trim();

  // Ukuran terakhir yang tersedia, jumlah 3
  const variant = page
    .locator("label")
    .filter({ has: page.locator("input[name=variant]:enabled") })
    .last();
  const [variantLabel, priceText] = (await variant.innerText()).split("\n");
  const unitPrice = digits(priceText);
  await variant.click();
  const stepper = page.getByRole("group", { name: /^Jumlah / });
  await stepper.getByRole("button", { name: "Tambah jumlah" }).click();
  await stepper.getByRole("button", { name: "Tambah jumlah" }).click();

  await page.getByRole("link", { name: "Pesan sekarang" }).click();

  // Langsung di keranjang, tanpa langkah "Tambah ke keranjang" terpisah
  await expect(page).toHaveURL(/\/keranjang$/);
  const row = page.locator("main li").filter({ hasText: productName });
  await expect(row).toContainText(`${variantLabel}, ${idr(unitPrice)}`);
  await expect(row.locator("output")).toHaveText("3");
  await expect(page.getByRole("link", { name: "Keranjang, 3 item" })).toBeVisible();
  await expect(page.getByText(idr(unitPrice * 3), { exact: true })).toHaveCount(2);

  // Tombol lama tetap ada dan tidak berpindah halaman
  await page.goBack();
  await page.getByRole("button", { name: "Tambah ke keranjang" }).click();
  await expect(page.getByText("Ditambahkan ke keranjang.")).toBeVisible();
  await expect(page).toHaveURL(/\/produk\/kunyit-bubuk$/);
});
