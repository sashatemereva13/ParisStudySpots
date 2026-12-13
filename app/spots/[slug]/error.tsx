"use client";

import { PageIntro, button, container, pageY } from "@/components/ui";

export default function SpotError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className={`${container} ${pageY} animate-paper-in`}>
      <PageIntro kicker="A little pause" title="Could not load this study spot." />
      <button onClick={reset} className={`${button.primary} mt-8`}>
        Try again
      </button>
    </main>
  );
}
