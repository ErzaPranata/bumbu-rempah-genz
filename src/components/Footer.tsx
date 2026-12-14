import Link from "next/link";
import { site } from "@/lib/site";
import { chatUrl } from "@/lib/whatsapp";
import { SpiceArt } from "./SpiceArt";

const link = "tap justify-start font-medium text-ink underline hover:text-pandan";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-garis bg-kertas">
      <div className="wrap grid items-center gap-x-10 gap-y-4 py-8 text-sm text-ink-soft sm:grid-cols-[1fr_auto]">
        <div>
          <p className="font-display text-lg font-bold text-ink">{site.name}</p>
          <p className="mt-1">
            Usaha keluarga sejak 1989, Pasar Kebayoran Lama, Jakarta Selatan.
          </p>
          <nav aria-label="Kaki halaman" className="mt-2 flex flex-wrap gap-x-6">
            <Link href="/produk" className={link}>
              Semua produk
            </Link>
            <Link href="/tentang-kami" className={link}>
              Tentang kami
            </Link>
            {site.whatsappNumber && (
              <a
                href={chatUrl(site.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className={link}
              >
                Tanya lewat WhatsApp
              </a>
            )}
          </nav>
        </div>
        <SpiceArt scene="baris" className="w-64 max-w-full" />
      </div>
    </footer>
  );
}
