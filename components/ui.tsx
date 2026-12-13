import Link from "next/link";
import type { SpotType } from "@/lib/types";

/*
 * Shared design primitives. Pages compose these instead of re-declaring
 * spacing, type and colour, so every screen lines up with the same grid.
 */

export const container = "mx-auto w-full max-w-page px-5 sm:px-8";

/** Vertical padding for a page's <main>. */
export const pageY = "py-12 sm:py-16";

export const label = "text-label uppercase";

const buttonBase =
  "inline-flex min-h-12 items-center justify-center gap-3 px-6 text-button uppercase transition-colors disabled:cursor-wait disabled:opacity-60";

export const button = {
  primary: `${buttonBase} bg-blue text-white hover:bg-blue-dark`,
  secondary: `${buttonBase} border border-blue text-blue hover:bg-blue hover:text-white`,
  link: "text-sm font-semibold text-blue underline underline-offset-4 transition-colors hover:text-blue-dark disabled:opacity-60",
  danger: "text-sm font-semibold text-danger underline underline-offset-4 transition-colors hover:text-[#781d1d] disabled:opacity-60",
};

/** Text inputs, selects and textareas. Sets its own font so it never inherits label styling. */
export const input =
  "block min-h-12 w-full border border-line-strong bg-surface px-4 py-3 text-base font-normal normal-case tracking-normal text-ink placeholder:text-ink-subtle transition-colors focus:border-blue";

export const panel = "border border-line bg-surface/90 p-5 sm:p-6";

export const panelTitle = "font-serif text-2xl font-medium tracking-tight text-blue";

export const spotTypeLabel: Record<SpotType, string> = {
  library: "Library",
  cafe: "Café",
  coworking: "Coworking",
  other: "Other",
};

export function PageIntro({
  kicker,
  title,
  lede,
}: {
  kicker: string;
  title: React.ReactNode;
  lede?: React.ReactNode;
}) {
  return (
    <header>
      <p className={`${label} text-red`}>{kicker}</p>
      <h1 className="mt-3 font-serif text-display font-medium text-blue">{title}</h1>
      {lede && (
        <p className="mt-5 max-w-2xl font-serif text-lg leading-relaxed text-ink-muted sm:text-xl">
          {lede}
        </p>
      )}
    </header>
  );
}

export function Field({
  label: text,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="grid gap-2">
      <span className={`${label} text-ink-muted`}>{text}</span>
      {children}
      {error && (
        <span role="alert" className="text-sm text-danger">
          {error}
        </span>
      )}
    </label>
  );
}

export function FormMessage({ tone, children }: { tone: "error" | "success"; children: React.ReactNode }) {
  return tone === "error" ? (
    <p role="alert" className="text-sm text-danger">{children}</p>
  ) : (
    <p role="status" className="text-sm text-success">{children}</p>
  );
}

export function EmptyState({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="mt-6 border-y border-ink py-10">
      <h2 className="font-serif text-headline font-medium text-blue">{title}</h2>
      {children && <div className="mt-5 grid justify-items-start gap-5 text-ink-muted">{children}</div>}
    </section>
  );
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={`${label} mb-8 inline-flex items-center gap-2 text-blue transition-colors hover:text-blue-dark`}>
      <span aria-hidden="true">←</span> {children}
    </Link>
  );
}
