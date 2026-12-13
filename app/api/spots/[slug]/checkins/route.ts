import { NextResponse } from "next/server";
import { createCheckIn, getSpotBySlug } from "@/lib/data";
import { validateCheckIn } from "@/lib/validation";
import { withErrorHandling } from "@/lib/api";

type Context = { params: Promise<{ slug: string }> };

export const POST = withErrorHandling(async (request: Request, { params }: Context) => {
  const { slug } = await params;
  const body = await request.json().catch(() => null);
  if (body === null) return NextResponse.json({ error: "Malformed JSON body" }, { status: 400 });

  const error = validateCheckIn(body);
  if (Object.keys(error).length) return NextResponse.json({ error: "Validation failed", fields: error }, { status: 422 });

  const spot = await getSpotBySlug(slug);
  if (!spot)
    return NextResponse.json({ error: "Spot not found" }, { status: 404 });
  const checkIn = await createCheckIn(
    spot.id,
    (body as { crowd: "quiet" | "busy" | "full" }).crowd,
  );
  return NextResponse.json(checkIn, { status: 201 });
});
