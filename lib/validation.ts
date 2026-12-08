import type { SpotType } from "@/lib/types";

type ReviewInput = {
  nickname: string;
  wifi: number;
  outlets: number;
  noise: number;
  comfort: number;
  comment: string;
};

export type FieldErrors = Record<string, string>;

export function validateReview(value: unknown): FieldErrors {
  const errors: FieldErrors = {};
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { body: "A review object is required." };
  }
  const body = value as Partial<ReviewInput>;
  if (typeof body.nickname !== "string" || body.nickname.trim().length < 1 || body.nickname.trim().length > 40) errors.nickname = "Nickname must be 1–40 characters.";
  for (const key of ["wifi", "outlets", "noise", "comfort"] as const) {
    if (!Number.isInteger(body[key]) || body[key]! < 1 || body[key]! > 5) errors[key] = `${key} must be an integer from 1 to 5.`;
  }
  if (typeof body.comment !== "string" || body.comment.trim().length < 1 || body.comment.trim().length > 500) errors.comment = "Comment must be 1–500 characters.";
  return errors;
}

export function validateSpot(value: unknown): FieldErrors {
  const errors: FieldErrors = {};
  if (!value || typeof value !== "object" || Array.isArray(value)) return { body: "A spot object is required." };
  const body = value as Record<string, unknown>;
  if (typeof body.name !== "string" || body.name.trim().length < 2 || body.name.trim().length > 100) errors.name = "Name must be 2–100 characters.";
  if (typeof body.address !== "string" || body.address.trim().length < 5 || body.address.trim().length > 200) errors.address = "Address must be 5–200 characters.";
  if (typeof body.openingHours !== "string" || body.openingHours.trim().length < 1 || body.openingHours.trim().length > 200) errors.openingHours = "Opening hours must be 1–200 characters.";
  if (!Number.isInteger(body.areaId) || typeof body.areaId !== "number") errors.areaId = "Choose a valid area.";
  if (!["library", "cafe", "coworking", "other"].includes(body.type as SpotType)) errors.type = "Choose a valid spot type.";
  if (body.coffeePrice !== null && body.coffeePrice !== undefined && (typeof body.coffeePrice !== "number" || body.coffeePrice < 0 || body.coffeePrice > 1000)) errors.coffeePrice = "Coffee price must be from 0 to 1000.";
  return errors;
}

export function validateCheckIn(value: unknown): FieldErrors {
  if (!value || typeof value !== "object" || Array.isArray(value)) return { body: "A check-in object is required." };
  if (!["quiet", "busy", "full"].includes((value as { crowd?: string }).crowd ?? "")) return { crowd: "Crowd must be quiet, busy, or full." };
  return {};
}
