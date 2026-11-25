import Image from "next/image";
import type { CSSProperties } from "react";
import { PigmentDisc } from "./PigmentDisc";

type Props = {
  name: string;
  image: string | null;
  pigment: string;
  sizes: string;
  /** Muat lebih awal (gambar utama di atas lipatan). Pengganti `priority` yang deprecated di Next 16. */
  preload?: boolean;
  /** Stok habis: visual diredupkan dan diberi tanda "Habis". Teks "Stok habis" tetap harus ada di dekatnya. */
  soldOut?: boolean;
};

/**
 * Foto produk, selalu persegi (di-crop) dengan tinggi yang sudah dipesan lewat
 * aspect-square, jadi tidak ada layout shift saat foto dimuat. Jika belum ada
 * foto, tampil gundukan pigmen sebagai pengganti.
 */
export function ProductVisual({
  name,
  image,
  pigment,
  sizes,
  preload,
  soldOut,
}: Props) {
  const dim = soldOut ? "opacity-50 saturate-50" : "";
  return (
    <div
      className="pigment-tile relative aspect-square w-full overflow-hidden rounded-lg"
      style={{ "--p": pigment } as CSSProperties}
    >
      {image ? (
        <Image
          src={image}
          alt={name}
          fill
          sizes={sizes}
          preload={preload}
          className={`object-cover ${dim}`}
        />
      ) : (
        <div className={`absolute inset-0 grid place-items-center ${dim}`}>
          <PigmentDisc color={pigment} className="w-3/5" />
        </div>
      )}
      {soldOut && (
        <span className="badge-habis" aria-hidden="true">
          Habis
        </span>
      )}
    </div>
  );
}
