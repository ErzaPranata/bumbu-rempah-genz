"use client";

import { MAX_QTY } from "@/lib/limits";

type Props = {
  value: number;
  onChange: (next: number) => void;
  /** Dibaca pembaca layar sebagai nama grup, contoh: "Jumlah Kunyit Bubuk 250 g". */
  label: string;
  min?: number;
  max?: number;
};

export function QtyStepper({
  value,
  onChange,
  label,
  min = 1,
  max = MAX_QTY,
}: Props) {
  const button =
    "grid size-11 place-items-center text-lg hover:text-pandan disabled:text-ink-soft/40 disabled:hover:text-ink-soft/40";

  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex items-center rounded-lg border border-garis-kuat bg-kertas"
    >
      <button
        type="button"
        className={button}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label="Kurangi jumlah"
      >
        −
      </button>
      <output
        className="min-w-8 text-center font-semibold tabular-nums"
        aria-live="polite"
      >
        {value}
      </output>
      <button
        type="button"
        className={button}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Tambah jumlah"
      >
        +
      </button>
    </div>
  );
}
