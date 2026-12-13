import { NextResponse } from "next/server";
import { deleteReview, getReviewSpotId, updateReview } from "@/lib/data";
import { revalidateSpotPage } from "@/lib/revalidate";
import { validateReview } from "@/lib/validation";
import { withErrorHandling } from "@/lib/api";

type Context = { params: Promise<{ id: string }> };

export const PATCH = withErrorHandling(async (request: Request, { params }: Context) => {
  const id = Number((await params).id);

  if (!Number.isInteger(id) || id < 1) {
    return NextResponse.json({ error: "Review not found" }, { status: 404 });
  }

  const token = request.headers.get("x-edit-token");
  if (!token) {
    return NextResponse.json({ error: "Invalid edit token" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  if (body === null) {
    return NextResponse.json({ error: "Malformed JSON body" }, { status: 400 });
  }
  const error = validateReview(body);
  if (Object.keys(error).length) {
    return NextResponse.json({ error: "Validation failed", fields: error }, { status: 422 });
  }

  const result = await updateReview(id, token, body);
  if (result.status === "not-found") {
    return NextResponse.json({ error: "Review not found" }, { status: 404 });
  }
  if (result.status === "wrong-token") {
    return NextResponse.json({ error: "Invalid edit token" }, { status: 403 });
  }

  await revalidateSpotPage(result.review.spotId);
  const { editToken: _editToken, ...publicReview } = result.review;
  return NextResponse.json(publicReview);
});

export const DELETE = withErrorHandling(async (request: Request, { params }: Context) => {
  const id = Number((await params).id);

  if (!Number.isInteger(id) || id < 1) {
    return NextResponse.json({ error: "Review not found" }, { status: 404 });
  }

  const token = request.headers.get("x-edit-token");
  if (!token) {
    return NextResponse.json({ error: "Invalid edit token" }, { status: 403 });
  }

  const spotId = await getReviewSpotId(id);
  const result = await deleteReview(id, token);

  if (result === "not-found") {
    return NextResponse.json({ error: "Review not found" }, { status: 404 });
  }

  if (result === "wrong-token") {
    return NextResponse.json({ error: "Invalid edit token" }, { status: 403 });
  }

  await revalidateSpotPage(spotId);
  return new Response(null, { status: 204 });
});
