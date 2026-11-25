import type { CSSProperties } from "react";

type Props = {
  color: string;
  /** Urutan, dipakai untuk jeda animasi `tabur` jika class itu dipasang. */
  index?: number;
  className?: string;
};

/** Gundukan rempah berwarna. Dekoratif, jadi disembunyikan dari pembaca layar. */
export function PigmentDisc({ color, index = 0, className = "" }: Props) {
  const style = { "--p": color, "--i": index } as CSSProperties;
  return (
    <span
      aria-hidden="true"
      className={`pigment block aspect-square rounded-full ${className}`}
      style={style}
    />
  );
}
