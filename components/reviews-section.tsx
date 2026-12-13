"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { PublicReview } from "@/lib/types";
import { readTokenMap, writeTokenMap } from "@/lib/client-tokens";
import { Field, FormMessage, button, input, panel, panelTitle } from "@/components/ui";

type ReviewForm = Pick<
  PublicReview,
  "nickname" | "wifi" | "outlets" | "noise" | "comfort" | "comment"
>;
const emptyForm: ReviewForm = {
  nickname: "",
  wifi: 3,
  outlets: 3,
  noise: 3,
  comfort: 3,
  comment: "",
};

async function responseError(response: Response) {
  const data = await response.json().catch(() => null);
  return data?.error || `Request failed (${response.status})`;
}

export function ReviewsSection({ slug }: { slug: string }) {
  const [reviews, setReviews] = useState<PublicReview[] | null>(null);
  const [form, setForm] = useState<ReviewForm>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  const getTokens = () => readTokenMap("study-spot-review-tokens");

  useEffect(() => {
    let active = true;
    fetch(`/api/spots/${slug}/reviews`)
      .then(async (response) => {
        if (!response.ok) throw new Error(await responseError(response));
        return response.json() as Promise<PublicReview[]>;
      })
      .then((items) => {
        if (active) setReviews(items);
      })
      .catch((err: Error) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch(`/api/spots/${slug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!response.ok) throw new Error(await responseError(response));
      const data: { review: PublicReview; editToken: string } =
        await response.json();
      const next = { ...getTokens(), [data.review.id]: data.editToken };
      writeTokenMap("study-spot-review-tokens", next);
      setReviews((current) => [data.review, ...(current || [])]);
      setForm(emptyForm);
      setNotice("Your review was added.");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not submit your review.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function edit(review: PublicReview) {
    const token = getTokens()[review.id];
    if (!token) return;
    const nickname = window.prompt("Nickname", review.nickname);
    if (nickname === null) return;
    const comment = window.prompt("Comment", review.comment);
    if (comment === null) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch(`/api/reviews/${review.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "x-edit-token": token },
        body: JSON.stringify({ ...review, nickname, comment }),
      });
      if (!response.ok) throw new Error(await responseError(response));
      const updated: PublicReview = await response.json();
      setReviews(
        (current) =>
          current?.map((item) => (item.id === updated.id ? updated : item)) ??
          null,
      );
      setNotice("Your review was updated.");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update your review.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function remove(review: PublicReview) {
    const token = getTokens()[review.id];
    if (!token || !window.confirm("Delete your review?")) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch(`/api/reviews/${review.id}`, {
        method: "DELETE",
        headers: { "x-edit-token": token },
      });
      if (!response.ok) throw new Error(await responseError(response));
      const next = getTokens();
      delete next[review.id];
      writeTokenMap("study-spot-review-tokens", next);
      setReviews(
        (current) => current?.filter((item) => item.id !== review.id) ?? null,
      );
      setNotice("Your review was deleted.");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete your review.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-16 border-t border-ink pt-6">
      <h2 className="font-serif text-headline font-medium text-blue">Student reviews</h2>
      <p className="mt-3 text-sm text-ink-subtle">
        Wi-Fi, outlets, comfort: 1 = poor · 5 = great. Noise: 1 = very noisy · 5 = very quiet.
      </p>
      <div className="mt-3 grid gap-1">
        {error && <FormMessage tone="error">{error}</FormMessage>}
        {notice && <FormMessage tone="success">{notice}</FormMessage>}
      </div>
      {reviews === null ? (
        <p className="mt-6 text-ink-muted">Loading reviews…</p>
      ) : reviews.length === 0 ? (
        <p className="mt-6 text-ink-muted">No reviews yet. Be the first to add one below.</p>
      ) : (
        <ul className="mt-6 grid gap-4">
          {reviews.map((review) => (
            <li key={review.id} className={panel}>
              <p className="font-serif text-xl font-semibold text-ink">{review.nickname}</p>
              <ul className="mt-3 flex flex-wrap gap-2" aria-label="Study scores">
                {([["Wi-Fi", review.wifi], ["Outlets", review.outlets], ["Noise", review.noise], ["Comfort", review.comfort]] as const).map(([name, score]) => (
                  <li key={name} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1 text-xs text-ink-muted">
                    {name} <b className="font-semibold text-ink">{score}/5</b>
                  </li>
                ))}
              </ul>
              <p className="mt-4 leading-relaxed [overflow-wrap:anywhere] text-ink">{review.comment}</p>
              {getTokens()[review.id] && (
                <div className="mt-4 flex gap-4">
                  <button disabled={busy} onClick={() => edit(review)} className={button.link}>
                    Edit
                  </button>
                  <button disabled={busy} onClick={() => remove(review)} className={button.danger}>
                    Delete
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={submit} className={`${panel} mt-10 grid gap-5 border-t-2 border-t-blue`}>
        <h3 className={panelTitle}>Add a review</h3>
        <Field label="Nickname">
          <input
            required
            maxLength={40}
            value={form.nickname}
            onChange={(e) => setForm({ ...form, nickname: e.target.value })}
            className={input}
          />
        </Field>
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
          {([["wifi", "Wi-Fi"], ["outlets", "Outlets"], ["noise", "Noise"], ["comfort", "Comfort"]] as const).map(([key, name]) => (
            <Field key={key} label={name}>
              <select
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: Number(e.target.value) })}
                className={input}
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n}/5
                  </option>
                ))}
              </select>
            </Field>
          ))}
        </div>
        <Field label="Comment">
          <textarea
            required
            maxLength={500}
            value={form.comment}
            onChange={(e) => setForm({ ...form, comment: e.target.value })}
            className={input}
            rows={4}
          />
        </Field>
        <button disabled={busy} className={`${button.primary} justify-self-start`}>
          {busy ? "Sending…" : "Submit review"}
        </button>
      </form>
    </section>
  );
}
