import Link from "next/link";
import type { Metadata } from "next";
import { getAreas, getSpots } from "@/lib/data";
import { SpotCard, SpotGrid } from "@/components/spot-card";
import { button, container, label, pageY } from "@/components/ui";

export const metadata: Metadata = {
  title: "Study Spots Paris | Find a place to study",
  description: "Find libraries, cafés, and coworking spaces for studying in Paris.",
};

export default async function HomePage() {
  const [spots, areas] = await Promise.all([getSpots(), getAreas()]);
  const areaName = (id: number) => areas.find((area) => area.id === id)?.name;

  return (
    <main className={`${container} ${pageY} animate-paper-in`}>
      <section>
        <p className={`${label} text-red`}>A student field guide · Paris, France</p>
        <div className="mt-6 flex items-end justify-between gap-6">
          <h1 className="font-serif text-hero font-medium text-blue">
            THE STUDY
            <br />
            SPOT LINEUP
          </h1>
          <p className="mb-4 hidden shrink-0 rotate-[9deg] rounded-full border border-red px-4 py-5 text-center text-sm leading-tight font-extrabold text-red sm:block">
            {spots.length} SPOTS
            <br />
            <span className="text-[0.625rem] font-medium">and counting</span>
          </p>
        </div>
        <div className="mt-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <p className="max-w-md font-serif text-lg leading-relaxed text-ink-muted sm:text-xl">
            Every great study session starts with the right setting. Meet your next academic crush.
          </p>
          <Link href="/spots" className={button.secondary}>
            Explore the lineup <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      <div className={`${label} mt-14 flex justify-between gap-4 border-y border-ink py-3 text-ink-muted`}>
        <span>The cast</span>
        <span className="hidden sm:inline">Issue Nº 01 — Paris</span>
        <span>{spots.length} spots</span>
      </div>

      <section aria-label="Study spot lineup">
        <SpotGrid>
          {spots.map((spot, index) => (
            <li key={spot.id}>
              <SpotCard spot={spot} index={index} areaName={areaName(spot.areaId)} />
            </li>
          ))}
        </SpotGrid>
      </section>

      <section className="mt-24 border-t border-ink pt-6 sm:mt-32">
        <p className={`${label} text-red`}>Your next chapter starts here</p>
        <h2 className="mt-4 font-serif text-display font-medium text-blue">
          Find a desk.
          <br />
          Find your focus.
        </h2>
        <Link href="/search" className={`${button.primary} mt-8`}>
          Get a study spot match <span aria-hidden="true">→</span>
        </Link>
      </section>
    </main>
  );
}
