import { NextResponse } from "next/server";
import { deleteSpot, updateSpot } from "@/lib/data";
import { validateSpot } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Context) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: "Spot not found" }, { status: 404 });
  const token = request.headers.get("x-edit-token");
  if (!token) return NextResponse.json({ error: "Invalid edit token" }, { status: 403 });
  const body = await request.json().catch(() => null);
  if (body === null) return NextResponse.json({ error: "Malformed JSON body" }, { status: 400 });
  const fields = validateSpot(body);
  if (Object.keys(fields).length) return NextResponse.json({ error: "Validation failed", fields }, { status: 422 });
  const result = await updateSpot(id, token, body);
  if (result === "not-found") return NextResponse.json({ error: "Spot not found" }, { status: 404 });
  if (result === "wrong-token") return NextResponse.json({ error: "Invalid edit token" }, { status: 403 });
  if (result === "conflict") return NextResponse.json({ error: "A spot with that name already exists." }, { status: 409 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request, { params }: Context) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: "Spot not found" }, { status: 404 });
  const token = request.headers.get("x-edit-token");
  if (!token) return NextResponse.json({ error: "Invalid edit token" }, { status: 403 });
  const result = await deleteSpot(id, token);
  if (result === "not-found") return NextResponse.json({ error: "Spot not found" }, { status: 404 });
  if (result === "wrong-token") return NextResponse.json({ error: "Invalid edit token" }, { status: 403 });
  return new Response(null, { status: 204 });
}
