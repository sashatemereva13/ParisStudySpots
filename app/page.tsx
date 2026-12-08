import Link from "next/link";
import type { Metadata } from "next";
import { getSpots } from "@/lib/data";
import { SpotImage } from "@/components/spot-image";

export const metadata: Metadata = {
  title: "Study Spots Paris | Find a place to study",
  description: "Find libraries, cafés, and coworking spaces for studying in Paris.",
};

const looks: Record<string, { number: string; note: string; mood: string }> = {
  library: { number: "01", note: "THE QUIET ICON", mood: "Look 01 · deep focus" },
  cafe: { number: "02", note: "THE SOCIAL STUDY", mood: "Look 02 · coffee & notes" },
  coworking: { number: "03", note: "THE CREATIVE", mood: "Look 03 · all day energy" },
  other: { number: "04", note: "THE WILD CARD", mood: "Look 04 · your own rhythm" },
};

export default async function HomePage() {
  const spots = await getSpots();

  return (
    <main className="runway-home mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 sm:py-16">
      <section className="runway-intro">
        <p className="runway-eyebrow">A student field guide · Paris, France</p>
        <div className="runway-heading-row">
          <h1>THE STUDY<br />SPOT LINEUP</h1>
          <p className="runway-stamp">10 SPOTS<br /><span>and counting</span></p>
        </div>
        <div className="runway-intro-bottom">
          <p>Every great study session starts with the right setting. Meet your next academic crush.</p>
          <Link href="/spots" className="runway-cta">Explore the lineup <span aria-hidden="true">↗</span></Link>
        </div>
      </section>

      <div className="runway-rule"><span>THE CAST</span><span>ISSUE Nº 01 — PARIS</span><span>2026</span></div>

      <section aria-label="Study spot lineup" className="runway-grid">
        {spots.map((spot, index) => {
          const look = looks[spot.type] ?? looks.other;
          return (
            <Link href={`/spots/${spot.slug}`} className={`runway-card runway-card-${index % 4}`} key={spot.id}>
              <div className="runway-card-top"><span>{look.mood}</span><span>{look.number} / {String(spots.length).padStart(2, "0")}</span></div>
              <div className="runway-portrait" aria-hidden="true">
                <SpotImage slug={spot.slug} name={spot.name} className="spot-photo" />
              </div>
              <div className="runway-card-info">
                <div><p>{look.note} <span>· {spot.address.split(",").at(-1)?.trim()}</span></p><h2>{spot.name}</h2></div>
                <span className="runway-arrow" aria-hidden="true">↗</span>
              </div>
              <div className="runway-card-meta"><span>{spot.type}</span><span>{spot.openingHours}</span></div>
            </Link>
          );
        })}
      </section>

      <section className="runway-afterword">
        <p>YOUR NEXT CHAPTER STARTS HERE</p>
        <h2>Find a desk.<br />Find your focus.</h2>
        <Link href="/search" className="runway-cta">Find your study spot <span aria-hidden="true">↗</span></Link>
      </section>
    </main>
  );
}
