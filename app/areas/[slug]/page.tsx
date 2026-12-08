import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAreas, getAreaBySlug, getSpotsByArea } from "@/lib/data";
import { SpotImage } from "@/components/spot-image";

export const revalidate = 60;

export async function generateStaticParams() {
  const areas = await getAreas();
  return areas.map((area) => ({ slug: area.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const area = await getAreaBySlug(slug);
  return {
    title: area
      ? `Study spots in ${area.name} | Study Spots Paris`
      : "Area not found | Study Spots Paris",
  };
}

export default async function AreaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const area = await getAreaBySlug(slug);

  if (!area) {
    notFound();
  }

  const spots = await getSpotsByArea(area.id);

  return (
    <main className="editorial-page mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <Link
        href="/spots"
        className="text-sm text-stone-600 hover:text-stone-900"
      >
        ← All spots
      </Link>

      <p className="editorial-kicker mt-6">Neighborhood edition</p>
      <h1 className="editorial-title">
        Study spots in {area.name}
      </h1>

      {spots.length === 0 ? (
        <p className="mt-4 text-stone-600">
          No study spots are listed in this area yet.
        </p>
      ) : (
        <ul className="editorial-listing mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {spots.map((spot, index) => (
            <li key={spot.id}>
              <Link
                href={`/spots/${spot.slug}`}
                className={`editorial-spot-card editorial-tone-${index % 4}`}
              >
                <span className="editorial-card-number">LOCAL PICK Nº {String(index + 1).padStart(2, "0")}</span>
                <span className="editorial-card-art"><SpotImage slug={spot.slug} name={spot.name} className="spot-photo" /></span>
                <span className="editorial-card-type">{spot.type} · {spot.address.split(",").at(-1)?.trim()}</span>
                <h2>{spot.name}</h2><span className="editorial-card-address">{spot.address}</span>
                <span className="editorial-card-hours">{spot.openingHours}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
