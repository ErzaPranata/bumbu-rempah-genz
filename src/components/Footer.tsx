import { site } from "@/lib/site";
import { chatUrl } from "@/lib/whatsapp";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-garis bg-kertas">
      <div className="wrap flex flex-col gap-1 py-6 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between">
        <p>{site.name}</p>
        {site.whatsappNumber && (
          <a
            href={chatUrl(site.whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className="tap justify-start font-medium text-ink underline hover:text-pandan"
          >
            Tanya lewat WhatsApp
          </a>
        )}
      </div>
    </footer>
  );
}
