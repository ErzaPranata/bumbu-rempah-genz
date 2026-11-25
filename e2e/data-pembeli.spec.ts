import { expect, test, type Page } from "@playwright/test";

const KEY = "toko-rempah-pembeli";
const sari = { name: "Sari Wulandari", address: "Jl. Melati No. 5, Bandung 40111" };

const stored = (page: Page) => page.evaluate((k) => localStorage.getItem(k), KEY);

async function openCartWithItem(page: Page) {
  await page.goto("/produk/kunyit-bubuk");
  await page.getByRole("link", { name: "Pesan sekarang" }).click();
  await expect(page).toHaveURL(/\/keranjang$/);
}

test("data pembeli: hanya disimpan bila dicentang, terisi otomatis, hilang bila centang dilepas", async ({
  page,
  context,
}) => {
  await context.route("https://wa.me/**", (route) =>
    route.fulfill({ contentType: "text/html", body: "<title>wa.me</title>" }),
  );
  const nameField = page.getByLabel("Nama", { exact: true });
  const addressField = page.getByLabel("Alamat pengiriman");
  const remember = page.getByRole("checkbox", { name: /Ingat nama dan alamat/ });
  const send = page.getByRole("link", { name: "Kirim pesanan lewat WhatsApp" });

  // 1. Tidak dicentang (bawaan): dikirim, tetapi tidak ada yang disimpan
  await openCartWithItem(page);
  await expect(remember).not.toBeChecked();
  await nameField.fill(sari.name);
  await addressField.fill(sari.address);
  await Promise.all([context.waitForEvent("page"), send.click()]);
  expect(await stored(page)).toBeNull();
  await page.reload();
  await expect(nameField).toHaveValue("");
  await expect(send).toHaveCount(0);

  // 2. Dicentang lalu dikirim: tersimpan (hanya nama dan alamat, tanpa catatan)
  await nameField.fill(sari.name);
  await addressField.fill(sari.address);
  await page.getByLabel(/Catatan/).fill("jangan disimpan");
  await remember.check();
  expect(await stored(page)).toBeNull(); // belum dikirim, belum disimpan
  await Promise.all([context.waitForEvent("page"), send.click()]);
  expect(JSON.parse((await stored(page))!)).toEqual(sari);

  // 3. Kunjungan berikutnya: form terisi, centang aktif, tautan kirim langsung siap
  await page.reload();
  await expect(nameField).toHaveValue(sari.name);
  await expect(addressField).toHaveValue(sari.address);
  await expect(page.getByLabel(/Catatan/)).toHaveValue("");
  await expect(remember).toBeChecked();
  await expect(page.getByText("Data tersimpan di browser ini.")).toBeVisible();
  await expect(send).toBeVisible();
  const text = new URL((await send.getAttribute("href"))!).searchParams.get("text")!;
  expect(text).toContain(`Nama: ${sari.name}`);
  expect(text).toContain(`Alamat: ${sari.address}`);

  // 4. Centang dilepas: data langsung dihapus
  await remember.uncheck();
  expect(await stored(page)).toBeNull();
  await expect(page.getByText("Data tersimpan di browser ini.")).toHaveCount(0);
  await page.reload();
  await expect(nameField).toHaveValue("");
  await expect(remember).not.toBeChecked();
});

test("data pembeli: isi localStorage rusak diabaikan, form tetap kosong dan bisa dipakai", async ({
  page,
}) => {
  await page.addInitScript((k) => localStorage.setItem(k, "{rusak"), KEY);
  await openCartWithItem(page);
  await expect(page.getByLabel("Nama", { exact: true })).toHaveValue("");
  await expect(page.getByRole("checkbox", { name: /Ingat nama dan alamat/ })).not.toBeChecked();
});
