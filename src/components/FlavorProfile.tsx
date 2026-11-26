import { Fragment } from "react";
import type { CatalogProduct } from "@/lib/types";
import { PigmentDisc } from "./PigmentDisc";

const LABELS = {
  pedas: "Pedas",
  hangat: "Hangat",
  harum: "Harum",
  manis: "Manis",
  pahit: "Pahit",
} as const;

const MAX = 5;

/**
 * Skala rasa 0 sampai 5 sebagai butir pigmen berwarna rempah itu. Butir terisi
 * dan kosong berbeda bentuk (gundukan vs cincin), bukan hanya warna, dan nilai
 * angkanya dibacakan untuk pembaca layar.
 */
export function FlavorProfile({
  profile,
  pigment,
}: {
  profile: CatalogProduct["profile"];
  pigment: string;
}) {
  if (!profile) return null;
  const rows = (Object.keys(LABELS) as (keyof typeof LABELS)[]).filter(
    (key) => profile[key] !== undefined,
  );
  if (rows.length === 0) return null;

  return (
    <section aria-labelledby="judul-rasa">
      <h2 id="judul-rasa" className="font-semibold">
        Profil rasa
      </h2>
      <dl className="mt-3 grid max-w-xs grid-cols-[4.5rem_1fr] items-center gap-y-2.5">
        {rows.map((key) => {
          const value = profile[key]!;
          return (
            <Fragment key={key}>
              <dt className="text-sm">{LABELS[key]}</dt>
              <dd className="flex items-center gap-1.5">
                <span className="sr-only">
                  {value} dari {MAX}
                </span>
                {Array.from({ length: MAX }, (_, i) =>
                  i < value ? (
                    <PigmentDisc key={i} color={pigment} className="size-4" />
                  ) : (
                    <span
                      key={i}
                      aria-hidden="true"
                      className="size-4 rounded-full border-2 border-garis-kuat"
                    />
                  ),
                )}
              </dd>
            </Fragment>
          );
        })}
      </dl>
    </section>
  );
}
