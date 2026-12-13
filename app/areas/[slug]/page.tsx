import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAreas, getAreaBySlug, getSpotsByArea } from "@/lib/data";
import { SpotCard, SpotGrid } from "@/components/spot-card";
import { BackLink, EmptyState, PageIntro, container, pageY } from "@/components/ui";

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
    <main className={`${container} ${pageY} animate-paper-in`}>
      <BackLink href="/spots">All spots</BackLink>
      <PageIntro kicker="Neighborhood edition" title={`Study spots in ${area.name}`} />

      {spots.length === 0 ? (
        <EmptyState title="Nothing listed here yet">
          <p>No study spots are listed in this area yet.</p>
        </EmptyState>
      ) : (
        <div className="mt-10">
          <SpotGrid>
            {spots.map((spot, index) => (
              <li key={spot.id}>
                <SpotCard spot={spot} index={index} areaName={area.name} />
              </li>
            ))}
          </SpotGrid>
        </div>
      )}
    </main>
  );
}
