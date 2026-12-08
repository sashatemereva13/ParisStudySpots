"use client";

export default function SpotError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="editorial-page mx-auto w-full max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <p className="editorial-kicker">A little pause</p>
      <h1 className="editorial-title">Could not load this study spot.</h1>
      <button onClick={reset} className="mt-4 rounded border px-4 py-2">
        Try again
      </button>
    </main>
  );
}
