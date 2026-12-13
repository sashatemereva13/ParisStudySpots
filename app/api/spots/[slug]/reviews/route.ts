import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createReview, getPublicReviews, getSpotBySlug } from "@/lib/data";
import { validateReview } from "@/lib/validation";
import { withErrorHandling } from "@/lib/api";

type Context = { params: Promise<{ slug: string }> };

export const GET = withErrorHandling(async (_request: Request, { params }: Context) => {
  const { slug } = await params;
  const spot = await getSpotBySlug(slug);
  if (!spot)
    return NextResponse.json({ error: "Spot not found" }, { status: 404 });
  return NextResponse.json(await getPublicReviews(spot.id));
});

export const POST = withErrorHandling(async (request: Request, { params }: Context) => {
  const { slug } = await params;
  const body = await request.json().catch(() => null);
  if (body === null) return NextResponse.json({ error: "Malformed JSON body" }, { status: 400 });
  const error = validateReview(body);
  if (Object.keys(error).length) return NextResponse.json({ error: "Validation failed", fields: error }, { status: 422 });
  const spot = await getSpotBySlug(slug);
  if (!spot)
    return NextResponse.json({ error: "Spot not found" }, { status: 404 });
  const review = await createReview({
    ...(body as {
      nickname: string;
      wifi: number;
      outlets: number;
      noise: number;
      comfort: number;
      comment: string;
    }),
    spotId: spot.id,
  });
  revalidatePath(`/spots/${slug}`);
  const { editToken, ...publicReview } = review;
  return NextResponse.json(
    { review: publicReview, editToken },
    { status: 201 },
  );
});
