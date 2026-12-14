"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { clearCustomer, loadCustomer, saveCustomer } from "@/lib/customer-storage";
import { site } from "@/lib/site";
import {
  buildOrderMessage,
  createOrderCode,
  chatUrl,
  SOFT_MESSAGE_LIMIT,
  type OrderLine,
} from "@/lib/whatsapp";

const schema = z.object({
  name: z.string().trim().min(2, "Isi nama, minimal 2 huruf."),
  address: z
    .string()
    .trim()
    .min(10, "Isi alamat lengkap, termasuk kota dan kode pos."),
  notes: z.string().trim().max(300, "Catatan maksimal 300 huruf."),
});

type FormValues = z.infer<typeof schema>;

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 text-sm text-cabai">
      {message}
    </p>
  );
}

export function CheckoutForm({ lines }: { lines: OrderLine[] }) {
  const [copied, setCopied] = useState<"idle" | "done" | "failed">("idle");
  // Form ini hanya dirender di browser (CartView menunggu keranjang terbaca dulu),
  // jadi aman membaca localStorage langsung saat pertama tampil.
  const [saved] = useState(() => loadCustomer());
  const [remember, setRemember] = useState(saved !== null);
  const [hasSaved, setHasSaved] = useState(saved !== null);
  // shortcut: satu kode per kunjungan halaman keranjang; mengubah keranjang lalu kirim
  // ulang tanpa memuat ulang memakai kode yang sama. Buat kode baru per kirim bila pemilik keberatan.
  const [orderCode] = useState(() => createOrderCode());
  const [sent, setSent] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      name: saved?.name ?? "",
      address: saved?.address ?? "",
      notes: "",
    },
  });

  const name = useWatch({ control, name: "name" });
  const address = useWatch({ control, name: "address" });
  const notes = useWatch({ control, name: "notes" });

  // Pesan hanya dibuat setelah form valid. Tombol kirim berupa tautan biasa
  // (bukan window.open di handler async), jadi tidak diblokir popup blocker.
  const message = useMemo(() => {
    if (!isValid) return null;
    return buildOrderMessage({
      storeName: site.name,
      orderCode,
      lines,
      customer: {
        name: name.trim(),
        address: address.trim(),
        notes: notes.trim(),
      },
    });
  }, [isValid, orderCode, lines, name, address, notes]);

  if (!site.whatsappNumber) {
    return (
      <p role="alert" className="rounded-lg border border-cabai p-4 text-cabai">
        Nomor WhatsApp toko belum diatur, jadi pesanan belum bisa dikirim.
      </p>
    );
  }

  const tooLong = message !== null && message.length > SOFT_MESSAGE_LIMIT;

  /** Dipanggil saat pembeli menekan tombol kirim, salin, atau buka WhatsApp. */
  function handleSend() {
    setSent(true);
    if (!remember) return;
    saveCustomer({ name: name.trim(), address: address.trim() });
    setHasSaved(true);
  }

  function toggleRemember(next: boolean) {
    setRemember(next);
    if (!next) {
      clearCustomer();
      setHasSaved(false);
    }
  }

  async function copyMessage() {
    handleSend();
    if (!message) return;
    try {
      await navigator.clipboard.writeText(message);
      setCopied("done");
    } catch {
      setCopied("failed");
    }
  }

  return (
    <form
      onSubmit={handleSubmit(() => {
        // Tombol kirim berubah jadi tautan saat form valid. Submit hanya
        // dipakai untuk memunculkan semua pesan error saat form belum valid.
      })}
      noValidate
      className="space-y-4"
    >
      <div>
        <label htmlFor="name" className="mb-1 block font-medium">
          Nama
        </label>
        <input
          id="name"
          autoComplete="name"
          className="field"
          aria-invalid={errors.name ? "true" : "false"}
          aria-describedby={errors.name ? "name-error" : undefined}
          {...register("name")}
        />
        <FieldError id="name-error" message={errors.name?.message} />
      </div>

      <div>
        <label htmlFor="address" className="mb-1 block font-medium">
          Alamat pengiriman
        </label>
        <textarea
          id="address"
          rows={4}
          autoComplete="street-address"
          className="field"
          aria-invalid={errors.address ? "true" : "false"}
          aria-describedby={errors.address ? "address-error" : undefined}
          {...register("address")}
        />
        <FieldError id="address-error" message={errors.address?.message} />
      </div>

      <div>
        <label htmlFor="notes" className="mb-1 block font-medium">
          Catatan <span className="font-normal text-ink-soft">(boleh dikosongkan)</span>
        </label>
        <textarea
          id="notes"
          rows={2}
          className="field"
          aria-invalid={errors.notes ? "true" : "false"}
          aria-describedby={errors.notes ? "notes-error" : undefined}
          {...register("notes")}
        />
        <FieldError id="notes-error" message={errors.notes?.message} />
      </div>

      <div>
        <label className="flex min-h-11 cursor-pointer items-start gap-3 py-1.5">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => toggleRemember(e.target.checked)}
            className="mt-0.5 size-5 shrink-0 accent-pandan"
          />
          <span>
            Ingat nama dan alamat saya di browser ini
            <span className="block text-sm text-ink-soft">
              Dipakai untuk mengisi form pesanan berikutnya. Disimpan saat Anda
              mengirim pesanan, hanya di perangkat ini, dan tidak dikirim ke
              mana pun.
            </span>
          </span>
        </label>
        {hasSaved && (
          <p className="text-sm text-ink-soft" role="status">
            Data tersimpan di browser ini. Hilangkan centang untuk
            menghapusnya.
          </p>
        )}
      </div>

      {message === null && (
        <button type="submit" className="btn btn-primary w-full">
          Kirim pesanan lewat WhatsApp
        </button>
      )}

      {message !== null && !tooLong && (
        <a
          href={chatUrl(site.whatsappNumber, message)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary w-full"
          onClick={handleSend}
        >
          Kirim pesanan lewat WhatsApp
        </a>
      )}

      {message !== null && tooLong && (
        <div className="space-y-3 rounded-lg border border-garis bg-kertas p-4 text-sm">
          <p>
            Pesanan Anda cukup panjang. Salin pesan di bawah, buka WhatsApp,
            lalu tempel di chat.
          </p>
          <textarea
            readOnly
            rows={6}
            value={message}
            className="field font-mono text-xs"
            aria-label="Isi pesan pesanan"
          />
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn btn-quiet" onClick={copyMessage}>
              Salin pesan
            </button>
            <a
              href={chatUrl(site.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
              onClick={handleSend}
            >
              Buka WhatsApp
            </a>
          </div>
          <p role="status">
            {copied === "done" && "Pesan tersalin."}
            {copied === "failed" &&
              "Gagal menyalin. Pilih teks di kotak lalu salin manual."}
          </p>
        </div>
      )}

      {sent && message !== null && (
        <p role="status" className="rounded-lg border border-pandan bg-pandan/10 p-4 text-sm">
          Kode pesanan Anda <strong className="font-semibold">{orderCode}</strong>.
          Pesanan baru sampai ke kami setelah Anda menekan kirim di WhatsApp.
          Sebutkan kode ini bila menanyakan pesanan.
        </p>
      )}
    </form>
  );
}
