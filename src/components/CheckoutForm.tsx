"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { site } from "@/lib/site";
import {
  buildOrderMessage,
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

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onChange",
    defaultValues: { name: "", address: "", notes: "" },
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
      lines,
      customer: {
        name: name.trim(),
        address: address.trim(),
        notes: notes.trim(),
      },
    });
  }, [isValid, lines, name, address, notes]);

  if (!site.whatsappNumber) {
    return (
      <p role="alert" className="rounded-lg border border-cabai p-4 text-cabai">
        Nomor WhatsApp toko belum diatur, jadi pesanan belum bisa dikirim.
      </p>
    );
  }

  const tooLong = message !== null && message.length > SOFT_MESSAGE_LIMIT;

  async function copyMessage() {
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
    </form>
  );
}
