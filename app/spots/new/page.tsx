import type { Metadata } from "next";
import { getAreas } from "@/lib/data";
import { NewSpotForm } from "@/components/new-spot-form";

export const metadata: Metadata = {
  title: "Suggest a spot | Study Spots Paris",
  description: "Suggest a place in Paris where students can study.",
};

export default async function NewSpotPage() {
  const areas = await getAreas();
  return (
    <main className="editorial-page mx-auto w-full max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
      <p className="editorial-kicker">Join the directory</p>
      <h1 className="editorial-title">
        Suggest a study spot
      </h1>
      <p className="mt-3 text-stone-600">
        Suggest a place in Paris where students can study.
      </p>
      <NewSpotForm areas={areas} />
    </main>
  );
}
