"use client";

import { useCallback, useEffect, useState } from "react";
import { FormMessage, panel, panelTitle } from "@/components/ui";

type CrowdData = {
  level: "quiet" | "busy" | "full" | null;
  counts: Record<"quiet" | "busy" | "full", number>;
  total: number;
  updatedAt?: string;
};

export function CrowdIndicator({ slug }: { slug: string }) {
  const [data, setData] = useState<CrowdData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [myCheckIn, setMyCheckIn] = useState<"quiet" | "busy" | "full" | null>(null);
  const refresh = useCallback(async () => {
    const response = await fetch(`/api/spots/${slug}/crowd`);
    const body = await response.json();
    if (!response.ok)
      throw new Error(body.error || `Request failed (${response.status})`);
    setData(body);
  }, [slug]);
  useEffect(() => {
    let active = true;
    const poll = () =>
      refresh().catch((err: Error) => {
        if (active) setError(err.message);
      });
    poll();
    const timer = setInterval(poll, 60_000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [refresh]);
  async function checkIn(crowd: "quiet" | "busy" | "full") {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/spots/${slug}/checkins`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ crowd }),
      });
      const body = await response.json();
      if (!response.ok)
        throw new Error(body.error || `Request failed (${response.status})`);
      const selectedLabel = crowd === "full" ? "Full" : crowd[0].toUpperCase() + crowd.slice(1);
      await refresh();
      setMyCheckIn(crowd);
      setNotice(`Thanks, your “${selectedLabel}” check-in was recorded.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not check in.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className={panel}>
      <h2 className={panelTitle}>How busy is it right now?</h2>
      <p className="mt-3 text-ink-muted">
        {data === null
          ? "Loading crowd level…"
          : data.level
            ? <><strong className="font-semibold text-ink capitalize">{data.level}</strong> · {data.total} recent check-ins</>
            : "No recent check-ins yet."}
      </p>
      {data && (
        <p className="mt-1 text-sm text-ink-subtle">
          {data.updatedAt
            ? `Updated ${new Date(data.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · based on the last 2 hours`
            : "Crowd reports cover the last 2 hours."}
        </p>
      )}
      <div className="mt-5 flex flex-wrap gap-2">
        {(["quiet", "busy", "full"] as const).map((level) => (
          <button
            key={level}
            disabled={busy}
            onClick={() => checkIn(level)}
            aria-pressed={myCheckIn === level}
            className="inline-flex min-h-11 items-center border border-line-strong bg-surface px-4 text-button uppercase text-ink-muted transition-colors hover:border-blue hover:bg-blue-soft hover:text-blue disabled:cursor-wait disabled:opacity-60 aria-pressed:border-blue aria-pressed:bg-blue-soft aria-pressed:text-blue-dark aria-pressed:shadow-[inset_0_0_0_1px_var(--color-blue)]"
          >
            {busy ? "Sending…" : level}
          </button>
        ))}
      </div>
      <div className="mt-3 grid gap-1">
        {notice && <FormMessage tone="success">{notice}</FormMessage>}
        {error && <FormMessage tone="error">{error}</FormMessage>}
      </div>
    </section>
  );
}
