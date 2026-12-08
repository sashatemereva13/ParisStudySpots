"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Area, SpotType } from "@/lib/types";
type Errors = Record<string, string>;
export function NewSpotForm({ areas }: { areas: Area[] }) {
  const router = useRouter();
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setErrors({}); setBusy(true);
    const form = new FormData(event.currentTarget); const raw = String(form.get("coffeePrice") || "").trim();
    const body = { name: String(form.get("name") || ""), areaId: Number(form.get("areaId")), type: String(form.get("type")) as SpotType, address: String(form.get("address") || ""), openingHours: String(form.get("openingHours") || ""), coffeePrice: raw ? Number(raw) : null };
    try {
      const response = await fetch("/api/spots", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await response.json();
      if (response.status === 422) { setErrors(data.fields ?? {}); return; }
      if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
      const tokens = JSON.parse(localStorage.getItem("study-spot-tokens") || "{}"); tokens[data.id] = data.editToken; localStorage.setItem("study-spot-tokens", JSON.stringify(tokens));
      router.push(`/spots/${data.slug}`); router.refresh();
    } catch (e) { setErrors({ form: e instanceof Error ? e.message : "Could not suggest this spot." }); }
    finally { setBusy(false); }
  }
  const field = "editorial-field rounded-md border border-stone-300 px-3 py-2";
  const error = (key: string) => errors[key] && <span role="alert" className="text-sm text-red-700">{errors[key]}</span>;
  return <form onSubmit={submit} className="suggestion-form mt-6 grid gap-4">
    <label className="grid gap-1">Name<input name="name" required minLength={2} maxLength={100} className={field} />{error("name")}</label>
    <label className="grid gap-1">Area<select name="areaId" required className={field}>{areas.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select>{error("areaId")}</label>
    <label className="grid gap-1">Type<select name="type" className={field}><option value="library">Library</option><option value="cafe">Café</option><option value="coworking">Coworking</option><option value="other">Other</option></select>{error("type")}</label>
    <label className="grid gap-1">Address<input name="address" required minLength={5} maxLength={200} className={field} />{error("address")}</label>
    <label className="grid gap-1">Opening hours<input name="openingHours" required maxLength={200} className={field} />{error("openingHours")}</label>
    <label className="grid gap-1">Coffee price in euros (optional)<input name="coffeePrice" type="number" min="0" max="1000" step="0.1" className={field} />{error("coffeePrice")}</label>
    {errors.form && <p role="alert" className="text-sm text-red-700">{errors.form}</p>}
    <button disabled={busy} className="w-fit rounded-md bg-stone-900 px-5 py-3 text-white disabled:opacity-50">{busy ? "Submitting…" : "Suggest this spot"}</button>
  </form>;
}
