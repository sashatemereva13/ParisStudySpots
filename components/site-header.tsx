import Link from "next/link";
import NavLink from "@/components/nav-link";
import { container } from "@/components/ui";

export default function SiteHeader() {
  return (
    <header className="border-b border-line bg-surface/95 shadow-[0_3px_14px_#433b2b0a]">
      <nav
        aria-label="Main navigation"
        className={`${container} flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4`}
      >
        <Link
          href="/"
          className="font-serif text-xl tracking-tight text-blue transition-colors hover:text-blue-dark"
        >
          Study Spots Paris
        </Link>

        <div className="-ml-4 flex flex-wrap items-center gap-1 sm:ml-0 sm:-mr-4">
          <NavLink href="/spots">All spots</NavLink>
          <NavLink href="/search">Find a match</NavLink>
          <NavLink href="/spots/new">Suggest a spot</NavLink>
        </div>
      </nav>
    </header>
  );
}
