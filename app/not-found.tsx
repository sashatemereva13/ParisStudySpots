import Link from "next/link";
import { PageIntro, button, container, pageY } from "@/components/ui";

export default function NotFound() {
  return (
    <main className={`${container} ${pageY} animate-paper-in`}>
      <PageIntro
        kicker="404"
        title="We couldn’t find that page"
        lede="The spot or page you requested may have moved or doesn’t exist."
      />
      <Link href="/spots" className={`${button.primary} mt-8`}>
        Browse all spots
      </Link>
    </main>
  );
}
