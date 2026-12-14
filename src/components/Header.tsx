import Link from "next/link";
import { site } from "@/lib/site";
import { CartLink } from "./CartLink";

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-garis bg-kertas">
      <div className="wrap flex h-16 items-center justify-between gap-3">
        {/* Nama toko boleh dua baris, selebihnya dipotong; nav tidak pernah terdorong keluar layar di 360 px. */}
        <Link
          href="/"
          className="flex min-h-11 min-w-0 items-center font-display font-bold leading-tight tracking-tight sm:text-xl"
        >
          <span className="line-clamp-2">{site.name}</span>
        </Link>
        <nav
          aria-label="Utama"
          className="flex shrink-0 items-center font-medium"
        >
          <Link href="/produk" className="tap px-2 hover:text-pandan">
            Produk
          </Link>
          {/* Di layar kecil tautan ini ada di footer, supaya nama toko tetap terbaca. */}
          <Link
            href="/tentang-kami"
            className="tap hidden px-2 hover:text-pandan sm:inline-flex"
          >
            Tentang kami
          </Link>
          <CartLink />
        </nav>
      </div>
    </header>
  );
}
