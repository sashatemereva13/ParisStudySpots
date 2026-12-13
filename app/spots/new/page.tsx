import type { Metadata } from "next";
import { getAreas } from "@/lib/data";
import { NewSpotForm } from "@/components/new-spot-form";
import { PageIntro, container, pageY } from "@/components/ui";

export const metadata: Metadata = {
  title: "Suggest a spot | Study Spots Paris",
  description: "Suggest a place in Paris where students can study.",
};

export default async function NewSpotPage() {
  const areas = await getAreas();
  return (
    <main className={`${container} ${pageY} animate-paper-in`}>
      <div className="max-w-2xl">
        <PageIntro
          kicker="Join the directory"
          title="Suggest a study spot"
          lede="Know a place in Paris where students can study? Add it to the guide."
        />
        <NewSpotForm areas={areas} />
      </div>
    </main>
  );
}
