"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Area, SpotType } from "@/lib/types";
import { readTokenMap, writeTokenMap } from "@/lib/client-tokens";
import { Field, FormMessage, button, input, panel } from "@/components/ui";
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
      const tokens = readTokenMap("study-spot-tokens"); tokens[data.id] = data.editToken; writeTokenMap("study-spot-tokens", tokens);
      router.push(`/spots/${data.slug}`); router.refresh();
    } catch (e) { setErrors({ form: e instanceof Error ? e.message : "Could not suggest this spot." }); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className={`${panel} mt-10 grid gap-5 border-t-2 border-t-blue`}>
    <Field label="Name" error={errors.name}><input name="name" required minLength={2} maxLength={100} className={input} /></Field>
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label="Area" error={errors.areaId}><select name="areaId" required className={input}>{areas.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></Field>
      <Field label="Type" error={errors.type}><select name="type" className={input}><option value="library">Library</option><option value="cafe">Café</option><option value="coworking">Coworking</option><option value="other">Other</option></select></Field>
    </div>
    <Field label="Address" error={errors.address}><input name="address" required minLength={5} maxLength={200} placeholder="e.g. 10 Place du Panthéon, 75005 Paris" className={input} /></Field>
    <Field label="Opening hours" error={errors.openingHours}><input name="openingHours" required maxLength={200} placeholder="e.g. Mon–Sat 10:00–22:00" className={input} /></Field>
    <Field label="Coffee price in euros (optional)" error={errors.coffeePrice}><input name="coffeePrice" type="number" min="0" max="1000" step="0.1" className={input} /></Field>
    {errors.form && <FormMessage tone="error">{errors.form}</FormMessage>}
    <button disabled={busy} className={`${button.primary} justify-self-start`}>{busy ? "Submitting…" : "Suggest this spot"}</button>
  </form>;
}
