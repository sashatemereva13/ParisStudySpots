import { NextResponse } from "next/server";
import { deleteSpotPhoto, getSpotById, getSpotPhoto, setSpotPhoto } from "@/lib/data";
import { revalidateSpot } from "@/lib/revalidate";
import { MAX_PHOTO_BYTES, detectImageType } from "@/lib/validation";
import { withErrorHandling } from "@/lib/api";

type Context = { params: Promise<{ id: string }> };

async function spotId({ params }: Context) {
  const id = Number((await params).id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

const notFound = () => NextResponse.json({ error: "Spot not found" }, { status: 404 });
const badToken = () => NextResponse.json({ error: "Invalid edit token" }, { status: 403 });
const invalid = (photo: string, status = 422) =>
  NextResponse.json({ error: "Validation failed", fields: { photo } }, { status });

export const GET = withErrorHandling(async (_request: Request, context: Context) => {
  const id = await spotId(context);
  const photo = id && (await getSpotPhoto(id));
  if (!photo) return notFound();
  return new Response(photo.data, {
    headers: {
      "Content-Type": photo.mimeType,
      "Content-Length": String(photo.data.byteLength),
      // The URL carries a version stamp, so a replaced photo gets a new URL.
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
});

export const PUT = withErrorHandling(async (request: Request, context: Context) => {
  const id = await spotId(context);
  if (!id) return notFound();
  const token = request.headers.get("x-edit-token");
  if (!token) return badToken();

  // Reject oversized uploads before reading the body (allowing for multipart overhead).
  if (Number(request.headers.get("content-length") ?? 0) > MAX_PHOTO_BYTES + 64 * 1024)
    return invalid("Photo must be 3 MB or smaller.", 413);

  const form = await request.formData().catch(() => null);
  const file = form?.get("photo");
  if (!(file instanceof File) || file.size === 0) return invalid("Choose a photo to upload.");
  if (file.size > MAX_PHOTO_BYTES) return invalid("Photo must be 3 MB or smaller.", 413);

  const bytes = new Uint8Array(await file.arrayBuffer());
  const mimeType = detectImageType(bytes);
  if (!mimeType) return invalid("Photo must be a JPG, PNG or WebP image.");

  const result = await setSpotPhoto(id, token, bytes, mimeType);
  if (result === "not-found") return notFound();
  if (result === "wrong-token") return badToken();

  const spot = await getSpotById(id);
  await revalidateSpot(spot);
  return NextResponse.json({ photoUrl: spot?.photoUrl ?? null });
});

export const DELETE = withErrorHandling(async (request: Request, context: Context) => {
  const id = await spotId(context);
  if (!id) return notFound();
  const token = request.headers.get("x-edit-token");
  if (!token) return badToken();

  const result = await deleteSpotPhoto(id, token);
  if (result === "not-found") return notFound();
  if (result === "wrong-token") return badToken();

  await revalidateSpot(await getSpotById(id));
  return new Response(null, { status: 204 });
});
