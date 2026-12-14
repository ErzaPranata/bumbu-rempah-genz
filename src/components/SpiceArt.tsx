import type { ReactNode } from "react";

/**
 * Ornamen rempah, digambar dari barang yang dijual di toko. Setiap gambar
 * berpusat di (0,0) dengan radius sekitar 50 satuan. Dekoratif: selalu aria-hidden.
 */
const ART = {
  lawang: (
    <>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <g key={deg} transform={`rotate(${deg})`}>
          <path d="M0-4C12-16 12-36 0-51C-12-36-12-16 0-4Z" fill="#7d4329" />
          <path d="M0-14C6-23 5-35 0-43C-5-35-6-23 0-14Z" fill="#47210f" />
          <ellipse cy="-26" rx="3" ry="5.5" fill="#cf9257" />
        </g>
      ))}
      <circle r="7" fill="#5a2c1b" />
    </>
  ),
  cengkeh: (
    <>
      <circle cy="-27" r="12" fill="#a2613c" />
      <path d="M-6-12L-4 44Q0 50 4 44L6-12Z" fill="#5b2e1f" />
      <path
        d="M-6-8C-17-12-22-24-20-33C-11-30-5-24 0-16C5-24 11-30 20-33C22-24 17-12 6-8Z"
        fill="#6f3a26"
      />
    </>
  ),
  kayuManis: (
    <>
      <rect x="-62" y="-13" width="124" height="26" rx="6" fill="#9a5a2e" />
      <path d="M-58-2H54M-40 6H30M-20-8H50" stroke="#74401d" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="60" rx="7" ry="13" fill="#d09a66" />
      <path
        d="M60-9C66-8 66 8 60 8C55 8 55-4 60-4C63-4 63 3 60 3"
        fill="none"
        stroke="#74401d"
        strokeWidth="2"
      />
    </>
  ),
  kapulaga: (
    <>
      <path d="M0-38Q-1-46 4-51" fill="none" stroke="#66703a" strokeWidth="4" strokeLinecap="round" />
      <path d="M0-41C23-28 25 16 0 43C-25 16-23-28 0-41Z" fill="#8f9c4c" />
      <path
        d="M0-38V40M-3-36C-15-16-15 16-3 37M3-36C15-16 15 16 3 37"
        fill="none"
        stroke="#66703a"
        strokeWidth="2"
      />
    </>
  ),
  jahe: (
    <>
      <g fill="#cfa468">
        <ellipse rx="36" ry="18" />
        <ellipse cx="-31" cy="-13" rx="19" ry="13" transform="rotate(28 -31 -13)" />
        <ellipse cx="20" cy="-23" rx="13" ry="20" transform="rotate(14 20 -23)" />
        <ellipse cx="38" cy="9" rx="21" ry="13" transform="rotate(16 38 9)" />
        <ellipse cx="-12" cy="19" rx="13" ry="17" transform="rotate(12 -12 19)" />
      </g>
      <ellipse cx="24" cy="-38" rx="9" ry="5" fill="#f0d79a" transform="rotate(14 24 -38)" />
      <path
        d="M-40-20Q-34-13-38-5M-18-13Q-13-2-18 8M6-14Q11 0 6 15M31-2Q36 8 32 18M12-17Q20-13 29-16M-22 20Q-13 24-3 20"
        fill="none"
        stroke="#a87b40"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </>
  ),
  kunyit: (
    <>
      <circle r="27" fill="#a8742a" />
      <circle r="23" fill="#e6a100" />
      <circle r="14" fill="none" stroke="#c47f00" strokeWidth="2" />
    </>
  ),
  lada: (
    <>
      {[
        [-13, 4],
        [10, -9],
        [13, 14],
      ].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <circle r="10" fill="#3a332e" />
          <path d="M-5-3Q0-7 5-3M-5 3Q0-1 5 3" fill="none" stroke="#6d625a" strokeWidth="1.5" />
        </g>
      ))}
    </>
  ),
} satisfies Record<string, ReactNode>;

type Placement = [kind: keyof typeof ART, x: number, y: number, scale: number, rotate: number];

const SCENES = {
  hero: {
    viewBox: "0 0 480 360",
    items: [
      ["kayuManis", 300, 92, 1.75, -24],
      ["kayuManis", 322, 138, 1.6, -15],
      ["jahe", 150, 255, 1.9, -8],
      ["lawang", 165, 108, 1.55, 12],
      ["kapulaga", 300, 235, 1, 38],
      ["kapulaga", 362, 218, 0.9, -22],
      ["kunyit", 268, 308, 1.2, 0],
      ["kunyit", 322, 315, 0.95, 0],
      ["cengkeh", 420, 285, 1.1, 48],
      ["cengkeh", 385, 318, 0.95, 78],
      ["lawang", 438, 178, 0.7, 30],
      ["cengkeh", 62, 165, 0.95, -32],
      ["lada", 232, 180, 0.8, 0],
      ["lada", 55, 320, 0.7, 70],
      ["lada", 70, 60, 0.65, 130],
    ],
  },
  piring: {
    viewBox: "0 0 240 240",
    items: [
      ["lawang", 122, 112, 1.6, 8],
      ["cengkeh", 52, 182, 0.85, 40],
      ["kapulaga", 190, 190, 0.7, -30],
      ["kunyit", 122, 212, 0.7, 0],
      ["lada", 206, 60, 0.6, 20],
      ["lada", 36, 70, 0.6, 100],
    ],
  },
  baris: {
    viewBox: "0 0 320 100",
    items: [
      ["kunyit", 30, 58, 0.8, 0],
      ["lawang", 85, 46, 0.8, 10],
      ["cengkeh", 138, 55, 0.7, 35],
      ["kayuManis", 205, 50, 0.75, -14],
      ["kapulaga", 270, 48, 0.75, 28],
      ["lada", 302, 78, 0.55, 20],
    ],
  },
} satisfies Record<string, { viewBox: string; items: Placement[] }>;

export function SpiceArt({
  scene,
  className = "",
}: {
  scene: keyof typeof SCENES;
  className?: string;
}) {
  const { viewBox, items } = SCENES[scene];
  return (
    <svg viewBox={viewBox} aria-hidden="true" className={className}>
      {items.map(([kind, x, y, scale, rotate], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
          {ART[kind]}
        </g>
      ))}
    </svg>
  );
}
