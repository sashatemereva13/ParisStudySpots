import {
  Prisma,
  type Crowd as PrismaCrowd,
  type SpotType as PrismaSpotType,
} from "@/generated/prisma/client";
import type {
  Area,
  CheckIn,
  Review,
  Spot,
  SpotInput,
  SpotType,
} from "@/lib/types";
import { cache } from "react";
import { prisma } from "@/lib/prisma";

type ReviewInput = Pick<
  Review,
  "nickname" | "wifi" | "outlets" | "noise" | "comfort" | "comment"
>;

const toSpotType = (type: PrismaSpotType): SpotType =>
  type.toLowerCase() as SpotType;
const toPrismaSpotType = (type: SpotType): PrismaSpotType =>
  type.toUpperCase() as PrismaSpotType;

const toCrowd = (crowd: PrismaCrowd): CheckIn["crowd"] =>
  crowd.toLowerCase() as CheckIn["crowd"];
const toPrismaCrowd = (crowd: CheckIn["crowd"]): PrismaCrowd =>
  crowd.toUpperCase() as PrismaCrowd;

/** Spot queries include only the photo's timestamp, never its bytes. */
const withPhotoStamp = { photo: { select: { updatedAt: true } } } as const;

function toSpot(row: {
  id: number;
  slug: string;
  name: string;
  areaId: number;
  type: PrismaSpotType;
  address: string;
  openingHours: string;
  coffeePrice: number | null;
  photo?: { updatedAt: Date } | null;
}): Spot {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    areaId: row.areaId,
    type: toSpotType(row.type),
    address: row.address,
    openingHours: row.openingHours,
    coffeePrice: row.coffeePrice,
    photoUrl: row.photo
      ? `/api/spots/id/${row.id}/photo?v=${row.photo.updatedAt.getTime()}`
      : null,
  };
}

function toReview(row: {
  id: number;
  spotId: number;
  nickname: string;
  wifi: number;
  outlets: number;
  noise: number;
  comfort: number;
  comment: string;
  editToken: string;
  createdAt: Date;
  updatedAt: Date;
}): Review {
  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toCheckIn(row: {
  id: number;
  spotId: number;
  crowd: PrismaCrowd;
  createdAt: Date;
}): CheckIn {
  return {
    ...row,
    crowd: toCrowd(row.crowd),
    createdAt: row.createdAt.toISOString(),
  };
}

function hasPrismaCode(
  error: unknown,
  code: "P2002" | "P2003" | "P2025",
): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === code
  );
}

export async function getAreaById(id: number): Promise<Area | null> {
  return prisma.area.findUnique({ where: { id } });
}

export async function getAreas(): Promise<Area[]> {
  return prisma.area.findMany({ orderBy: { id: "asc" } });
}

export async function getAreaBySlug(slug: string): Promise<Area | null> {
  return prisma.area.findUnique({ where: { slug } });
}

export async function getSpots(): Promise<Spot[]> {
  const rows = await prisma.spot.findMany({
    orderBy: { id: "asc" },
    include: withPhotoStamp,
  });
  return rows.map(toSpot);
}

/** Wrapped in React's cache(): the spot layout, generateMetadata and the page share one query per request. */
export const getSpotBySlug = cache(
  async (slug: string): Promise<Spot | null> => {
    const row = await prisma.spot.findUnique({
      where: { slug },
      include: withPhotoStamp,
    });
    return row ? toSpot(row) : null;
  },
);

export async function getSpotById(id: number): Promise<Spot | null> {
  const row = await prisma.spot.findUnique({
    where: { id },
    include: withPhotoStamp,
  });
  return row ? toSpot(row) : null;
}

export async function getSpotsByArea(areaId: number): Promise<Spot[]> {
  const rows = await prisma.spot.findMany({
    where: { areaId },
    orderBy: { id: "asc" },
    include: withPhotoStamp,
  });
  return rows.map(toSpot);
}

export async function getReviews(spotId: number): Promise<Review[]> {
  const rows = await prisma.review.findMany({
    where: { spotId },
    orderBy: { createdAt: "desc" },
  });
  return rows.map(toReview);
}

export async function getPublicReviews(spotId: number) {
  return (await getReviews(spotId)).map(
    ({ editToken: _editToken, ...review }) => review,
  );
}

/** Copies only the fields a visitor may write, so a request can never set id, spotId or createdAt. */
function reviewFields({ nickname, wifi, outlets, noise, comfort, comment }: ReviewInput): ReviewInput {
  return { nickname, wifi, outlets, noise, comfort, comment };
}

export async function createReview(
  input: ReviewInput & { spotId: number },
): Promise<Review> {
  const row = await prisma.review.create({
    data: { ...reviewFields(input), spotId: input.spotId, editToken: crypto.randomUUID() },
  });
  return toReview(row);
}

export async function updateReview(
  id: number,
  editToken: string,
  input: ReviewInput,
): Promise<
  | { status: "updated"; review: Review }
  | { status: "not-found" }
  | { status: "wrong-token" }
> {
  const updated = await prisma.review.updateMany({
    where: { id, editToken },
    data: reviewFields(input),
  });
  if (updated.count === 1) {
    const row = await prisma.review.findUniqueOrThrow({ where: { id } });
    return { status: "updated", review: toReview(row) };
  }

  const existing = await prisma.review.findUnique({
    where: { id },
    select: { id: true },
  });
  return existing ? { status: "wrong-token" } : { status: "not-found" };
}

export async function getReviewSpotId(id: number): Promise<number | null> {
  const review = await prisma.review.findUnique({
    where: { id },
    select: { spotId: true },
  });
  return review?.spotId ?? null;
}

export type DeleteReviewResult = "deleted" | "not-found" | "wrong-token";

export async function deleteReview(
  id: number,
  editToken: string,
): Promise<DeleteReviewResult> {
  const deleted = await prisma.review.deleteMany({
    where: { id, editToken },
  });

  if (deleted.count === 1) return "deleted";

  const review = await prisma.review.findUnique({
    where: { id },
    select: { id: true },
  });

  return review ? "wrong-token" : "not-found";
}

export async function createCheckIn(
  spotId: number,
  crowd: CheckIn["crowd"],
): Promise<CheckIn> {
  const row = await prisma.checkIn.create({
    data: { spotId, crowd: toPrismaCrowd(crowd) },
  });
  return toCheckIn(row);
}

export async function getCrowd(spotId: number) {
  const updatedAt = new Date().toISOString();
  const since = new Date(Date.now() - 2 * 60 * 60 * 1000);
  const rows = await prisma.checkIn.groupBy({
    by: ["crowd"],
    where: { spotId, createdAt: { gte: since } },
    _count: { _all: true },
  });

  const counts = { quiet: 0, busy: 0, full: 0 };
  for (const row of rows) {
    counts[toCrowd(row.crowd)] = row._count._all;
  }

  const total = counts.quiet + counts.busy + counts.full;
  const level =
    total === 0
      ? null
      : (Object.entries(counts).sort(
          ([, a], [, b]) => b - a,
        )[0][0] as CheckIn["crowd"]);

  return { level, counts, total, updatedAt };
}

export async function createSpot(
  input: SpotInput & { slug?: string },
): Promise<{ spot: Spot; editToken: string } | null> {
  const slug = (input.slug || input.name)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  if (!slug || slug === "new") return null;

  try {
    const editToken = crypto.randomUUID();
    const row = await prisma.spot.create({
      data: {
        slug,
        name: input.name,
        areaId: input.areaId,
        type: toPrismaSpotType(input.type),
        address: input.address,
        openingHours: input.openingHours,
        coffeePrice: input.coffeePrice,
        editToken,
      },
    });
    return { spot: toSpot(row), editToken };
  } catch (error) {
    if (hasPrismaCode(error, "P2002") || hasPrismaCode(error, "P2003")) {
      return null;
    }
    throw error;
  }
}

export type SpotMutationResult =
  | "updated"
  | "deleted"
  | "not-found"
  | "wrong-token";

export async function updateSpot(
  id: number,
  token: string,
  input: SpotInput,
): Promise<SpotMutationResult> {
  const { name, areaId, type, address, openingHours, coffeePrice } = input;
  const result = await prisma.spot.updateMany({
    where: { id, editToken: token },
    data: {
      name,
      areaId,
      address,
      openingHours,
      coffeePrice,
      type: toPrismaSpotType(type),
    },
  });
  if (result.count) return "updated";
  const current = await prisma.spot.findUnique({
    where: { id },
    select: { editToken: true },
  });
  return current ? "wrong-token" : "not-found";
}

export async function deleteSpot(
  id: number,
  token: string,
): Promise<SpotMutationResult> {
  const result = await prisma.spot.deleteMany({
    where: { id, editToken: token },
  });
  if (result.count) return "deleted";
  const current = await prisma.spot.findUnique({
    where: { id },
    select: { id: true },
  });
  return current ? "wrong-token" : "not-found";
}

export async function searchSpots(
  query: string,
  type?: string,
  areaId?: number,
): Promise<Spot[]> {
  const normalizedQuery = query.trim();

  const rows = await prisma.spot.findMany({
    where: {
      AND: [
        normalizedQuery
          ? {
              OR: [
                { name: { contains: normalizedQuery, mode: "insensitive" } },
                { address: { contains: normalizedQuery, mode: "insensitive" } },
              ],
            }
          : {},
        type ? { type: toPrismaSpotType(type as SpotType) } : {},
        areaId ? { areaId } : {},
      ],
    },
    orderBy: { name: "asc" },
    include: withPhotoStamp,
  });

  return rows.map(toSpot);
}

async function ownsSpot(
  id: number,
  token: string,
): Promise<"ok" | "not-found" | "wrong-token"> {
  const spot = await prisma.spot.findUnique({
    where: { id },
    select: { editToken: true },
  });
  if (!spot) return "not-found";
  return spot.editToken !== null && spot.editToken === token
    ? "ok"
    : "wrong-token";
}

export async function getSpotPhoto(spotId: number) {
  return prisma.spotPhoto.findUnique({
    where: { spotId },
    select: { data: true, mimeType: true },
  });
}

export async function setSpotPhoto(
  spotId: number,
  token: string,
  data: Uint8Array<ArrayBuffer>,
  mimeType: string,
): Promise<SpotMutationResult> {
  const owner = await ownsSpot(spotId, token);
  if (owner !== "ok") return owner;
  await prisma.spotPhoto.upsert({
    where: { spotId },
    create: { spotId, data, mimeType },
    update: { data, mimeType },
  });
  return "updated";
}

export async function deleteSpotPhoto(
  spotId: number,
  token: string,
): Promise<SpotMutationResult> {
  const owner = await ownsSpot(spotId, token);
  if (owner !== "ok") return owner;
  await prisma.spotPhoto.deleteMany({ where: { spotId } });
  return "deleted";
}
