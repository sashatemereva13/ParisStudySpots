"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Area, SpotType } from "@/lib/types";
import { readTokenMap, writeTokenMap } from "@/lib/client-tokens";
import Link from "next/link";
import { Field, FormMessage, button, input, panel } from "@/components/ui";
import { PhotoField, uploadSpotPhoto } from "@/components/photo-field";
type Errors = Record<string, string>;
export function NewSpotForm({ areas }: { areas: Area[] }) {
  const router = useRouter();
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  // Set when the spot was saved but its photo upload failed, so we don't create it twice.
  const [created, setCreated] = useState<{ id: number; slug: string; token: string } | null>(null);
  async function retryPhoto() {
    if (!created || !photo) return;
    setBusy(true); setErrors({});
    const problem = await uploadSpotPhoto(created.id, created.token, photo);
    setBusy(false);
    if (problem) { setErrors({ photo: problem }); return; }
    router.push(`/spots/${created.slug}`); router.refresh();
  }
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
      if (photo) {
        const problem = await uploadSpotPhoto(data.id, data.editToken, photo);
        if (problem) { setCreated({ id: data.id, slug: data.slug, token: data.editToken }); setErrors({ photo: problem }); return; }
      }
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
    <PhotoField file={photo} onChange={setPhoto} error={errors.photo} />
    {errors.form && <FormMessage tone="error">{errors.form}</FormMessage>}
    {created ? (
      <div className="grid justify-items-start gap-4 border-t border-line pt-5">
        <p className="text-ink-muted">Your spot was added, but the photo didn’t upload. Pick another photo and try again, or add one later from your spot’s page.</p>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" disabled={busy || !photo} onClick={retryPhoto} className={button.primary}>{busy ? "Uploading…" : "Upload photo"}</button>
          <Link href={`/spots/${created.slug}`} className={button.secondary}>Go to your spot</Link>
        </div>
      </div>
    ) : (
      <button disabled={busy} className={`${button.primary} justify-self-start`}>{busy ? (photo ? "Uploading…" : "Submitting…") : "Suggest this spot"}</button>
    )}
  </form>;
}
