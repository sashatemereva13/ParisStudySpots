import { notFound } from "next/navigation";
import { getSpotBySlug } from "@/lib/data";

/**
 * The existence check lives here, not in page.tsx: a layout sits outside the <Suspense> boundary
 * that loading.tsx creates, so notFound() runs before the loading state is streamed and the
 * response gets a real 404 status instead of a soft 404 (200 + noindex).
 */
export default async function SpotLayout({ children, params }: LayoutProps<"/spots/[slug]">) {
  if (!(await getSpotBySlug((await params).slug))) notFound();
  return children;
}
