"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Spot, SpotType } from "@/lib/types";
import { readTokenMap, writeTokenMap } from "@/lib/client-tokens";
import { Field, FormMessage, button, input, label, panel, panelTitle, spotTypeLabel } from "@/components/ui";

type Fields = Omit<Spot, "id" | "slug">;
type Area = { id: number; name: string };
export function SpotOwnerControls({
  spot,
  areas,
}: {
  spot: Spot;
  areas: Area[];
}) {
  const [token, setToken] = useState("");
  const [editing, setEditing] = useState(false);
  const [fields, setFields] = useState<Fields>({
    name: spot.name,
    areaId: spot.areaId,
    type: spot.type,
    address: spot.address,
    openingHours: spot.openingHours,
    coffeePrice: spot.coffeePrice,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  useEffect(
    () => setToken(readTokenMap("study-spot-tokens")[spot.id] || ""),
    [spot.id],
  );
  if (!token) return null;
  function change<K extends keyof Fields>(key: K, value: Fields[K]) {
    setFields((current) => ({ ...current, [key]: value }));
  }
  async function save(event: React.FormEvent) {
    event.preventDefault();
    setErrors({});
    setBusy(true);
    try {
      const response = await fetch(`/api/spots/id/${spot.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json", "x-edit-token": token },
        body: JSON.stringify(fields),
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 422) {
        setErrors(data.fields || {});
        return;
      }
      if (!response.ok) throw new Error(data.error || "Could not update spot");
      setEditing(false);
      router.refresh();
    } catch (e) {
      setErrors({
        form: e instanceof Error ? e.message : "Could not update spot",
      });
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    if (!confirm("Delete this spot and its reviews and check-ins?")) return;
    setBusy(true);
    setErrors({});
    try {
      const response = await fetch(`/api/spots/id/${spot.id}`, {
        method: "DELETE",
        headers: { "x-edit-token": token },
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Could not delete spot");
      }
      const tokens = readTokenMap("study-spot-tokens");
      delete tokens[spot.id];
      writeTokenMap("study-spot-tokens", tokens);
      router.push("/spots");
      router.refresh();
    } catch (e) {
      setErrors({
        form: e instanceof Error ? e.message : "Could not delete spot",
      });
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="mt-6">
      {!editing ? (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className={`${label} text-ink-subtle`}>You added this spot</span>
          <button disabled={busy} onClick={() => setEditing(true)} className={button.link}>
            Edit
          </button>
          <button disabled={busy} onClick={remove} className={button.danger}>
            Delete
          </button>
          {errors.form && <FormMessage tone="error">{errors.form}</FormMessage>}
        </div>
      ) : (
        <form onSubmit={save} className={`${panel} grid gap-5 border-t-2 border-t-blue`}>
          <h2 className={panelTitle}>Edit this spot</h2>
          <Field label="Name" error={errors.name}>
            <input className={input} value={fields.name} onChange={(e) => change("name", e.target.value)} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Area" error={errors.areaId}>
              <select className={input} value={fields.areaId} onChange={(e) => change("areaId", Number(e.target.value))}>
                {areas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Type" error={errors.type}>
              <select className={input} value={fields.type} onChange={(e) => change("type", e.target.value as SpotType)}>
                {(Object.entries(spotTypeLabel) as [SpotType, string][]).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Address" error={errors.address}>
            <input className={input} value={fields.address} onChange={(e) => change("address", e.target.value)} />
          </Field>
          <Field label="Opening hours" error={errors.openingHours}>
            <input className={input} value={fields.openingHours} onChange={(e) => change("openingHours", e.target.value)} />
          </Field>
          <Field label="Coffee price in euros" error={errors.coffeePrice}>
            <input
              type="number"
              min="0"
              max="1000"
              step="0.1"
              className={input}
              value={fields.coffeePrice ?? ""}
              onChange={(e) => change("coffeePrice", e.target.value === "" ? null : Number(e.target.value))}
            />
          </Field>
          {errors.form && <FormMessage tone="error">{errors.form}</FormMessage>}
          <div className="flex flex-wrap items-center gap-3">
            <button disabled={busy} className={button.primary}>
              {busy ? "Saving…" : "Save changes"}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditing(false);
                setErrors({});
              }}
              className={button.secondary}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
