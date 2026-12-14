import { expect, test, type Page } from "@playwright/test";

const WA_NUMBER = "6281234567890";
const idr = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;
const digits = (text: string) => Number(text.replace(/\D/g, ""));

/** Tidak ada elemen di <main> yang melewati lebar layar (mis. stepper atau harga terpotong di 360 px). */
async function expectNoHorizontalOverflow(page: Page) {
  const offenders = await page.evaluate(() => {
    const limit = document.documentElement.clientWidth + 1;
    const out: string[] = [];
    if (document.documentElement.scrollWidth > limit) out.push("<html> bisa digeser ke samping");
    for (const el of document.querySelectorAll("main *")) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && (r.right > limit || r.left < -1)) {
        out.push(`${el.tagName.toLowerCase()} "${(el.textContent ?? "").trim().slice(0, 30)}" kanan=${Math.round(r.right)}`);
      }
    }
    return out.slice(0, 5);
  });
  expect(offenders, "elemen melewati lebar layar").toEqual([]);
}

test("checkout: beranda, kategori, detail, keranjang, form, lalu tautan WhatsApp", async ({
  page,
  context,
}) => {
  // wa.me bukan bagian yang kita uji: cukup buktikan URL yang dibuka.
  await context.route("https://wa.me/**", (route) =>
    route.fulfill({ contentType: "text/html", body: "<title>wa.me</title>" }),
  );

  // Beranda -> kategori pertama
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await page.locator('a[href^="/kategori/"]').first().click();
  await expect(page).toHaveURL(/\/kategori\//);
  await expectNoHorizontalOverflow(page);

  // Kategori -> produk pertama yang masih bisa dipesan
  await page
    .locator("main li")
    .filter({ hasNotText: "Stok habis" })
    .locator('a[href^="/produk/"]')
    .first()
    .click();
  await expect(page).toHaveURL(/\/produk\/[^/]+$/);
  const productName = (await page.getByRole("heading", { level: 1 }).innerText()).trim();

  // Detail: pilih ukuran terakhir yang tersedia, jumlah 2
  const variant = page.locator("label").filter({ has: page.locator("input[name=variant]:enabled") }).last();
  const [variantLabel, priceText] = (await variant.innerText()).split("\n");
  const unitPrice = digits(priceText);
  await variant.click();
  await expect(page.getByText(idr(unitPrice), { exact: true }).first()).toBeVisible();
  await page.getByRole("button", { name: "Tambah jumlah" }).click();
  await expect(page.getByText(idr(unitPrice * 2), { exact: true })).toBeVisible();
  await expectNoHorizontalOverflow(page);

  await page.getByRole("button", { name: "Tambah ke keranjang" }).click();
  await expect(page.getByText("Ditambahkan ke keranjang.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Keranjang, 2 item" })).toBeVisible();

  // Keranjang: ubah jumlah jadi 3, lalu muat ulang halaman (keranjang harus bertahan)
  await page.getByRole("link", { name: "Lihat keranjang" }).click();
  await expect(page).toHaveURL(/\/keranjang$/);
  const row = page.locator("main li").filter({ hasText: productName });
  await expect(row).toContainText(`${variantLabel}, ${idr(unitPrice)}`);
  await row.getByRole("button", { name: "Tambah jumlah" }).click();
  await expect(page.getByRole("link", { name: "Keranjang, 3 item" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("link", { name: "Keranjang, 3 item" })).toBeVisible();
  await expect(row.locator("output")).toHaveText("3");
  const total = unitPrice * 3;
  await expect(page.getByText(idr(total), { exact: true })).toHaveCount(2); // baris + total barang
  await expectNoHorizontalOverflow(page);

  // Form: kirim kosong menampilkan error yang jelas
  await page.getByRole("button", { name: "Kirim pesanan lewat WhatsApp" }).click();
  await expect(page.getByText("Isi nama, minimal 2 huruf.")).toBeVisible();
  await expect(page.getByText("Isi alamat lengkap, termasuk kota dan kode pos.")).toBeVisible();

  // Form valid -> tombol berubah jadi tautan wa.me berisi pesan yang benar
  const customer = {
    name: "Sari Wulandari",
    address: "Jl. Melati No. 5, Bandung 40111",
    notes: "Kirim sore & jangan dibanting",
  };
  await page.getByLabel("Nama", { exact: true }).fill(customer.name);
  await page.getByLabel("Alamat pengiriman").fill(customer.address);
  await page.getByLabel(/Catatan/).fill(customer.notes);

  const link = page.getByRole("link", { name: "Kirim pesanan lewat WhatsApp" });
  await expect(link).toBeVisible();
  await expectNoHorizontalOverflow(page);

  const href = (await link.getAttribute("href")) ?? "";
  expect(href.startsWith(`https://wa.me/${WA_NUMBER}?text=`)).toBe(true);
  const text = new URL(href).searchParams.get("text") ?? "";
  // Kode acak: format dicek, nilainya dipakai untuk pesan yang diharapkan.
  const orderCode = text.match(/^Kode pesanan: (\d{6}-[A-Z2-9]{4})$/m)?.[1];
  expect(orderCode, "kode pesanan di pesan").toBeTruthy();

  const expectedMessage = [
    "Halo Bumbu Rempah GenZ, saya mau pesan:",
    `Kode pesanan: ${orderCode}`,
    "",
    `1. ${productName} (${variantLabel}) x3 = ${idr(total)}`,
    "",
    `Total: ${idr(total)}`,
    "",
    `Nama: ${customer.name}`,
    `Alamat: ${customer.address}`,
    `Catatan: ${customer.notes}`,
  ].join("\n");
  expect(text).toBe(expectedMessage);

  // Klik betul-betul membuka tab baru ke URL itu, lalu kode tampil di layar
  const [popup] = await Promise.all([context.waitForEvent("page"), link.click()]);
  expect(popup.url()).toBe(href);
  await expect(page.getByRole("status").filter({ hasText: `Kode pesanan Anda ${orderCode}` })).toBeVisible();
});
