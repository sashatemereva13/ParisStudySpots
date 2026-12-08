import { redirect } from "next/navigation";

export default async function SearchPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const query = new URLSearchParams();
  for (const key of ["q", "type", "area", "coffee"]) if (params[key]) query.set(key, params[key]!);
  redirect(`/spots${query.size ? `?${query}` : ""}`);
}
