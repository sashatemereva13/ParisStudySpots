import { NextResponse } from "next/server";
import { createSpot, getAreaById } from "@/lib/data";
import { validateSpot } from "@/lib/validation";
import { revalidateSpot } from "@/lib/revalidate";
import { withErrorHandling } from "@/lib/api";

export const POST = withErrorHandling(async (request: Request) => {
  const body = await request.json().catch(() => null);
  if (body === null) return NextResponse.json({ error: "Malformed JSON body" }, { status: 400 });
  const error = validateSpot(body);
  if (Object.keys(error).length) return NextResponse.json({ error: "Validation failed", fields: error }, { status: 422 });
  const input = body as {
    name: string;
    areaId: number;
    type: "library" | "cafe" | "coworking" | "other";
    address: string;
    openingHours: string;
    coffeePrice?: number | null;
  };
  if (!(await getAreaById(input.areaId)))
    return NextResponse.json({ error: "Validation failed", fields: { areaId: "Area not found." } }, { status: 422 });
  const spot = await createSpot({
    ...input,
    coffeePrice: input.coffeePrice ?? null,
  });
  if (!spot)
    return NextResponse.json(
      {
        error: "A spot with that name already exists, or its slug is invalid.",
      },
      { status: 409 },
    );
  await revalidateSpot(spot.spot);
  return NextResponse.json({ ...spot.spot, editToken: spot.editToken }, { status: 201 });
});
