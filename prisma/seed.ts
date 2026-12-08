import "dotenv/config";
import { readFile } from "node:fs/promises";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL,
  }),
});

type AreaSeed = {
  id: number;
  slug: string;
  name: string;
};

type SpotSeed = {
  id: number;
  slug: string;
  name: string;
  areaId: number;
  type: "library" | "cafe" | "coworking" | "other";
  address: string;
  openingHours: string;
  coffeePrice: number | null;
};

type ReviewSeed = {
  id: number;
  spotId: number;
  nickname: string;
  wifi: number;
  outlets: number;
  noise: number;
  comfort: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
};

async function readJson<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(file, "utf8")) as T;
}

async function main() {
  const areas = await readJson<AreaSeed[]>("data/areas.json");
  const spots = await readJson<SpotSeed[]>("data/spots.json");
  const reviews = await readJson<ReviewSeed[]>("data/reviews.json");

  await prisma.$executeRaw`
    TRUNCATE TABLE "Review", "CheckIn", "Spot", "Area"
    RESTART IDENTITY CASCADE
  `;

  await prisma.area.createMany({ data: areas });

  await prisma.spot.createMany({
    data: spots.map((spot) => ({
      ...spot,
      type: spot.type.toUpperCase() as
        | "LIBRARY"
        | "CAFE"
        | "COWORKING"
        | "OTHER",
    })),
  });

  await prisma.review.createMany({
    data: reviews.map((review) => ({
      ...review,
      createdAt: new Date(review.createdAt),
      updatedAt: new Date(review.updatedAt),
      editToken: crypto.randomUUID(),
    })),
  });

  await prisma.$executeRaw`
    SELECT setval(pg_get_serial_sequence('"Area"', 'id'), (SELECT MAX(id) FROM "Area"))
  `;
  await prisma.$executeRaw`
    SELECT setval(pg_get_serial_sequence('"Spot"', 'id'), (SELECT MAX(id) FROM "Spot"))
  `;
  await prisma.$executeRaw`
    SELECT setval(pg_get_serial_sequence('"Review"', 'id'), (SELECT MAX(id) FROM "Review"))
  `;

  console.log(
    `Seeded ${areas.length} areas, ${spots.length} spots, ${reviews.length} reviews`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
