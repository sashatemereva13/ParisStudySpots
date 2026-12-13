import Link from "next/link";
import type { Metadata } from "next";
import { getAreas, searchSpots } from "@/lib/data";
import { SpotCard, SpotGrid } from "@/components/spot-card";
import { EmptyState, Field, PageIntro, button, container, input, label, pageY, panel } from "@/components/ui";

export const metadata: Metadata = {
  title: "Find your study fit | Study Spots Paris",
  description: "Choose what matters for your study session and find a matching spot in Paris.",
};

type Props = { searchParams: Promise<{ need?: string; area?: string }> };

const needs = [
  { id: "quiet", label: "A quiet place", description: "Libraries and calm study spaces", types: ["library"] },
  { id: "coffee", label: "Coffee nearby", description: "Cafés and coworking spaces", types: ["cafe", "coworking"] },
  { id: "long-session", label: "Open late", description: "Spots with evening hours", types: ["library", "coworking", "cafe"] },
];

export default async function SearchPage({ searchParams }: Props) {
  const params = await searchParams;
  const [areas, allSpots] = await Promise.all([getAreas(), searchSpots("")]);
  const selectedNeed = needs.find((need) => need.id === params.need);
  const areaId = params.area ? Number(params.area) : undefined;
  const spots = allSpots.filter((spot) =>
    (!selectedNeed || selectedNeed.types.includes(spot.type)) &&
    (!areaId || spot.areaId === areaId) &&
    (selectedNeed?.id !== "long-session" || /(?:1[89]|2[0-3]):/.test(spot.openingHours)),
  );
  const areaName = (id: number) => areas.find((area) => area.id === id)?.name;

  return (
    <main className={`${container} ${pageY} animate-paper-in`}>
      <PageIntro
        kicker="A guided study spot finder"
        title="What does this session need?"
        lede="Pick a study mood and neighborhood to get a focused shortlist."
      />

      <form action="/search" className={`${panel} mt-10 grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto]`}>
        <Field label="Study mood">
          <select name="need" defaultValue={params.need ?? ""} className={input}>
            <option value="">Any kind of session</option>
            {needs.map((need) => <option key={need.id} value={need.id}>{need.label}</option>)}
          </select>
        </Field>
        <Field label="Neighborhood">
          <select name="area" defaultValue={params.area ?? ""} className={input}>
            <option value="">Anywhere in Paris</option>
            {areas.map((area) => <option key={area.id} value={area.id}>{area.name}</option>)}
          </select>
        </Field>
        <button type="submit" className={`${button.primary} sm:col-span-2 lg:col-span-1`}>Find my spots</button>
      </form>

      <p className={`${label} mt-12 text-red`}>{spots.length} {spots.length === 1 ? "match" : "matches"}</p>

      {spots.length === 0 ? (
        <EmptyState title="No matches for this combination">
          <p>Try another mood or choose anywhere in Paris.</p>
          <Link href="/search" className={button.secondary}>Reset finder</Link>
        </EmptyState>
      ) : (
        <SpotGrid>
          {spots.map((spot, index) => (
            <li key={spot.id}>
              <SpotCard spot={spot} index={index} areaName={areaName(spot.areaId)} />
            </li>
          ))}
        </SpotGrid>
      )}

      <p className="mt-16 text-sm text-ink-muted">
        Want to browse every spot and search by name?{" "}
        <Link href="/spots" className={button.link}>Open the full directory</Link>
      </p>
    </main>
  );
}
