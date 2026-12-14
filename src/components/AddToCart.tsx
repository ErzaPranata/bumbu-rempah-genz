"use client";

import Link from "next/link";
import { useState } from "react";
import { rupiah } from "@/lib/format";
import { MAX_QTY } from "@/lib/limits";
import { pricePer100g, savingsPercent } from "@/lib/product-utils";
import { site } from "@/lib/site";
import { chatUrl } from "@/lib/whatsapp";
import { useCartStore } from "@/store/cart";
import { QtyStepper } from "./QtyStepper";

type VariantOption = {
  id: string;
  label: string;
  price: number;
  grams?: number;
  available: boolean;
};

type Props = {
  productName: string;
  variants: VariantOption[];
  /** false jika produk dimatikan atau semua varian habis. */
  orderable: boolean;
};

export function AddToCart({ productName, variants, orderable }: Props) {
  const add = useCartStore((s) => s.add);
  const [variantId, setVariantId] = useState(
    () => variants.find((v) => v.available)?.id ?? "",
  );
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const selected = variants.find((v) => v.id === variantId);

  if (!orderable || !selected) {
    return (
      <div className="rounded-lg border border-garis bg-kertas p-4">
        <p className="font-semibold text-cabai">Stok sedang habis.</p>
        {site.whatsappNumber && (
          <p className="mt-1">
            <a
              href={chatUrl(site.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="tap -ml-2 justify-start px-2 underline hover:text-pandan"
            >
              Tanya kapan tersedia lagi
            </a>
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="mb-2 font-semibold">Ukuran kemasan</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {variants.map((v) => {
            const per100 = v.available ? pricePer100g(v) : null;
            const saving = savingsPercent(v, variants);
            return (
              <label
                key={v.id}
                className={
                  v.available
                    ? "cursor-pointer"
                    : "cursor-not-allowed opacity-50"
                }
              >
                <input
                  type="radio"
                  name="variant"
                  value={v.id}
                  checked={v.id === variantId}
                  disabled={!v.available}
                  onChange={() => {
                    setVariantId(v.id);
                    setAdded(false);
                  }}
                  className="peer sr-only"
                />
                <span className="block h-full rounded-lg border border-garis-kuat bg-kertas px-3 py-2.5 transition-colors hover:border-pandan peer-checked:border-pandan peer-checked:bg-[color-mix(in_oklab,var(--color-pandan)_10%,var(--color-kertas))] peer-checked:ring-2 peer-checked:ring-pandan peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-pandan">
                  <span className="block font-semibold">{v.label}</span>
                  <span className="block text-sm text-ink-soft">
                    {v.available ? rupiah(v.price) : "Habis"}
                  </span>
                  {per100 !== null && (
                    <span className="mt-1 block text-xs text-ink-soft">
                      {rupiah(per100)} per 100 g
                    </span>
                  )}
                  {saving !== null && (
                    <span className="mt-1.5 inline-block rounded-full bg-kunyit px-2 py-0.5 text-xs font-semibold text-ink">
                      Hemat {saving}%
                    </span>
                  )}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="flex min-h-14 items-center justify-between gap-4">
        <div aria-live="polite">
          <p className="font-display text-3xl font-bold tabular-nums">
            {rupiah(selected.price * qty)}
          </p>
          {qty > 1 && (
            <p className="text-sm text-ink-soft">
              {qty} x {rupiah(selected.price)}
            </p>
          )}
        </div>
        <QtyStepper
          label={`Jumlah ${productName} ${selected.label}`}
          value={qty}
          max={MAX_QTY}
          onChange={(n) => {
            setQty(Math.min(MAX_QTY, Math.max(1, n)));
            setAdded(false);
          }}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {/* Tautan biasa ke keranjang: item ditambahkan di onClick, lalu Next berpindah halaman. */}
        <Link
          href="/keranjang"
          className="btn btn-primary"
          onClick={() => add(selected.id, qty)}
        >
          Pesan sekarang
        </Link>
        <button
          type="button"
          className="btn btn-quiet"
          onClick={() => {
            add(selected.id, qty);
            setAdded(true);
          }}
        >
          Tambah ke keranjang
        </button>
      </div>

      {/* Tinggi tetap 44 px supaya pesan ini muncul tanpa menggeser isi di bawahnya. */}
      <p
        role="status"
        className="flex min-h-11 flex-wrap items-center gap-x-2 text-sm"
      >
        {added && (
          <>
            Ditambahkan ke keranjang.
            <Link href="/keranjang" className="tap font-semibold underline">
              Lihat keranjang
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
