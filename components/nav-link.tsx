"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const current =
    pathname === href ||
    (href === "/spots" &&
      (pathname.startsWith("/areas/") ||
        (pathname.startsWith("/spots/") && pathname !== "/spots/new")));

  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className="inline-flex min-h-11 items-center rounded-full border border-transparent px-4 text-sm font-semibold text-ink-muted transition-colors hover:border-line hover:bg-paper hover:text-blue aria-[current=page]:border-[#c9d5f4] aria-[current=page]:bg-blue-soft aria-[current=page]:text-blue"
    >
      {children}
    </Link>
  );
}
