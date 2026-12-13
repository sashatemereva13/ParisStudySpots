"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { MAX_PHOTO_BYTES, PHOTO_TYPES } from "@/lib/validation";
import { button, label } from "@/components/ui";

/** Uploads (or replaces) a spot's photo. Resolves to an error message, or null on success. */
export async function uploadSpotPhoto(spotId: number, token: string, file: File): Promise<string | null> {
  const body = new FormData();
  body.append("photo", file);
  try {
    const response = await fetch(`/api/spots/id/${spotId}/photo`, {
      method: "PUT",
      headers: { "x-edit-token": token },
      body,
    });
    if (response.ok) return null;
    const data = await response.json().catch(() => ({}));
    return data.fields?.photo || data.error || `Upload failed (${response.status})`;
  } catch {
    return "Upload failed. Check your connection and try again.";
  }
}

export async function removeSpotPhoto(spotId: number, token: string): Promise<string | null> {
  const response = await fetch(`/api/spots/id/${spotId}/photo`, {
    method: "DELETE",
    headers: { "x-edit-token": token },
  }).catch(() => null);
  if (response?.ok) return null;
  const data = await response?.json().catch(() => ({}));
  return data?.error || "Could not remove the photo.";
}

/**
 * Lets a person pick a photo, checks type and size before anything is sent,
 * and previews it. `currentUrl` shows the photo already saved, if any.
 */
export function PhotoField({
  file,
  onChange,
  currentUrl = null,
  onRemoveCurrent,
  error,
}: {
  file: File | null;
  onChange: (file: File | null) => void;
  currentUrl?: string | null;
  onRemoveCurrent?: () => void;
  error?: string;
}) {
  const hintId = useId();
  const [localError, setLocalError] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ file: File; url: string } | null>(null);

  function select(next: File | null) {
    if (preview) URL.revokeObjectURL(preview.url);
    setPreview(next ? { file: next, url: URL.createObjectURL(next) } : null);
    onChange(next);
  }

  function pick(event: React.ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0] ?? null;
    event.target.value = ""; // allow re-picking the same file after removing it
    if (!picked) return;
    if (!(PHOTO_TYPES as readonly string[]).includes(picked.type)) {
      setLocalError("Choose a JPG, PNG or WebP image.");
      return;
    }
    if (picked.size > MAX_PHOTO_BYTES) {
      setLocalError("That photo is over 3 MB. Try a smaller one.");
      return;
    }
    setLocalError(null);
    select(picked);
  }

  // Only trust the preview while it still matches the parent's file (the parent may reset it).
  const previewUrl = file && preview?.file === file ? preview.url : null;
  const shown = previewUrl ?? currentUrl;
  const message = localError ?? error;

  return (
    <div className="grid gap-2">
      <span className={`${label} text-ink-muted`}>Photo (optional)</span>
      <div className="flex flex-wrap items-center gap-5">
        <div className="relative aspect-[4/3] w-36 shrink-0 overflow-hidden border border-line bg-tone-sand">
          {shown ? (
            <Image src={shown} alt="Selected photo preview" fill unoptimized className="object-cover" />
          ) : (
            <span className={`${label} absolute inset-0 grid place-items-center text-ink/40`}>No photo</span>
          )}
        </div>
        <div className="grid justify-items-start gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <label
              className={`${button.secondary} cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-blue`}
            >
              {shown ? "Choose another" : "Choose a photo"}
              <input
                type="file"
                accept={PHOTO_TYPES.join(",")}
                onChange={pick}
                aria-describedby={hintId}
                className="sr-only"
              />
            </label>
            {file ? (
              <button type="button" onClick={() => select(null)} className={button.link}>
                Remove
              </button>
            ) : (
              currentUrl &&
              onRemoveCurrent && (
                <button type="button" onClick={onRemoveCurrent} className={button.danger}>
                  Remove photo
                </button>
              )
            )}
          </div>
          <p id={hintId} className="text-sm text-ink-subtle">
            JPG, PNG or WebP, up to 3 MB.
          </p>
        </div>
      </div>
      {message && (
        <span role="alert" className="text-sm text-danger">
          {message}
        </span>
      )}
    </div>
  );
}
