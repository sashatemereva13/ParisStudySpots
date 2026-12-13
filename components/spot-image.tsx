import Image from "next/image";

const spotImages: Record<string, string> = {
  "bibliotheque-sainte-genevieve":
    "/images/study-spots/bibliotheque-sainte-genevieve.webp",
  "bibliotheque-mazarine": "/images/study-spots/bibliotheque-mazarine.webp",
  "bnf-francois-mitterrand": "/images/study-spots/bnf-francois-mitterrand.webp",
  "bibliotheque-sainte-barbe":
    "/images/study-spots/bibliotheque-sainte-barbe.webp",
  "bpi-lumiere": "/images/study-spots/bpi-lumiere.webp",
  "bibliotheque-germaine-tillion":
    "/images/study-spots/bibliotheque-germaine-tillion.webp",
  "mediatheque-francoise-sagan":
    "/images/study-spots/mediatheque-francoise-sagan.webp",
  "nuage-cafe": "/images/study-spots/nuage-cafe.webp",
  "hubsy-arts-et-metiers": "/images/study-spots/hubsy-arts-et-metiers.webp",
  "hubsy-republique": "/images/study-spots/hubsy-republique.webp",
};

/**
 * Fills its (relatively positioned) parent. Spots without a photo get a
 * typographic placeholder so the frame never looks empty.
 */
export function SpotImage({
  slug,
  name,
  photoUrl = null,
  className = "",
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
}: {
  slug: string;
  name: string;
  /** An uploaded photo; takes precedence over the bundled ones. */
  photoUrl?: string | null;
  className?: string;
  sizes?: string;
}) {
  const src = photoUrl ?? spotImages[slug];
  if (!src) {
    return (
      <span
        aria-hidden="true"
        className="absolute inset-0 grid place-items-center font-serif text-7xl text-ink/20"
      >
        {name.trim().charAt(0).toUpperCase()}
      </span>
    );
  }

  return (
    <Image
      src={src}
      alt={`${name} study scene`}
      fill
      sizes={sizes}
      // Uploaded photos are served from our API with a version query string;
      // skip the optimiser for them rather than widening images.localPatterns.
      unoptimized={src === photoUrl}
      className={`object-cover ${className}`}
    />
  );
}
