"use client";

import Link from "next/link";
import { useMemo } from "react";
import { rupiah } from "@/lib/format";
import { MAX_QTY } from "@/lib/limits";
import type { VariantRef } from "@/lib/types";
import { orderTotal, type OrderLine } from "@/lib/whatsapp";
import { type CartItem, useCartStore } from "@/store/cart";
import { CheckoutForm } from "./CheckoutForm";
import { ProductVisual } from "./ProductVisual";
import { QtyStepper } from "./QtyStepper";
import { SpiceArt } from "./SpiceArt";

type Props = {
  /** Peta variantId -> info varian, dibuat di server dari katalog terbaru. */
  variantIndex: Record<string, VariantRef>;
};

type ResolvedLine = { item: CartItem; ref: VariantRef };
type StaleLine = { item: CartItem; ref: VariantRef | undefined };

export function CartView({ variantIndex }: Props) {
  const hydrated = useCartStore((s) => s.hydrated);
  const items = useCartStore((s) => s.items);
  const setQty = useCartStore((s) => s.setQty);
  const remove = useCartStore((s) => s.remove);
  const clear = useCartStore((s) => s.clear);

  // Harga dan stok selalu dari katalog terbaru, bukan dari yang tersimpan di browser.
  const { orderable, stale } = useMemo(() => {
    const orderable: ResolvedLine[] = [];
    const stale: StaleLine[] = [];
    for (const item of items) {
      const ref = variantIndex[item.variantId];
      if (ref && ref.available) orderable.push({ item, ref });
      else stale.push({ item, ref });
    }
    return { orderable, stale };
  }, [items, variantIndex]);

  const orderLines: OrderLine[] = useMemo(
    () =>
      orderable.map(({ item, ref }) => ({
        productName: ref.productName,
        variantLabel: ref.variantLabel,
        qty: item.qty,
        unitPrice: ref.price,
      })),
    [orderable],
  );

  if (!hydrated) {
    // Kerangka statis (tanpa animasi) setinggi satu baris item, supaya halaman tidak melompat.
    return (
      <div role="status" className="min-h-48">
        <span className="sr-only">Memuat keranjang</span>
        <div
          aria-hidden="true"
          className="flex gap-4 border-y border-garis py-4"
        >
          <div className="size-20 shrink-0 rounded-lg bg-garis/60" />
          <div className="flex-1 space-y-3 pt-1">
            <div className="h-5 w-2/3 rounded bg-garis/60" />
            <div className="h-4 w-1/3 rounded bg-garis/60" />
            <div className="h-11 w-32 rounded-lg bg-garis/60" />
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="panel">
        <SpiceArt scene="baris" className="mb-4 w-full max-w-xs" />
        <p className="font-semibold">Keranjang masih kosong.</p>
        <p className="mt-1 text-ink-soft">
          Pilih rempah dari katalog, lalu tambahkan ke sini.
        </p>
        <Link href="/produk" className="btn btn-primary mt-4">
          Lihat produk
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_22rem]">
      <section aria-labelledby="judul-item" className="min-w-0">
        <h2 id="judul-item" className="sr-only">
          Isi keranjang
        </h2>

        {orderable.length > 0 && (
          <ul className="panel divide-y divide-garis py-0!">
            {orderable.map(({ item, ref }) => (
              <li key={item.variantId} className="flex gap-3 py-4 sm:gap-4">
                <div className="w-16 shrink-0 sm:w-20">
                  <ProductVisual
                    name={ref.productName}
                    image={ref.image}
                    pigment={ref.pigment}
                    sizes="80px"
                  />
                </div>
                {/* Di HP subtotal turun ke bawah tombol, supaya harga satuan dan "Hapus" tidak patah baris. */}
                <div className="min-w-0 flex-1 sm:flex sm:justify-between sm:gap-4">
                  <div className="min-w-0">
                    <Link
                      href={`/produk/${ref.productSlug}`}
                      className="-my-3 block py-3 font-display text-lg font-semibold leading-tight hover:text-pandan"
                    >
                      {ref.productName}
                    </Link>
                    <p className="text-sm text-ink-soft">
                      {ref.variantLabel}, {rupiah(ref.price)}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      <QtyStepper
                        label={`Jumlah ${ref.productName} ${ref.variantLabel}`}
                        value={item.qty}
                        max={MAX_QTY}
                        onChange={(n) => setQty(item.variantId, n)}
                      />
                      <button
                        type="button"
                        className="tap text-sm underline hover:text-cabai"
                        aria-label={`Hapus ${ref.productName} ${ref.variantLabel}`}
                        onClick={() => remove(item.variantId)}
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 font-semibold tabular-nums sm:mt-0">
                    {rupiah(ref.price * item.qty)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}

        {stale.length > 0 && (
          <div className="mt-6 rounded-lg border border-cabai bg-kertas p-4">
            <p className="font-semibold text-cabai">
              {stale.length} item tidak bisa dipesan lagi
            </p>
            <p className="text-sm text-ink-soft">
              Stoknya habis atau produknya sudah tidak dijual. Item ini tidak
              ikut dalam pesanan.
            </p>
            <ul className="mt-3 space-y-2">
              {stale.map(({ item, ref }) => {
                const label = ref
                  ? `${ref.productName} ${ref.variantLabel}`
                  : "Produk yang sudah dihapus";
                return (
                  <li
                    key={item.variantId}
                    className="flex items-center justify-between gap-3"
                  >
                    <span>{label}</span>
                    <button
                      type="button"
                      className="tap text-sm underline hover:text-cabai"
                      aria-label={`Hapus ${label}`}
                      onClick={() => remove(item.variantId)}
                    >
                      Hapus
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <div className="mt-2 flex flex-wrap justify-between gap-x-4">
          <Link
            href="/produk"
            className="tap -ml-2 px-2 text-sm font-medium underline hover:text-pandan"
          >
            Tambah rempah lain
          </Link>
          <button
            type="button"
            className="tap -mr-2 px-2 text-sm underline hover:text-cabai"
            onClick={() => {
              if (window.confirm("Hapus semua isi keranjang?")) clear();
            }}
          >
            Kosongkan keranjang
          </button>
        </div>
      </section>

      <section
        aria-labelledby="judul-pesan"
        className="panel min-w-0 md:self-start"
      >
        <h2 id="judul-pesan" className="section-title">
          Kirim pesanan
        </h2>
        {orderLines.length > 0 ? (
          <>
            <p className="mt-3 flex items-baseline justify-between">
              <span>Total barang</span>
              <span className="font-display text-2xl font-bold tabular-nums">
                {rupiah(orderTotal(orderLines))}
              </span>
            </p>
            <p className="mb-6 mt-1 text-sm text-ink-soft">
              Ongkos kirim belum termasuk. Kami hitung dan konfirmasi lewat
              WhatsApp.
            </p>
            <CheckoutForm lines={orderLines} />
          </>
        ) : (
          <p className="mt-3 text-ink-soft">
            Belum ada item yang bisa dipesan. Pilih produk lain dari katalog.
          </p>
        )}
      </section>
    </div>
  );
}
