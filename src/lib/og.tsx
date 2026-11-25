// Tampilan gambar pratinjau link (Open Graph), dirender oleh `next/og` (satori).
// Dipakai route src/app/produk/[slug]/opengraph-image.tsx dan scripts/make-og-default.tsx.
//
// Batasan satori yang sudah dicoba: foto WebP tidak bisa dimuat (hilang diam-diam)
// dan font bawaan hanya reguler. Karena itu kartu ini memakai lingkaran pigmen,
// bukan foto produk. Setiap elemen dengan anak lebih dari satu wajib display:flex.
import { rupiah } from "./format";

export const OG_SIZE = { width: 1200, height: 630 };

const INK = "#1c2b22";
const INK_SOFT = "#4b5a50";
const PANDAN = "#1f5a3c";
const CABAI = "#b93a24";
const KAPAS = "#f2f4ee";
const KERTAS = "#fbfcf9";

/** Campur dua warna #RRGGBB. `amount` 0..1 = porsi `toward`. */
function mix(hex: string, toward: string, amount: number): string {
  const ch = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  const out = [0, 1, 2].map((i) =>
    Math.round(ch(hex, i) * (1 - amount) + ch(toward, i) * amount)
      .toString(16)
      .padStart(2, "0"),
  );
  return `#${out.join("")}`;
}

/** Gundukan rempah, setara .pigment di globals.css. */
export function Disc({ color, size }: { color: string; size: number }) {
  return (
    <div
      style={{
        display: "flex",
        width: size,
        height: size,
        borderRadius: size,
        backgroundImage: `radial-gradient(circle at 34% 28%, ${mix(color, "#ffffff", 0.45)} 0%, rgba(255,255,255,0) 42%), radial-gradient(circle at 50% 50%, ${mix(color, "#ffffff", 0.08)} 0%, ${color} 55%, ${mix(color, "#000000", 0.28)} 100%)`,
        boxShadow: `0 ${Math.round(size * 0.06)}px ${Math.round(size * 0.08)}px -${Math.round(size * 0.05)}px ${mix(color, "#000000", 0.2)}`,
      }}
    />
  );
}

export function ProductOg(props: {
  storeName: string;
  name: string;
  /** Harga terendah yang tersedia, atau null bila semua habis. */
  price: number | null;
  categories: string[];
  pigment: string;
}) {
  const { storeName, name, price, categories, pigment } = props;
  return (
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        backgroundColor: KAPAS,
        padding: 56,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 518,
          height: 518,
          borderRadius: 32,
          backgroundColor: mix(pigment, KERTAS, 0.86),
        }}
      >
        <Disc color={pigment} size={330} />
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          flex: 1,
          marginLeft: 56,
        }}
      >
        <div style={{ display: "flex", fontSize: 32, color: PANDAN }}>{storeName}</div>
        <div
          style={{
            display: "flex",
            fontSize: name.length > 22 ? 60 : 80,
            lineHeight: 1.05,
            color: INK,
            marginTop: 24,
          }}
        >
          {name}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 40,
            color: price === null ? CABAI : INK_SOFT,
            marginTop: 28,
          }}
        >
          {price === null ? "Stok habis" : `Mulai ${rupiah(price)}`}
        </div>
        <div style={{ display: "flex", fontSize: 28, color: INK_SOFT, marginTop: 20 }}>
          {categories.join(" · ")}
        </div>
      </div>
    </div>
  );
}

export function DefaultOg(props: {
  storeName: string;
  tagline: string;
  pigments: string[];
}) {
  const { storeName, tagline, pigments } = props;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        backgroundColor: KAPAS,
        padding: 72,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            display: "flex",
            fontSize: storeName.length > 18 ? 84 : 112,
            lineHeight: 1.05,
            color: INK,
          }}
        >
          {storeName}
        </div>
        <div style={{ display: "flex", fontSize: 40, color: INK_SOFT, marginTop: 20 }}>
          {tagline}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center" }}>
        {pigments.slice(0, 5).map((color, i) => (
          <div key={i} style={{ display: "flex", marginRight: 36 }}>
            <Disc color={color} size={150} />
          </div>
        ))}
      </div>
    </div>
  );
}
