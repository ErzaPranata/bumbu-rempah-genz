import { expect, test, type Page } from "@playwright/test";

const count = async (page: Page) =>
  Number((await page.getByText(/^\d+ produk$/).innerText()).split(" ")[0]);

const filterButtons = (page: Page) =>
  page.getByRole("group", { name: "Filter kategori" }).getByRole("button");

test("filter kategori tersimpan di URL, bertahan setelah Kembali dan muat ulang", async ({
  page,
}) => {
  await page.goto("/produk");
  const total = await count(page);
  await expect(filterButtons(page).first()).toHaveAttribute("aria-pressed", "true");
  expect(new URL(page.url()).search).toBe("");

  // Pilih kategori pertama (setelah "Semua"): alamat berubah, daftar menyempit
  const chip = filterButtons(page).nth(1);
  const chipName = (await chip.innerText()).trim();
  await chip.click();
  await expect(page).toHaveURL(/\/produk\?kategori=[a-z0-9-]+$/);
  await expect(chip).toHaveAttribute("aria-pressed", "true");
  const filtered = await count(page);
  expect(filtered).toBeGreaterThan(0);
  expect(filtered).toBeLessThanOrEqual(total);
  const filteredUrl = page.url();

  // Buka produk, lalu Kembali: filter masih ada
  await page.locator('main a[href^="/produk/"]').first().click();
  await expect(page).toHaveURL(/\/produk\/[^/?]+$/);
  await page.goBack();
  await expect(page).toHaveURL(filteredUrl);
  await expect(page.getByRole("button", { name: chipName })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(await count(page)).toBe(filtered);

  // Muat ulang dan buka langsung dari alamat yang dibagikan
  await page.reload();
  await expect(page.getByRole("button", { name: chipName })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(await count(page)).toBe(filtered);

  // "Semua" membersihkan alamat
  await filterButtons(page).first().click();
  expect(new URL(page.url()).search).toBe("");
  expect(await count(page)).toBe(total);

  // Kategori yang tidak ada diabaikan
  await page.goto("/produk?kategori=tidak-ada");
  await expect(filterButtons(page).first()).toHaveAttribute("aria-pressed", "true");
  expect(await count(page)).toBe(total);
});
