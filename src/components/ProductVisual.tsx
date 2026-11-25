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
};

/** Foto produk. Jika belum ada foto, tampil gundukan pigmen sebagai pengganti. */
export function ProductVisual({ name, image, pigment, sizes, preload }: Props) {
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
          className="object-cover"
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center">
          <PigmentDisc color={pigment} className="w-3/5" />
        </div>
      )}
    </div>
  );
}
