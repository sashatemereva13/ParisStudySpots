import Link from "next/link";
import type { Metadata } from "next";
import { getAreas, searchSpots } from "@/lib/data";
import { SpotImage } from "@/components/spot-image";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Study spots in Paris | Study Spots Paris",
  description: "Browse and filter libraries, cafés, and coworking spaces across Paris.",
};

type Props = { searchParams: Promise<{ q?: string; type?: string; area?: string; coffee?: string }> };

export default async function SpotsPage({ searchParams }: Props) {
  const params = await searchParams;
  const q = params.q ?? "";
  const type = params.type ?? "";
  const area = params.area ?? "";
  const coffee = params.coffee === "yes";
  const [areas, spots] = await Promise.all([getAreas(), searchSpots(q, type || undefined, area ? Number(area) : undefined, coffee)]);

  return (
    <main className="editorial-page mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <p className="editorial-kicker">The Paris study directory</p>
      <h1 className="editorial-title">Find your study spot</h1>
      <p className="editorial-lede">Search and filter libraries, cafés, and coworking spaces across Paris.</p>
      <form action="/spots" className="editorial-search mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input type="search" name="q" defaultValue={q} placeholder="Name or address" className="rounded-md border border-stone-300 px-4 py-3" />
        <select name="type" defaultValue={type} className="rounded-md border border-stone-300 px-4 py-2"><option value="">All types</option><option value="library">Library</option><option value="cafe">Café</option><option value="coworking">Coworking</option><option value="other">Other</option></select>
        <select name="area" defaultValue={area} className="rounded-md border border-stone-300 px-4 py-2"><option value="">All arrondissements</option>{areas.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
        <label className="flex items-center gap-2 rounded-md border border-stone-300 px-3"><input type="checkbox" name="coffee" value="yes" defaultChecked={coffee} /> Coffee price listed</label>
        <button type="submit" className="rounded-md bg-stone-900 px-5 py-2 font-medium text-white">Apply filters</button>
      </form>
      <p className="editorial-result-count mt-6">{spots.length} {spots.length === 1 ? "spot" : "spots"} found</p>
      {spots.length === 0 ? <p className="mt-4 text-stone-600">No spots match these filters.</p> : <ul className="editorial-listing mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{spots.map((spot, index) => <li key={spot.id}><Link href={`/spots/${spot.slug}`} className={`editorial-spot-card editorial-tone-${index % 4}`}><span className="editorial-card-number">SPOT Nº {String(index + 1).padStart(2, "0")}</span><span className="editorial-card-art"><SpotImage slug={spot.slug} name={spot.name} className="spot-photo" /></span><span className="editorial-card-type">{spot.type} · {spot.address.split(",").at(-1)?.trim()}</span><h2>{spot.name}</h2><span className="editorial-card-address">{spot.address}</span><span className="editorial-card-hours">{spot.openingHours}</span></Link></li>)}</ul>}
    </main>
  );
}
