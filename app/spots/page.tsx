import Link from "next/link";
import type { Metadata } from "next";
import { getAreas, searchSpots } from "@/lib/data";
import { parseId, parseSpotType } from "@/lib/validation";
import { SpotCard, SpotGrid } from "@/components/spot-card";
import { EmptyState, Field, PageIntro, button, container, input, label, pageY, panel } from "@/components/ui";

export const metadata: Metadata = {
  title: "Study spots in Paris | Study Spots Paris",
  description: "Browse and filter libraries, cafés, and coworking spaces across Paris.",
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function SpotsPage({ searchParams }: Props) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const type = parseSpotType(params.type);
  const area = parseId(params.area);
  const [areas, spots] = await Promise.all([getAreas(), searchSpots(q, type, area)]);
  const areaName = (id: number) => areas.find((item) => item.id === id)?.name;

  return (
    <main className={`${container} ${pageY} animate-paper-in`}>
      <PageIntro
        kicker="The Paris study directory"
        title="Find your study spot"
        lede="Search and filter libraries, cafés, and coworking spaces across Paris."
      />

      <form action="/spots" className={`${panel} mt-10 grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto]`}>
        <Field label="Name or address">
          <input type="search" name="q" defaultValue={q} placeholder="e.g. Panthéon" className={input} />
        </Field>
        <Field label="Type">
          <select name="type" defaultValue={type} className={input}>
            <option value="">All types</option>
            <option value="library">Library</option>
            <option value="cafe">Café</option>
            <option value="coworking">Coworking</option>
            <option value="other">Other</option>
          </select>
        </Field>
        <Field label="Arrondissement">
          <select name="area" defaultValue={area} className={input}>
            <option value="">All arrondissements</option>
            {areas.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </Field>
        <button type="submit" className={`${button.primary} sm:col-span-2 lg:col-span-1`}>Apply filters</button>
      </form>

      <p className={`${label} mt-12 text-red`}>{spots.length} {spots.length === 1 ? "spot" : "spots"} found</p>

      {spots.length === 0 ? (
        <EmptyState title="No spots match these filters">
          <p>Try removing a filter or searching a different area.</p>
          <Link href="/spots" className={button.secondary}>Clear all filters</Link>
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
    </main>
  );
}
