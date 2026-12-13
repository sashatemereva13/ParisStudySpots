import Link from "next/link";
import type { Spot } from "@/lib/types";
import { SpotImage } from "@/components/spot-image";
import { label, spotTypeLabel } from "@/components/ui";

const tones = ["bg-tone-sky", "bg-tone-rose", "bg-tone-sage", "bg-tone-sand"];

export function SpotCard({
  spot,
  index,
  areaName,
}: {
  spot: Spot;
  index: number;
  areaName?: string;
}) {
  return (
    <Link
      href={`/spots/${spot.slug}`}
      className="group flex h-full flex-col border-t border-ink pt-3"
    >
      <span className={`${label} text-ink-subtle`}>
        Nº {String(index + 1).padStart(2, "0")}
      </span>

      <span className={`relative mt-3 block aspect-[4/3] overflow-hidden ${tones[index % tones.length]}`}>
        <SpotImage
          slug={spot.slug}
          name={spot.name}
          photoUrl={spot.photoUrl}
          className="transition-transform duration-700 ease-out group-hover:scale-[1.035]"
        />
      </span>

      <span className={`${label} mt-4 text-red`}>
        {spotTypeLabel[spot.type]}
        {areaName && <span className="text-ink-subtle"> · {areaName}</span>}
      </span>

      <h2 className="mt-2 flex items-start justify-between gap-3 font-serif text-2xl leading-tight font-medium tracking-tight text-ink transition-colors group-hover:text-blue">
        {spot.name}
        <span aria-hidden="true" className="text-xl text-blue transition-transform group-hover:translate-x-1">
          →
        </span>
      </h2>
      <span className="mt-1 text-sm text-ink-muted">{spot.address}</span>

      <span className="mt-auto pt-4">
        <span className="grid gap-1 border-t border-line pt-3 text-sm text-ink-subtle">
          <span>{spot.openingHours}</span>
          <span>
            Coffee {spot.coffeePrice === null ? "price not listed" : `from €${spot.coffeePrice}`}
          </span>
        </span>
      </span>
    </Link>
  );
}

/** The one grid used for every list of spots. */
export function SpotGrid({ children }: { children: React.ReactNode }) {
  return (
    <ul className="mt-6 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{children}</ul>
  );
}
