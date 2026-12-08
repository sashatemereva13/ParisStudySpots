import Link from "next/link";
import type { Metadata } from "next";
import { getSpots } from "@/lib/data";
import { SpotImage } from "@/components/spot-image";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "All study spots | Study Spots Paris",
  description: "Browse study spots across Paris.",
};

export default async function SpotsPage() {
  const spots = await getSpots();

  return (
    <main className="editorial-page mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <p className="editorial-kicker">The complete cast · Paris</p>
      <h1 className="editorial-title">Study spots in Paris</h1>
      <p className="editorial-lede">Browse libraries, cafés, and coworking spaces where you can study.</p>

      <ul className="editorial-listing mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {spots.map((spot, index) => (
          <li key={spot.id}>
            <Link href={`/spots/${spot.slug}`} className={`editorial-spot-card editorial-tone-${index % 4}`}>
              <span className="editorial-card-number">SPOT Nº {String(index + 1).padStart(2, "0")}</span>
              <span className="editorial-card-art"><SpotImage slug={spot.slug} name={spot.name} className="spot-photo" /></span>
              <span className="editorial-card-type">{spot.type} · {spot.address.split(",").at(-1)?.trim()}</span>
              <h2>{spot.name}</h2>
              <span className="editorial-card-address">{spot.address}</span>
              <span className="editorial-card-hours">{spot.openingHours}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
