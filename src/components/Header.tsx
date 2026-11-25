import Link from "next/link";
import { site } from "@/lib/site";
import { CartLink } from "./CartLink";

export function Header() {
  return (
    <header className="border-b border-garis bg-kertas">
      <div className="wrap flex h-16 items-center justify-between">
        <Link
          href="/"
          className="font-display text-xl font-bold tracking-tight"
        >
          {site.name}
        </Link>
        <nav aria-label="Utama" className="flex items-center gap-5 font-medium">
          <Link href="/produk" className="hover:text-pandan">
            Produk
          </Link>
          <CartLink />
        </nav>
      </div>
    </header>
  );
}
