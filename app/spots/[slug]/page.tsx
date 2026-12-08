import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAreaById, getAreas, getReviews, getSpotBySlug, getSpots } from "@/lib/data";
import { CrowdIndicator } from "@/components/crowd-indicator";
import { ReviewsSection } from "@/components/reviews-section";
import { SpotImage } from "@/components/spot-image";
import { SpotOwnerControls } from "@/components/spot-owner-controls";

export const revalidate = 60;

export async function generateStaticParams() {
  const spots = await getSpots();
  return spots.map((spot) => ({ slug: spot.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const spot = await getSpotBySlug(slug);

  if (!spot) {
    return { title: "Spot not found | Study Spots Paris" };
  }

  const description = `${spot.name} is a ${spot.type} study spot at ${spot.address}.`;

  return {
    title: `${spot.name} | Study Spots Paris`,
    description,
    openGraph: {
      title: spot.name,
      description,
    },
  };
}

export default async function SpotPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const spot = await getSpotBySlug(slug);

  if (!spot) {
    notFound();
  }

  const [area, reviews, areas] = await Promise.all([
    getAreaById(spot.areaId),
    getReviews(spot.id),
    getAreas(),
  ]);
  const average = reviews.length
    ? reviews.reduce(
        (sum, review) =>
          sum + review.wifi + review.outlets + review.noise + review.comfort,
        0,
      ) /
      (reviews.length * 4)
    : null;

  return (
    <main className="editorial-page spot-detail mx-auto w-full max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <Link
        href="/spots"
        className="text-sm text-stone-600 hover:text-stone-900"
      >
        ← All spots
      </Link>

      <p className="editorial-kicker mt-8">
        {spot.type}
      </p>
      <h1 className="editorial-title">{spot.name}</h1>
      <p className="editorial-lede">{spot.address}</p>
      <SpotOwnerControls spot={spot} areas={areas} />
      <div className="spot-detail-photo"><SpotImage slug={spot.slug} name={spot.name} className="spot-photo" /></div>

      <dl className="spot-facts mt-8 grid gap-4 sm:grid-cols-3">
        <div>
          <dt className="text-sm text-stone-500">Area</dt>
          <dd className="mt-1 font-medium text-stone-900">
            {area ? (
              <Link
                href={`/areas/${area.slug}`}
                className="underline underline-offset-4"
              >
                {area.name}
              </Link>
            ) : (
              "Unknown area"
            )}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-stone-500">Opening hours</dt>
          <dd className="mt-1 font-medium text-stone-900">
            {spot.openingHours}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-stone-500">Coffee price</dt>
          <dd className="mt-1 font-medium text-stone-900">
            {spot.coffeePrice === null
              ? "Not available"
              : `€${spot.coffeePrice}`}
          </dd>
        </div>
      </dl>

      <section className="spot-rating mt-8">
        <h2 className="font-semibold text-stone-900">Student rating</h2>
        <p className="mt-2 text-stone-600">
          {average === null
            ? "No ratings yet."
            : `${average.toFixed(1)} / 5 from ${reviews.length} ${reviews.length === 1 ? "review" : "reviews"}`}
        </p>
      </section>

      <CrowdIndicator slug={spot.slug} />

      <ReviewsSection slug={spot.slug} />
    </main>
  );
}
