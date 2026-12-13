import { PageIntro, container, pageY } from "@/components/ui";

export default function SpotLoading() {
  return (
    <main className={`${container} ${pageY}`} aria-live="polite">
      <div className="max-w-4xl">
        <PageIntro kicker="The Paris study directory" title="Setting the scene…" lede="Loading study spot details." />
        <div className="mt-10 aspect-[16/9] animate-pulse border border-line bg-[repeating-linear-gradient(to_bottom,var(--color-surface)_0_31px,#dce4f2_32px_33px)]" />
      </div>
    </main>
  );
}
