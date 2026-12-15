import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAreaById,
  getAreas,
  getPublicReviews,
  getSpotBySlug,
  getSpots,
} from "@/lib/data";
import { CrowdIndicator } from "@/components/crowd-indicator";
import { ReviewsSection } from "@/components/reviews-section";
import { SpotImage } from "@/components/spot-image";
import { SpotOwnerControls } from "@/components/spot-owner-controls";
import {
  BackLink,
  PageIntro,
  container,
  label,
  pageY,
  panel,
  panelTitle,
  spotTypeLabel,
} from "@/components/ui";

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
    getPublicReviews(spot.id),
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
    <main className={`${container} ${pageY} animate-paper-in`}>
      <div className="max-w-4xl">
        <BackLink href="/spots">All spots</BackLink>
        <PageIntro
          kicker={spotTypeLabel[spot.type]}
          title={spot.name}
          lede={spot.address}
        />

        <div className="relative mt-10 aspect-[16/9] overflow-hidden border border-line bg-tone-sand">
          <SpotImage
            slug={spot.slug}
            name={spot.name}
            photoUrl={spot.photoUrl}
            sizes="(max-width: 896px) 100vw, 896px"
          />
        </div>

        <dl className="mt-10 grid gap-6 border-y border-ink py-6 sm:grid-cols-3">
          <div>
            <dt className={`${label} text-red`}>Area</dt>
            <dd className="mt-2 font-medium">
              {area ? (
                <Link
                  href={`/areas/${area.slug}`}
                  className="text-blue underline underline-offset-4 transition-colors hover:text-blue-dark"
                >
                  {area.name}
                </Link>
              ) : (
                "Unknown area"
              )}
            </dd>
          </div>
          <div>
            <dt className={`${label} text-red`}>Opening hours</dt>
            <dd className="mt-2 font-medium">{spot.openingHours}</dd>
          </div>
          <div>
            <dt className={`${label} text-red`}>Coffee price</dt>
            <dd className="mt-2 font-medium">
              {spot.coffeePrice === null
                ? "Not listed"
                : `€${spot.coffeePrice}`}
            </dd>
          </div>
        </dl>

        <SpotOwnerControls spot={spot} areas={areas} />

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <section className={panel}>
            <h2 className={panelTitle}>Student rating</h2>
            {average === null ? (
              <p className="mt-3 text-ink-muted">No ratings yet.</p>
            ) : (
              <div className="mt-3 flex flex-wrap items-baseline gap-3">
                <p className="text-5xl font-bold tracking-tighter text-blue">
                  {average.toFixed(1)}
                  <span className="ml-1 text-base font-medium tracking-normal text-ink-subtle">
                    /5
                  </span>
                </p>
                <p className="text-sm text-ink-muted">
                  Based on {reviews.length}{" "}
                  {reviews.length === 1 ? "review" : "reviews"}
                </p>
              </div>
            )}
          </section>

          <CrowdIndicator slug={spot.slug} />
        </div>

        <ReviewsSection slug={spot.slug} initialReviews={reviews} />
      </div>
    </main>
  );
}
