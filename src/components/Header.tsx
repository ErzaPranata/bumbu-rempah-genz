import Link from "next/link";
import { site } from "@/lib/site";
import { CartLink } from "./CartLink";

export function Header() {
  return (
    <header className="border-b border-garis bg-kertas">
      <div className="wrap flex h-16 items-center justify-between gap-3">
        {/* Nama toko panjang dipotong, nav tidak pernah terdorong keluar layar di 360 px. */}
        <Link
          href="/"
          className="min-w-0 truncate py-2.5 font-display text-xl font-bold tracking-tight"
        >
          {site.name}
        </Link>
        <nav
          aria-label="Utama"
          className="flex shrink-0 items-center font-medium"
        >
          <Link href="/produk" className="tap px-2 hover:text-pandan">
            Produk
          </Link>
          <CartLink />
        </nav>
      </div>
    </header>
  );
}
