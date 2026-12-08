import Link from "next/link";
import type { Metadata } from "next";
import { searchSpots } from "@/lib/data";
import { SpotImage } from "@/components/spot-image";

export const metadata: Metadata = {
  title: "Search study spots | Study Spots Paris",
  description: "Search for places to study in Paris.",
};

type SearchPageProps = {
  searchParams: Promise<{
    q?: string;
    type?: string;
  }>;
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q = "", type = "" } = await searchParams;
  const results = await searchSpots(q, type || undefined);

  return (
    <main className="editorial-page mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <p className="editorial-kicker">The Paris study directory</p>
      <h1 className="editorial-title">Find your study spot</h1>
      <p className="editorial-lede">Search by neighborhood, name, or the mood you need today.</p>

      <form action="/search" className="editorial-search mt-7 flex flex-wrap gap-3">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search by name or address"
          className="min-w-64 flex-1 rounded-md border border-stone-300 px-4 py-3"
        />

        <select
          name="type"
          defaultValue={type}
          className="rounded-md border border-stone-300 px-4 py-2"
        >
          <option value="">All types</option>
          <option value="library">Library</option>
          <option value="cafe">Café</option>
          <option value="coworking">Coworking</option>
          <option value="other">Other</option>
        </select>

        <button
          type="submit"
          className="rounded-md bg-stone-900 px-5 py-2 font-medium text-white"
        >
          Search
        </button>
      </form>

      <p className="editorial-result-count mt-6">
        {results.length} {results.length === 1 ? "spot" : "spots"} found
      </p>

      {results.length === 0 ? (
        <p className="mt-4 text-stone-600">No spots match your search.</p>
      ) : (
        <ul className="editorial-listing mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((spot, index) => (
            <li key={spot.id}><Link href={`/spots/${spot.slug}`} className={`editorial-spot-card editorial-tone-${index % 4}`}>
              <span className="editorial-card-number">MATCH Nº {String(index + 1).padStart(2, "0")}</span>
              <span className="editorial-card-art"><SpotImage slug={spot.slug} name={spot.name} className="spot-photo" /></span>
              <span className="editorial-card-type">{spot.type} · {spot.address.split(",").at(-1)?.trim()}</span>
              <h2>{spot.name}</h2><span className="editorial-card-address">{spot.address}</span>
              <span className="editorial-card-hours">{spot.openingHours}</span>
            </Link></li>
          ))}
        </ul>
      )}
    </main>
  );
}
