import { revalidatePath } from "next/cache";
import { getAreaById, getSpotById } from "@/lib/data";
import type { Spot } from "@/lib/types";

/** Refreshes every cached page that can show this spot. */
export async function revalidateSpot(
  spot: Pick<Spot, "slug" | "areaId"> | null,
) {
  revalidatePath("/");
  revalidatePath("/spots");
  if (!spot) return;
  revalidatePath(`/spots/${spot.slug}`);
  const area = await getAreaById(spot.areaId);
  if (area) revalidatePath(`/areas/${area.slug}`);
}

/** After a review write: only the spot page shows the average rating. */
export async function revalidateSpotPage(spotId: number | null) {
  const spot = spotId ? await getSpotById(spotId) : null;
  if (spot) revalidatePath(`/spots/${spot.slug}`);
}
